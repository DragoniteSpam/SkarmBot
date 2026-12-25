"use strict";
import { Guild } from "../guild.js";
import { User } from "../user.js";
import { Skarm } from "../skarm.js";
import { Permissions } from "../permissions.js";
import { GuildMessageEvent, iSkarmbot, Command } from "../types.js";

module.exports = {
        aliases: ["0", "output", "stdout"],
        params: ["...data"],
        usageChar: "@",
        helpText: "Infra message forwarding to test standard output logs",
        examples: [
            {command: "e@output logged error message", effect: "post to log"},
        ],
        ignoreHidden: false,
        perms: Permissions.MOM,
        category: "infrastructure",

        execute(bot: iSkarmbot, e: GuildMessageEvent, userData: User, guildData: Guild) {
            let msg = Skarm.commandParamString(e.message.content);
            Skarm.log(msg);
        },

        help(bot: iSkarmbot, e: GuildMessageEvent) {
            Skarm.sendMessageDelay(e.message.channel, "(◕ ε ◕)");
        },
}

