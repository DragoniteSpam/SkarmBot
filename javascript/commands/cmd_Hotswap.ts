"use strict";
import { Guild } from "../guild.js";
import { User } from "../user.js";
import { Skarm } from "../skarm.js";
import { Permissions } from "../permissions.js";
import { GuildMessageEvent, iSkarmbot, Command } from "../types.js";

/**
 * Guild data is assumed to be moving too rapidly to be able to safely operate on it
 */
module.exports = {
    aliases: ["hotswap"],
    params: [],
    usageChar: "@",
    helpText: "Debug command to reload user data to files, unencrypted.  Only for use in extreme circumstances",
    examples: [
        { command: "e@hotswap", effect: "Loads user data from `./debug/`." }
    ],
    ignoreHidden: false,
    perms: Permissions.MOM,
    category: "infrastructure",

    execute(bot: iSkarmbot, e: GuildMessageEvent, userData: User, guildData: Guild) {
        bot.loadDebug();

        Skarm.sendMessageDelay(e.message.channel, "Reloaded the debug things!");
    },

    help(bot: iSkarmbot, e: GuildMessageEvent) {
        Skarm.help(this, e);
    },
}

