"use strict";
import { Guild } from "../guild.js";
import { User } from "../user.js";
import { Skarm } from "../skarm.js";
import { Permissions } from "../permissions.js";
import { GuildMessageEvent, iSkarmbot, Command } from "../types.js";

module.exports = {
        aliases: ["rolerefresh","role","refresh"],
        params: [],
        usageChar: "!",
        helpText: "Refreshes level up role assignments (Role rewards need to be configured for this to do anything useful)",
        examples: [
            {command: "e!refresh", effect: "Forces a refresh of your leveled roles."}
        ],
        ignoreHidden: false,
        category: "leveling",

        execute(bot: iSkarmbot, e: GuildMessageEvent, userData: User, guildData: Guild) {
            guildData.roleCheck(e.message.member, guildData.expTable[e.message.author.id]);
            Skarm.sendMessageDelay(e.message.channel,"Refreshed your roles!");
        },

        help(bot: iSkarmbot, e: GuildMessageEvent) {
            Skarm.help(this, e);
        },
}

