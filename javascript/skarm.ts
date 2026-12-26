"use strict";

import { APIEmbed, GuildTextBasedChannel, Message, PermissionFlagsBits, TextChannel } from "discord.js";
import { Constants } from "./constants.js";
import { Permissions } from "./permissions.js";
import { Keyword } from "./keywords.js";
import { Command, GuildMessageEvent } from "./types.js";

// Static methods. Static methods everywhere.
export class Skarm {
    static spamBufferString: string;
    static spamBufferTimer: NodeJS.Timeout;
    static saveLogBufferString: string;
    static saveLogBufferTimer: NodeJS.Timeout;
    static log(...message: string[]) {
        console.log(...message);
        Constants.Channels.LOG.send(message.join(" "));
    }

    static todo(message: string) {
        console.error(message);
        Constants.Channels.TODO.send(message);
    }

    /**Mass data output stream which can be freely used for spam and during debugging.
    * @param message the message to be sent to the spam channel
    */
    static spam(...message: string[]) {
        for (let m of message) {
            this.spamBuffer(m);
        }
    }
    static STDERR(data: string) { this.logError(data); }

    static spamNoBuffer(message: string) {
        if (message.length > 0)
            return Constants.Channels.SPAM.send(message);
        return null;
    }

    /**
     * concatenating several spam calls into a single sent message to handle rate limits better,
     // one message per 2 seconds will fly under the discord server timeout limit of 6 actions/6 seconds
     // 2000: the count of milliseconds between messages sent and the max character count for a discord message
     * @param message the message to be added to the spam buffer
     */
    static spamBuffer(...message: any[]) {
        let MAX_MESSAGE_LENGTH = 1800;

        // stringify any parts that aren't strings to avoid logging objects
        message = message.map(m => {
            if (typeof (m) !== "string")
                return JSON.stringify(m);
            return m;
        });

        if (Skarm.spamBufferString === undefined) {
            Skarm.spamBufferString = "";
            Skarm.spamBufferTimer = setInterval(function () {
                Skarm.spamNoBuffer(Skarm.spamBufferString.substring(0, MAX_MESSAGE_LENGTH));
                Skarm.spamBufferString = Skarm.spamBufferString.substring(MAX_MESSAGE_LENGTH);
            }, 2000);
        }
        Skarm.spamBufferString += message + "\r\n";
    }

    /**
     * Standard output to channel for save logs
     */
    static saveNoBuffer(message: string) {
        if (message.length > 0)
            return Constants.Channels.SAVELOG.send(`
\`\`\`
${message}
\`\`\`
        `);
    }

    static saveLog(message: any) {
        if (typeof (message) !== "string") message = JSON.stringify(message);
        if (Skarm.saveLogBufferString === undefined) {
            Skarm.saveLogBufferString = "";
            Skarm.saveLogBufferTimer = setInterval(function () {
                let bufferSendMaxSize = 1500;
                Skarm.saveNoBuffer(Skarm.saveLogBufferString.substring(0, bufferSendMaxSize));
                Skarm.saveLogBufferString = Skarm.saveLogBufferString.substring(bufferSendMaxSize);
            }, 2000);
        }
        Skarm.saveLogBufferString += message + "\r\n";
    }

    /**
     * standard error output stream which also sends a copy of errors to spam aka #stderr
     * @param err the error object
     */
    static logError(...err: string[]) {
        console.log("========================================================================");
        console.log("Encountered error:", ...err);
        console.error(new Date + ":\t" + err.join(" "));
        console.trace("Stack trace for error instance.");
        console.log("========================================================================");
        Skarm.spamBuffer(...err);
        Constants.Channels.ERROR.send(err.join(" "));
    }

    static isWeekend() {
        let day = (new Date).getDay();
        return (
            day === Constants.Days.SUNDAY ||
            day === Constants.Days.SATURDAY
        );
    }

    static isSkyrimDay() {
        return Skarm.isWeekend();
    }

    static isPunDay() {
        let day = (new Date).getDay();
        return (
            day === Constants.Days.MONDAY ||
            day === Constants.Days.TUESDAY
        );
    }

