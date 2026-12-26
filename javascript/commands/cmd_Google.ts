"use strict";
import { Guild } from "../guild.js";
import { User } from "../user.js";
import { Skarm } from "../skarm.js";
import { Permissions } from "../permissions.js";
import { GuildMessageEvent, iSkarmbot, Command } from "../types.js";

module.exports = {
        aliases: ["google", "cosia"],
        params: ["query..."],
        usageChar: "!",
        helpText: "Returns the results of a web search of the specified query. The `cosia` alias is an acceptable usage of punning.",
        examples: [
            {command: "e!google sonder definition", effect: "Provides a link to a search engine query for `sonder definition`"}
        ],
        ignoreHidden: true,
        category: "web",

        execute(bot: iSkarmbot, e: GuildMessageEvent, userData: User, guildData: Guild) {
            let url = Web.google(Skarm.commandParamString(e.message.content));
            Skarm.sendMessageDelay(e.message.channel, url);
        },
        
        help(bot: iSkarmbot, e: GuildMessageEvent) {
            Skarm.help(this, e);
        },
}

