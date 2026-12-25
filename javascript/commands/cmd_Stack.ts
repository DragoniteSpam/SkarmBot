"use strict";
import { Guild } from "../guild.js";
import { User } from "../user.js";
import { Skarm } from "../skarm.js";
import { Permissions } from "../permissions.js";
import { GuildMessageEvent, iSkarmbot, Command } from "../types.js";

module.exports = {
        aliases: ["stack", "so", "stackoverflow"],
        params: ["query..."],
        usageChar: "!",
        helpText: "Returns a Stackoverflow search for the given query",
        examples: [
            {command: "e!stackoverflow how to center a div inside of a div", effect: "Provides a link to the stack overflow search results for `how to center a div inside of a div`"}
        ],
        ignoreHidden: true,
        category: "web",

        execute(bot, e, userData, guildData) {
            let url = Web.stackOverflow(Skarm.commandParamString(e.message.content));
            Skarm.sendMessageDelay(e.message.channel, url);
        },
        
        help(bot, e) {
            Skarm.help(this, e);
        },
}