    static async hasMessageAccess(channelId: string) {
        if (channelId === null) {
            console.log("null channel target: ", channelId);
            return;
        }

        // debugging
        console.log("evaluating permissions for channel", channelId);

        let requiredTextPermissions = [
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ReadMessageHistory,
        ];
        let channel = await Constants.client.channels.fetch(channelId);
        if (!channel) return false;
        if (!channel.isTextBased()) return false;
        if (channel.isDMBased()) return true;
        let botPerms = channel.permissionsFor(Constants.client.user!)!;
        let access = botPerms.has(requiredTextPermissions);
        if (access) return access;


        for (let permission of requiredTextPermissions) {
            if (!botPerms.has([permission])) {
                this.log(`Missing permission ${permission} in ${channel.guild.name}/#${channel.name}`);
                return;
            }
        }

        return true;
    }

    static async validateChannel(
        channel: string | TextChannel | GuildTextBasedChannel | null
    ): Promise<TextChannel | GuildTextBasedChannel | void> {
        if (channel === null) return;

        let textChannel: TextChannel | GuildTextBasedChannel;
        if (typeof (channel) === "string") {
            textChannel = await Constants.client.channels.fetch(channel) as TextChannel;
            if (!textChannel) return;
            if (!textChannel.isTextBased()) return;
        } else {
            textChannel = channel;
        }

        if (!channel) {
            console.log("channel argument is falsey");
            return;
        }

        if (!this.hasMessageAccess(textChannel.id)) return;

        return textChannel;
    }

    static async sendMessageDelay(
        channel: string | TextChannel | GuildTextBasedChannel | null,
        text: string,
        tts: boolean = false,
        obj: APIEmbed | undefined = undefined,
        promiseHandler: ((msg: Message<true>) => void) | undefined = undefined
    ) {
        let textChannel = await this.validateChannel(channel);
        if (!textChannel) return;
        textChannel?.sendTyping(); // null guard
        return new Promise((resolve, reject) => {
            setTimeout(function () {
                Skarm.sendMessage(channel, text, tts, obj, promiseHandler);
                resolve(true);
            }, Math.random() * 2000 + 1500);
        })
    }

    static async sendMessage(
        channel: string | TextChannel | GuildTextBasedChannel | null,
        text: string,
        tts: boolean,
        obj: APIEmbed | undefined = undefined,
        promiseHandler: ((msg: Message<true>) => void) | undefined = undefined
    ) {
        let textChannel = await this.validateChannel(channel);
        if (!textChannel) return;

        try {
            let msg;
            if (obj) {
                msg = { embeds: [obj] };
            } else {
                msg = text;
            }
            let promisedMessage = await textChannel.send(msg);
            if (promiseHandler) promiseHandler(promisedMessage);
            return promisedMessage;
        } catch {
            let msg = `Failed to send message: ${text} to channel ${textChannel.id}`;
            console.log(msg);
            console.error(msg);
        }
    }

    /**
     * Sends a message then deletes the message after a predefined time interval or upon reaction from the user who prompted the message or a moderator+.
     * @param channel the guild channel where the message will be sent.
     * @param text the content of the message
     * @param tts virtually useless parameter. Pay no regard.
     * @param obj Support for messages sent as embeds.
     * @param timerMS the millisecond count between the time the message arrives in the discord server and when it is deleted (default 24 hours).
     * @param senderID The ID of the author of the message who will be able to delete the message prematurely if they so choose.
     * @param skarmbotObject a reference to the skarmbot.js object in order to update the toBeDeletedCache mapping of MessageID to senderID which will be created for the duration of the message's existence.
     */
    static async sendMessageDelete(channel: TextChannel | null,
        text: string, tts: boolean,
        obj: APIEmbed,
        timerMS = 1000 * 60 * 60 * 24,
        senderID: string,
        skarmbotObject: { toBeDeletedCache: { [messageID: string]: { senderID: string; self: boolean; timeout: any } } },
    ) {
        if (channel == null) {
            console.log("null channel target with message: ", text);
            return;
        }

        if (!this.hasMessageAccess(channel.id)) return;

        try {
            //Skarm.logError("Sending async message");
            let message = await Skarm.sendMessage(channel, text, tts, obj);
            if(!message) return;

            //Skarm.logError("Async to be deleted message sent");
            message.addReaction("\u274c");
            var timeout = setTimeout(() => {
                delete skarmbotObject.toBeDeletedCache[message.id];
                try {
                    message.delete();
                } catch (e) {
                    //message was probably deleted by means of reaction.
                    return Skarm.logError(JSON.stringify(e));
                }
            }, timerMS);
            skarmbotObject.toBeDeletedCache[message.id] = { senderID: senderID, self: false, timeout: timeout };
        } catch {
            console.error("failed to send message: [REDACTED] to channel " + channel.id);
        }
    }

