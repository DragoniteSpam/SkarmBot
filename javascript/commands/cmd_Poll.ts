"use strict";
import { Guild } from "../guild.js";
import { User } from "../user.js";
import { Skarm } from "../skarm.js";
import { Permissions } from "../permissions.js";
import { GuildMessageEvent, iSkarmbot, Command } from "../types.js";

module.exports = {
    aliases: ["poll"],
    params: ["target"],
    usageChar: "@",
    helpText: "Polls a comic or all comics.",
    examples: [
        { command: "e!poll", effect: "Skarm will poll all the comics." },
        { command: "e!poll XKCD", effect: "Skarm will poll the XKCD channel for new releases." },
    ],
    ignoreHidden: false,
    perms: Permissions.MOM,
    category: "infrastructure",

    execute(bot: iSkarmbot, e: GuildMessageEvent, userData: User, guildData: Guild) {
        Skarm.spam("Polling:", e.message.content);
        bot.comics.poll(Skarm.commandParamString(e.message.content));
    },

    help(bot: iSkarmbot, e: GuildMessageEvent) {
        Skarm.help(this, e);
    },
}

