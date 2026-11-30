"use strict";

import { Client, Message, OmitPartialGroupDMChannel } from "discord.js";

import fs from "fs";
import Encrypt from "./encryption.js";
import Skarm from "./skarm.js";
import { Constants } from "./constants.js";

const userdb = "../skarmData/users.penguin";
const USER_DIR = `../skarmData/users`;
const SUMMON_COOLDOWN = 60000;

export class User {
    static users: { [key: string]: User } = {};
    static guilds = {};
    static client: Client<boolean>;

    id: string;
    previousName?: string;
    summons: { [key: string]: boolean };
    ignoreSummons: { [key: string]: boolean };
    summonsLastTime?: number;

    /**
     * A string of up to 32 characters for what skarm will refer to a user has should they choose to set it.  Does not affect log outputs.
     * @type String
     */
    nickName?: string;

    /**
     * String representation of the user's birthday
     * @type String "YYYY-MM-DD"
     */
    birthday?: string;

    /**
     * Guilds where the user has allowed their birthday to be announced
     * key: guid, 
     * value: bool - true=allowed, false=forbidden
     */
    birthdayAllowedGuilds: { [key: string]: boolean };

    /**
     * A collection of per-channel states that skarm should act off of for cross-message user interaction.
     * Keys: channel ID
     * Values: {
     *     handler: anonymous handler function (Event e: MESSAGE_CREATE) => {}
     *     timeout: self-destruct timeout if state is not acted upon within the duration given
     * }
     */
    actionState: { [key: string]: { handler: any, timeout: any } };

    /**
     * Supporting data to enable action state behaviors
     * keys: channel ID, 
     * values: {anything} but only while action State exists in that channel
    */
    transcientActionStateData: { [key: string]: any };


    constructor(id: string) {
        this.id = id;

        // Describes the initial state of a new user
        this.previousName = undefined;
        this.summons = {};
        this.ignoreSummons = {};
        this.summonsLastTime = undefined;
        this.nickName = undefined;
        this.birthday = undefined;
        this.birthdayAllowedGuilds = {};
        this.actionState = {};
        this.transcientActionStateData = {};

        User.add(this);
    }

    static initialize(client: Client<boolean>) {
        try {
            User.load();
            User.client = client;
        } catch (e) {
            console.log("something bad happened when loading users: " + e);
        }
    }

    static add(user: User) {
        User.users[user.id] = user;
        return user;
    }

    static remove(user: User) {
        if (!(user.id in User.users)) {
            return false;
        }
        delete User.users[user.id];
        return true;
    }

    static get(id: string) {
        if (User.users)
            return User.users[id] || new User(id);
        return null;
    }

    static async getData(id: string) {
        return await User.client.users.fetch(id);
    }

    static fromJson(partialUser: { [key: string]: any }) {
        let user = new User(partialUser.id);
        for (let key in partialUser) {
            // @ts-ignore reloading just the valid data
            user[key] = partialUser[key];
        }
        return user;
    }

    static load() {
        Encrypt.read(userdb, function (data: string, filename: any) {
            let records = JSON.parse(data);
            for (let u in records) {
                let user = User.fromJson(records[u]);
                User.add(user);
            }
            console.log("Reloaded " + Object.keys(User.users).length + " Users");
        });
    }

    static loadFromDebug() {
        try {
            fs.readFile("./debug/users.butt", function (err, data) {
                let str = data.toString();
                // console.log("Received data", data);
                let _users = JSON.parse(str);
                for (let u in _users) {
                    let user = User.fromJson(_users[u]);
                    User.add(user);
                }
                console.log("[Users.loadFromDebug] Re-initialized " + Object.keys(User.users).length + " Users");
            });
        } catch (error) {
            console.trace(error);
            Skarm.logError(error);
        }
    }

    static async save() {
        try {
            // legacy monolith save file
            await Encrypt.write(userdb, JSON.stringify(User.users));

            // not yet the source of truth, but creating artifacts
            // per-guild save files to enable easier rollback
            // in the event of any single point of critical failure
            for (let id in User.users) {
                await Encrypt.write(
                    `${USER_DIR}/${id}.penguin`,
                    JSON.stringify(User.users[id])
                );
            }

            console.log("Saved User Data");
        } catch (error) {
            Skarm.STDERR(`Failed to save user data! Error: ${error}`);
        }

    }

