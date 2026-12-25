"use strict";
import { Guild } from "../guild.js";
import { Skarm } from "../skarm.js";
import { User } from "../user.js";
import { GuildMessageEvent, iSkarmbot, Command } from "../types.js";

module.exports = {
    aliases: ["action", "actions", "actioncount"],
    params: [],
    usageChar: "!",
    helpText: "Returns the number of actions in Skarm's log for the current server.",
    examples: [
        {command: "e!action", effect: "Reports the amount of action lines recorded for this server."}
    ],
    ignoreHidden: true,
    category: "meta",

    execute(bot: iSkarmbot, e: GuildMessageEvent, userData: User, guildData: Guild) {
        let guild = e.message.guild;
        Skarm.sendMessageDelay(e.message.channel, "Actions known for **" +
            guild.name + "**: " + guildData.getActionCount());
    },

    help(bot: iSkarmbot, e: GuildMessageEvent) {
        Skarm.help(this, e);
    },
};
