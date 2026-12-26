"use strict";
import { Guild } from "../guild.js";
import { User } from "../user.js";
import { Skarm } from "../skarm.js";
import { Permissions } from "../permissions.js";
import { GuildMessageEvent, iSkarmbot, Command } from "../types.js";

module.exports = {
        aliases: ["3"],
        params: ["id", "t..."],
        usageChar: "@",
        helpText: "Hey, what are you doing here?!",
        examples: [
            {command: "e@1 429537000408875008", effect: "keys at this level"},
            {command: "e@1 429537000408875008 notificationChannels", effect: "keys of this level or formatter"}
        ],
        ignoreHidden: false,
        perms: Permissions.MOM,
        category: "infrastructure",

        execute(bot: iSkarmbot, e: GuildMessageEvent, userData: User, guildData: Guild) {
            let tokens = Skarm.commandParamTokens(e.message.content);
            try {
                let struct = guildData;
                while(tokens.length) {
                    let next = tokens.splice(0,1); //pop from the front
                    if(next in struct) {
                        struct = struct[next];
                    } else {
                        struct = `Error: key \`${next}\` does not exist in this structure`;
                        tokens = [];
                        break;
                    }
                }

                let response = JSON.stringify(struct, null, 3);
                if(response && response.length > Constants.MAX_MESSAGE_LENGTH) {
                    let summary = struct.length || Object.keys(struct); 
                    response = "Message is too long, keys: " + JSON.stringify(summary, null, 3);
                }

                if(response && response.length > Constants.MAX_MESSAGE_LENGTH) {
                    let type = typeof(struct);
                    if(struct.length){ type = "array of length" + struct.length;}
                    response = "Message is too long, type: " + type;
                }

                Skarm.sendMessageDelay(e.message.channel, response);
            } catch (err) {
                console.log(err);
                Skarm.sendMessageDelay(e.message.channel, "Error encountered while attempting to access.");
            }
        },

        help(bot: iSkarmbot, e: GuildMessageEvent) {
            Skarm.sendMessageDelay(e.message.channel, "(◕ ε ◕)");
        },
}