    static queueMessage(Guilds: { get: (arg0: any) => { (): any; new(): any; queueMessage: { (arg0: any, arg1: any, arg2: any, arg3: any): void; new(): any; }; }; }, channel: { guild_id: any; }, message: any, tts: any, obj: any) {
        Guilds.get(channel.guild_id).queueMessage(channel, message, tts, obj);
    }

    static help(
        cmd: Command, 
        e: GuildMessageEvent,
    ) {
        // the parameters available for this function
        let paramString = " ";
        for (let param of cmd.params) {
            paramString += param + " ";
        }

        let fields = [{ name: "Aliases", value: cmd.aliases.join(", "), inline: true }];
        if (cmd.examples) {
            fields.push({ name: "\u200B", value: "\u200B", inline: false });
            fields.push({ name: "Example Usage", value: "\u200B", inline: false });
            for (let example of cmd.examples) {
                fields.push({ name: example.command, value: example.effect, inline: false });
            }
        }

        //https://discordjs.guide/popular-topics/embeds.html#embed-preview
        Skarm.sendMessageDelay(e.message.channel, " ", false, {
            color: Skarm.generateRGB(),
            //author: Constants.self,
            timestamp: (new Date()).toLocaleString('sv-en'),
            title: "Command usage: e" + cmd.usageChar + cmd.aliases[0] + paramString,
            description: cmd.helpText,
            fields: fields,
            footer: {
                text: "Skarmbot command support",
                icon_url: Constants.self?.displayAvatarURL(),
            }
        });
    }


    static erroneousCommandHelpPlease(channel: string | TextChannel | null, cmd: { aliases: string[]; }) {
        this.sendMessageDelay(channel, "Not the correct usage for this command! " +
            "Consult the help documentation (`e!help " + cmd.aliases[0] + "`) for " +
            "information on how to use it.");
    }

    /** this function takes an object of Command objects and adds them to a
     * hash table (JS object); each alias of each command is added. It
     * returns one object for the general commands, and another for the
     * Help commands (without the bot prefix).
     */
    static addCommands(commands: { [x: string]: any; }) {
        let mapping = {};
        let raw = {};
        let helpMapping = {};
        let badData = [];

        for (let cmd in commands) {
            let cmdData = commands[cmd];
            if (!Array.isArray(cmdData.aliases)) {
                badData.push("Some command has no aliases (we'd tell you what it is, but it literally doesn't have a name");
                continue;
            }
            if (!Array.isArray(cmdData.params)) {
                badData.push(cmdData.aliases[0] + " has no parameter list");
                continue;
            }
            if (typeof (cmdData.usageChar) !== "string") {
                badData.push(cmdData.aliases[0] + " has no usage character");
                continue;
            }
            if (typeof (cmdData.helpText) !== "string") {
                badData.push(cmdData.aliases[0] + " has no help text");
                continue;
            }
            if (typeof (cmdData.execute) !== "function") {
                badData.push(cmdData.aliases[0] + " has no execution function");
                continue;
            }
            if (typeof (cmdData.help) !== "function") {
                badData.push(cmdData.aliases[0] + " has no help function");
                continue;
            }
            if (cmdData.ignoreHidden === undefined) {
                badData.push(cmdData.aliases[0] + " has no ignoreHidden property");
                continue;
            }
            if (cmdData.perms === undefined) {
                cmdData.perms = Permissions.BASE;
            }
            for (let alias of cmdData.aliases) {
                mapping["e" + cmdData.usageChar + alias] = cmdData;
                helpMapping["e" + "?" + alias] = cmdData;
            }
            // this is without the e and the usage char
            raw[cmdData.aliases[0]] = cmdData;
        }

        if (badData.length > 0) {
            throw "Could not add commands:\n" + badData.join("\n");
        }

        return { cmd: mapping, help: helpMapping, unaliased: raw };
    }

    static addKeywords(keywords: { [keyword: string]: Keyword; }) {
        // keywords are similar to commands, but minus the prefix and the
        // documentation
        let mapping: {[alias: string]: Keyword} = {};

        for (let kwd in keywords) {
            for (let alias of keywords[kwd].aliases) {
                mapping[alias] = keywords[kwd];
                //Skarm.spam(`Initialized ${alias} -> ${kwd}`);
            }
        }

        return mapping;
    }

