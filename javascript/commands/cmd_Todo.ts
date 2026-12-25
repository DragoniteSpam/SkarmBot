"use strict";
import { Guild } from "../guild.js";
import { User } from "../user.js";
import { Skarm } from "../skarm.js";
import { Permissions } from "../permissions.js";
import { GuildMessageEvent, iSkarmbot, Command } from "../types.js";

module.exports = {
        aliases: ["todo"],
        params: ["create the todo command"],
        usageChar: "@",
        helpText: "Logs to the todo list for the dev team",
        examples: [
            {command: "e@todo task", effect: "Records task to the todo channel"}
        ],
        ignoreHidden: false,
        perms: Permissions.MOM,
        category: "infrastructure",

        execute(bot: iSkarmbot, e: GuildMessageEvent, userData: User, guildData: Guild) {
            Skarm.todo(Skarm.commandParamString(e.message.content));
        },

        help(bot: iSkarmbot, e: GuildMessageEvent) {
            Skarm.help(this, e);
        },
}

