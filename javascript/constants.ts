"use strict";

import { Channel, Client, ClientUser, TextChannel, User } from "discord.js";

export let MILLIS = 1;
export let SECONDS = 1000 * MILLIS;
export let MINUTES = 60 * SECONDS;
export let HOURS = 60 * MINUTES;
export let DAYS = 24 * HOURS;

// these aren't actually constants, since JS doesn't allow us to have nice
// things, but they're in capital letters so if you try to modify any of them
// I'm going to come to your house and whack you with a spoon.
export class Constants {
    // safe to run even when not yet connected
    static MAX_MESSAGE_LENGTH = 2000;

    static skarmRootPath = process.argv[1].replace(/\\/gm, "/").substring(0, process.argv[1].lastIndexOf("/") + "/".length);

    static Time = {
        MILLIS, SECONDS, MINUTES, HOURS, DAYS
    };

    static Tables = {
        MaxTableLength: 15              // maximum amount of objects to print in a table
    }

    //Weekdays with sunday at 0 and working up from there
    static Days = {
        SUNDAY: 0,
        MONDAY: 1,
        TUESDAY: 2,
        WEDNESDAY: 3,
        THURSDAY: 4,
        FRIDAY: 5,
        SATURDAY: 6,
    };

    //Currently playing game states
    static GameState = {
        AUTOMATIC: 0,
        MANUAL: -1,
    };

    static someBigNumber = 1 << 20;    // arbitrary large number
    static GuidLength = "137336478291329024".length;

    //operation codes for when skarm is saving data, restarting, or shutting down
    static SaveCodes = {
        NOSAVE: 42,
        DONOTHING: -1,
        EXIT: 0,
        REBOOT: 69,
    };

    static processIdMax = 0x400;
    static versionOffsetBits = 0x006;

    //Various subtle modifiers for the behavior of parrot
    static Vars = {
        LEARN_MESSAGE_ODDS: 0.3,
        SIMILAR_MESSAGE_ATTEMPTS: 5,
        SIMILAR_MESSAGE_KEYWORDS: 3,
        LOG_CAPACITY: 6000,
        USER_OFFSET_MOD: 10000,                           // Do not set this value to any multiple of 2 less than 1<<12.  https://discord.com/developers/docs/reference#snowflake-ids-in-pagination
    };

    //Notifications emitted to guilds upon certain events
    static Notifications = {
        NAME_CHANGE: 0x0001,
        NICK_CHANGE: 0x0002,
        BAN: 0x0004,
        BAN_REMOVE: 0x0008,
        VOICE_JOIN: 0x0010,
        VOICE_SWITCH: 0x0020,
        VOICE_LEAVE: 0x0040,
        MEMBER_JOIN: 0x0080,
        MEMBER_LEAVE: 0x0100,
        ROLE_CHANGE: 0x0200,
    };

    //The standard RGB color palette skarm uses in embedded messages
    static Colors = {
        RED: 0xff6666,
        GREEN: 0x66ff66,
        BLUE: 0x6666ff,
    };

    //All lightsaber emotes pulled from the skarm server
    static Lightsabers = {
        Left: {
            red: "<:redlightsaberyx:455820731775844367>",
            green: "<:greenlightsaberyx:422559631030878209>",
            blue: "<:bluelightsaberyx:422558517287845889>",
            purple: "<:Purplelightsaberymx:455819615440732171>"
        },
        Right: {
            red: "<:redlightsaberyx:455820732228698122>",
            green: "<:greenlightsaberyx:422559630741340171>",
            blue: "<:bluelightsaberyx:422558517589704704>",
            purple: "<:Purplelightsaberyx:455819615071633422>"
        },
        Hilts: {
            Left: "<:leftHilt:813564796049948712>",
            Right: "<:rightHilt:813564796044705822>"
        },
        Head: "<:skarmhead:422560671574523904>",
        Blank: "<:background:448285187550347275>",
    }

    // Control constants for shanty behavior
    static Shanties = {
        linesPerMessage: 2,
    }
    static Moms: { [key: string]: User };
    static client: Client<boolean>;
    static Channels: {
        ERROR: TextChannel; // #stderr
        LOG: TextChannel; // #stdout
        SPAM: TextChannel; // #debug
        DELETED: TextChannel;
        TODO: TextChannel;
        SAVELOG: TextChannel;
    };
    static self: ClientUser | null;
    static ID: string | undefined;

    // assume we are connected
    static async initializeDynamics(client: Client<boolean>) {
        //the dev team user objects
        Constants.Moms = {
            DRAGO: await client.users.fetch("137336478291329024"),
            TIBERIA: await client.users.fetch("425428688830726144"),
            MASTER: await client.users.fetch("162952008712716288"),
            ARGO: await client.users.fetch("263474950181093396"),
        }

        Constants.client = client;              //access to the client object
        Constants.self = client?.user;          //the bot's user object
        Constants.ID = client?.user?.id;        //the bot's own ID

        //channel objects for skarm's base server which are accessible to all skarm tokens
        Constants.Channels = {
            ERROR: await client.channels.fetch("1279663620208332840")! as TextChannel,  // #stderr
            LOG: await client.channels.fetch("430545618314985504")! as TextChannel,     // #stdout
            SPAM: await client.channels.fetch("678456248735367168")! as TextChannel,    // #debug
            DELETED: await client.channels.fetch("414291195028570112")! as TextChannel,
            TODO: await client.channels.fetch("766054985443311677")! as TextChannel,
            SAVELOG: await client.channels.fetch("1052777938480791572")! as TextChannel,
        };

        console.log("[Constants.Dynamics] Initialized constants...");
    }
}