    /*
     * Generates a random color.
     *   The hue can be anything
     *   The saturation can be (75%, 100%)
     *   The value can be (75%, 100%)
     */
    static generateRGB() {
        let h = Math.random() * 360;
        let s = Math.random() * 0.25 + 0.75;
        let v = Math.random() * 0.25 + 0.75;
        let c = v * s;
        let x = c * (1 - Math.abs(((h / 60) % 2) - 1));
        let m = v - c;
        let r = 1, b = 1, g = 1;
        switch (Math.floor(h / 60)) {
            case 0: r = c; g = x; b = 0; break;
            case 1: r = x; g = c; b = 0; break;
            case 2: r = 0; g = c; b = x; break;
            case 3: r = 0; g = x; b = c; break;
            case 4: r = x; g = 0; b = c; break;
            case 5: r = c; g = 0; b = x; break;
        }
        r = Math.floor((r + m) * 255);
        g = Math.floor((g + m) * 255);
        b = Math.floor((b + m) * 255);
        // I don't know if discord wants the color to be in BGR
        // or RGB order, but in this case it doesn't actually matter
        return Math.floor(r | (g << 8) | (b << 16));
    }

    /*
     * Same as above, but colors that are perceived as dark have their
     * brightness increased slightly
     */
    static generateRGBWeighted() {
        let source = Skarm.generateRGB();
        let r = source & 0x0000ff;
        let g = (source & 0x00ff00) >> 8;
        let b = (source & 0xff0000) >> 16;

        // luminance transform from RGB value weights as defined by:
        // https://www.itu.int/rec/R-REC-BT.1700-0-200502-I/en
        let YIQ_R = 0.229;
        let YIQ_G = 0.587;
        let YIQ_B = 0.114;
        let luma = r * YIQ_R + g * YIQ_G + b * YIQ_B;

        // if the color's luma is below the brightness threshold, brighten it
        const max_brightening_factor = 0.25;
        const brightening_threshold = 0.3;
        let inv_luma_scale = Math.max(0, brightening_threshold - luma);         // [0, brightening_threshold] where 0 is a sufficiently bright color and b_t is black
        inv_luma_scale /= brightening_threshold;                                // [0, 1] where 0 is a sufficiently bright color and 1 is black
        inv_luma_scale *= max_brightening_factor;                               // [0, max_brightening_factor] where 0 is a sufficiently bright color and m_b_f is black
        //inv_luma_scale += 1;                                                    // [1, 1 + m_b_f] where i'm not going to explain this further

        // we brighten it a bit
        r = Math.floor(Math.min(255, r + inv_luma_scale));
        g = Math.floor(Math.min(255, g + inv_luma_scale));
        b = Math.floor(Math.min(255, b + inv_luma_scale));

        return Math.floor(r | (g << 8) | (b << 16));
    }

    static getRandomMapKey(map: {}) {
        let keyArray = Object.keys(map);
        return keyArray[Math.floor(Math.random() * keyArray.length)];
    }
    static getRandomMapVal(map: { [x: string]: any; red?: string; green?: string; blue?: string; purple?: string; }) {
        let keyArray = Object.keys(map);
        return map[keyArray[Math.floor(Math.random() * keyArray.length)]];
    }

