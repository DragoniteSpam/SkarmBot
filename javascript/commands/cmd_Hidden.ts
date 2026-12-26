"use strict";
import { Guild } from "../guild.js";
import { User } from "../user.js";
import { Skarm } from "../skarm.js";
import { Permissions } from "../permissions.js";
import { GuildMessageEvent, iSkarmbot, Command } from "../types.js";

module.exports = {
        aliases: ["hidden"],
        params: [],
        usageChar: "@",
        helpText: "Lists *ALL* channels that skarm is ignoring in the server.",
        examples: [
            {command: "e@hidden", effect: "Skarm prints a list of the channels that he's ignoring"}
        ],
        ignoreHidden: false,
        perms: Permissions.MOD,
        category: "administrative",

        execute(bot: iSkarmbot, e: GuildMessageEvent, userData: User, guildData: Guild) {
            let msgStr = "Hidden channels:\n";
            guildData.getHiddenChannels().map((channel) => {
                msgStr += `<#${channel}>\n`;
            });
            Skarm.sendMessageDelay(e.message.channel, msgStr);
        },

        help(bot: iSkarmbot, e: GuildMessageEvent) {
            Skarm.help(this, e);
        },
}