    static saveDebug() {
        fs.writeFile("debug/users.butt",
            JSON.stringify(User.users, null, 4),
            "utf8",
            function (err) {
                if (err) console.log("something went wrong: " + err);
            }
        );
    }

    // --------------------------------------------------
    // instance-specific methods
    // --------------------------------------------------

    addSummon(term: string) {
        if (term in this.summons) {
            return false;
        }
        this.summons[term] = true;
        User.save();
        return true;
    }

    ignoreSummon(term: string) {
        if (term in this.ignoreSummons) {
            return false;
        }
        this.ignoreSummons[term] = true;
        User.save();
        return true;
    }

    removeSummon(term: string) {
        let removedTerm = (term in this.summons) || (term in this.ignoreSummons);
        if (!removedTerm) {
            return false;
        }
        delete this.summons[term];
        delete this.ignoreSummons[term];
        User.save();
        return true;
    }

    listSummons(v: string) {
        v = v || "";
        let terms = [];
        for (let term in this.summons) {
            if (term.includes(v)) {
                terms.push(term);
            }
        }
        return terms.sort().join(", ");
    }

    listIgnores = function (v: string) {
        v = v || "";
        let terms = [];
        for (let term in this.ignoreSummons) {
            if (term.includes(v)) {
                terms.push(term);
            }
        }
        return terms.sort().join(", ");
    }

    async attemptSummon(message: OmitPartialGroupDMChannel<Message<boolean>>, term: string) {
        if (message.channel.isDMBased()) return;
        let userData = await User.getData(this.id);
        // you must be in the same channel
        if (!userData.memberOf(message.channel.guild.id)) {
            return;
        }
        // you can't summon yourself
        if (message.author.id === this.id) {
            return;
        }
        // can't see summons in channels they can't view
        if (!userData.can(Discordie.Permissions.Text.READ_MESSAGES, message.channel)) {
            return;
        }
        // can't spam summons
        if (this.summonsLastTime && (Date.now() - this.summonsLastTime) < SUMMON_COOLDOWN) {
            return;
        }
        // issue the summons
        this.summonsLastTime = Date.now();
        userData.openDM().then(function (dm) {
            dm.sendMessage("There was a message that we think you'll be " +
                "interested in!\n```" + message.content + "``` by **" +
                message.author.username + "** in <#" + message.channel.id +
                "> (summon keyword: " + term + ")\n" +
                `Direct message link: https://discord.com/channels/${e.message.guild.id}/${e.message.channel.id}/${e.message.id}`
            );
        });
    };

    async memberOf(guild) {
        if (guild.id == null)
            return false;
        let guildData = await User.client.guilds.fetch(guild.id);
        if (guildData == null)
            return false;
        let userData = await User.client.users.fetch(this.id);
        return !!userData.memberOf(guildData);
    };

    getName(message: { member: { name: string; }; }) {
        return (user.nickName || message.member.name);
    };

    /**
     * Sets a user's action state in a particular channel for a fixed interval of time
     *
     * @param callback(e: Event MESSAGE_CREATE) - the handler that should run due to the user's next message
     * @param channelID
     * @param timeout seconds until state expires
     */
    setActionState(
        callback,
        channelID = Constants.Channels.SPAM.id,
        timeout = 60
    ) {
        let st = Date.now();
        let user = this;
        this.actionState[channelID] = {
            handler: callback,
            startTime: st,
            timeout: setTimeout(() => {     // state self-destruct timeout if state isn't progressed
                if (user.actionState[channelID].startTime === st) {
                    delete user.actionState[channelID];
                    Skarm.sendMessageDelay(channelID, "Timeout: received no user input.");
                }
            }, timeout * 1000)
        };
    };

    deleteTransientMessagePrev(channelID) {
        let transientData = this.transcientActionStateData[channelID];

        if (transientData && transientData.deleteMessage) {
            let message = Constants.client.Messages.get(transientData.deleteMessage);
            if (!message.deleted) {
                message.delete();                   // send request for discord to delete message
                delete transientData.deleteMessage; // remove instruction from data
            }
        }

    };

    getGuilds() {
        // Retrieves all guild objects that this user is in
        let u = User.client.users.fetch(this.id);
        return User.client.guilds
            .filter(g => u.memberOf(g))
            .map(g => g.id)
            ;
    }
}