    /**
     * Expected data format: A single coma-separated string with '\n' newline characters
     * Handling of quotation marks: purge all quotation marks
     * @param data
     *
     * @return array of objects
     */
    static parseCSV(data: string) {
        data = data.replace(/"/gm, '');
        data = data.replace(/\r/gm, '');
        let lines = data.split('\n');

        let parsedData = [];

        //form structure
        let fields = lines[0].split(',');

        for (let i = 1; i < lines.length; i++) {
            let datum: { [key: string]: string } = {};
            let dataValues = lines[i].split(',');
            for (let j in fields) {
                datum[fields[j]] = dataValues[j];
            }
            parsedData.push(datum);
        }
        return parsedData;
    }

    static lightsaber = {
        /**
         * Replaces a random left-leaning hilt with a left-leaning lightsaber.
         * @param message
         */
        insertLeft: function (message: string, layers: number) {
            let indexes = [];
            let temp = message.replace(new RegExp(Constants.Lightsabers.Hilts.Left, "g"), "_");
            for (let i = 0; i < temp.length; i++) {
                if (temp[i] === "_") {
                    indexes.push(i);
                }
            }
            if (indexes.length) {
                let modificationIndex = indexes[Math.floor(indexes.length * Math.random())];
                temp = temp.substring(0, modificationIndex) +
                    Skarm.getRandomMapVal(Constants.Lightsabers.Left) +
                    temp.substring(modificationIndex + 1);
                temp = temp.replace(/\_/gm, Constants.Lightsabers.Hilts.Left);
                if (indexes.length > 2 && layers) {
                    //Skarm.spam("More than 2 indexes of saber.  Recursing...");
                    return Skarm.lightsaber.insertLeft(temp, --layers);
                }
                return temp;
            } else {
                return message;
            }
        },

        /**
         * Replaces a random left-leaning hilt with a left-leaning lightsaber.
         * @param message
         */
        insertRight: function (message: string, layers: number) {
            let indexes = [];
            let temp = message.replace(new RegExp(Constants.Lightsabers.Hilts.Right, 'g'), "_");
            for (let i = 0; i < temp.length; i++) {
                if (temp[i] === "_") {
                    indexes.push(i);
                }
            }

            if (indexes.length) {
                let modificationIndex = indexes[Math.floor(indexes.length * Math.random())];
                temp = temp.substring(0, modificationIndex) +
                    Skarm.getRandomMapVal(Constants.Lightsabers.Right) +
                    temp.substring(modificationIndex + 1);
                temp = temp.replace(/\_/gm, Constants.Lightsabers.Hilts.Right);
                if (indexes.length > 2 && layers) {
                    //Skarm.spam("More than 2 indexes of saber.  Recursing...");
                    return Skarm.lightsaber.insertRight(temp, --layers);
                }
                return temp;
            } else {
                return message;
            }
        },
    }

    /**
     * Converts a data table to a string that can be sent in a discord message
     * @param table - array of objects
     * @param fields - array of properties of the table that should be displayed.  If not specified, all properties are appended
     * @return tableString - string containing specified information
     */
    static formatTable = function (table: {}[], fields: string[] | undefined, capitalizeTableKeys: any) {
        // input formatting
        if (fields === undefined) fields = Object.keys(table[0]);    // if the fields parameter isn't specified, display all properties of the table's objects

        // internal constants
        const space = " ";
        const nl = "\r\n";

        //initialize tableEntries array
        let tableEntries = [];      // array of strings that will become the final output
        let tableHeader = "";       // header that will be prepended to the final output
        for (let _ in table) {
            tableEntries.push("");                          // initialize all entires as empty strings
        }

        // append each field to the table
        for (let field of fields) {
            // optionally capitalize the first letter of each word for the table header
            let fieldName = field;
            if (capitalizeTableKeys) {
                let fn_bits = fieldName.split(" ");
                for (let i in fn_bits) {
                    let bit = fn_bits[i];
                    fn_bits[i] = bit[0].toUpperCase() + bit.substring(1);
                }
                fieldName = fn_bits.join(" ");
            }
            tableHeader += fieldName;                                           // add new field to header
            let maxEntryLen = tableHeader.length;                               // set length of header as initial min length due to this entry
            // add next property to table data
            for (let i in table) {
                tableEntries[i] += table[i][field];                             // add new property
                maxEntryLen = Math.max(maxEntryLen, tableEntries[i].length);    // track biggest string length
            }

            // append spaces until all entries are at max length
            maxEntryLen += 2;                                                   // add 2 as the minimum amount of spaces to append even for the longest entry to ensure space between fields
            while (tableHeader.length < maxEntryLen) tableHeader += space;       // add space buffer to table header
            for (let i in table) {
                while (tableEntries[i].length < maxEntryLen) tableEntries[i] += space;   // add space buffer to each table entry
            }
        }

        // get rid of any loose spaces after the final table entry
        for (let i in table) {
            tableEntries[i] = tableEntries[i].trim();
        }

        return "```" + nl + tableHeader + nl + tableEntries.join("\r\n") + nl + "```";   // return the table formatted as a string
    }

    /**
     * @param {string} userID 
     * @returns {string} username of the user to the best of Skarm's ability
      */
    static getUserMention = async function (userID: string) {
        let userMention;
        try {
            let user = await Constants.client.users.fetch(userID);
            userMention = Skarm.escapeMarkdown(user.username);  // user.username may be undefined if this user is lost to time.
        } catch (e) {
            userMention = `<@${userID}>`;                       // in those cases, just log their GUID
        }
        return userMention;
    }

    static commandParamTokens = function (message: string) {
        let tokens = [];

        let firstLayerTokens = [message];
        // if an even amount of quotes exist in the message, segment by quotes first
        let quoteCount = (message.match(/"/g) || []).length;
        if (quoteCount % 2 === 0 && quoteCount > 0) {
            firstLayerTokens = message.split('"');
        }

        // segment the first layer tokens that are outside of quotes into space-separated words
        for (let i in firstLayerTokens) {
            if (i % 2 == 1) {  // inside of quotes.  Paired -> successive swaps, starting at out
                tokens.push(firstLayerTokens[i]);
            } else {       // outside of quotes
                let words = firstLayerTokens[i].split(" ");
                for (let word of words) {
                    tokens.push(word);
                }
            }
        }

        // prune empty tokens
        for (let i = 0; i < tokens.length; i++) {
            if (tokens[i].length === 0) {
                tokens.splice(i--, 1);
            }
        }
        tokens.shift();
        return tokens;
    }

    static commandParamString = function (message: string) {
        let tokens = message.trim().split(" ");
        tokens.shift();
        return tokens.join(" ");
    }

    static attemptNumParameterFetch = function (message: string, parameter: string) {
        // "e!doAThing -parameter NNN -parameter q"
        //  ^------------------------------------^
        if (message.includes(parameter)) {
            // "e!doAThing -parameter NNN -parameter q"
            //             ^-------------------------^
            let dayTemp = message.substring(message.indexOf(parameter));
            //Skarm.spam(`Locked onto parameter \`${parameter}\` as ${dayTemp}`);
            if (dayTemp.includes(" ")) {
                // "e!doAThing -parameter NNN -parameter q"
                //                        ^--------------^
                dayTemp = dayTemp.substring(dayTemp.indexOf(" ") + " ".length);
                //Skarm.spam(`Locked onto parameter \`${parameter}\` as ${dayTemp}`);
                if (dayTemp.includes(" ")) {
                    // "e!doAThing -parameter NNN -parameter q"
                    //                        ^-^
                    dayTemp = dayTemp.substring(0, dayTemp.indexOf(" "));
                    //Skarm.spam(`Locked onto parameter \`${parameter}\` as ${dayTemp}`);
                } else {
                    //Skarm.spam(`Tail space not found.\n\`${dayTemp}\` from \`${message}\``);
                }
                let resultant = Number(dayTemp.trim());
                //Skarm.spam(`Output for parameter ${parameter}: \`${resultant}\` or as a string: \`${dayTemp}\` `);
                if (!isNaN(resultant)) return resultant;
                //Skarm.spam(`failed attempt to define parameter ${parameter}: ${dayTemp}\r\n from: ${message}`);

            }
        }
    }

    static ContainsUrl(string: string) {
        let urlRegex = /[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/;
        return string && string.match(urlRegex);
    }

    static extractGUIDs = function (message: string) {
        let regex = /\d+/g; // all sequences of integers (potential channel IDs)
        return [...message.matchAll(regex)].map(entry => entry[0]);
    }

    static extractUser = async function (message: any) {
        let userCandidates = Skarm.extractGUIDs(message);
        let lastId = null;
        for (let id of userCandidates) {
            let user = await Constants.client.users.fetch(id);
            if (user) return id;
            lastId = id;
        }
        return lastId;         // if an active ID isn't found, it may belong to a former user 
    }

    static extractTextChannel = function (message: any) {
        let channelIdCandidates = Skarm.extractGUIDs(message);
        // validate ID maps back to channel that skarm knows exists.
        // Return null if channel does not successfully resolve
        for (let id of channelIdCandidates) {
            let channelObj = Constants.client.Channels.get(id);
            if (channelObj && channelObj.isGuildText) return id;
        }
        return null;
    }

    static extractRole = function (message: any, iGuild: { roles: any[]; }) {
        let roleIdCandidates = Skarm.extractGUIDs(message);
        let roles = iGuild.roles.map((r: { id: any; }) => r.id);
        for (let id of roleIdCandidates) {
            if (roles.includes(id)) return id;
        }
        return null;
    }

    static escapeMarkdown = function (text: string) {
        let replacements = {
            '`': '\`',
            '_': '\_',
            '~': '\~',
            // '||' : '\|\|',
            // '\\' : '\\\\',
        };
        for (let r in replacements) {
            // @ts-ignore
            text = text.replace(new RegExp(r, 'gm'), replacements[r]);
        }
        return text;
    }
}
