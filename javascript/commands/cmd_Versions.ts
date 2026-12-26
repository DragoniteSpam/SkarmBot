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
    aliases: ["versions"],
    params: [],
    usageChar: "@",
    helpText: "Debug command to log the packages perceived in the runtime environment",
    examples: [
        { command: "e@versions", effect: "Logs operating environment" }
    ],
    ignoreHidden: false,
    perms: Permissions.MOM,
    category: "infrastructure",

    execute(bot: iSkarmbot, e: GuildMessageEvent, userData: User, guildData: Guild) {
        Skarm.sendMessageDelay(e.message.channel, `
Perceived environment:
\`\`\`json
${JSON.stringify(process.versions, null, 4)
            }
\`\`\`
            `);
    },

    help(bot: iSkarmbot, e: GuildMessageEvent) {
        Skarm.help(this, e);
    },
}

