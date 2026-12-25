"use strict";
import { Guild } from "../guild.js";
import { User } from "../user.js";
import { Skarm } from "../skarm.js";
import { Permissions } from "../permissions.js";
import { GuildMessageEvent, iSkarmbot, Command } from "../types.js";

module.exports = {
    aliases: ["drago", "dragonite"],
    params: [],
    usageChar: "!",
    helpText: "reminds the bot author to get some sunshine once in a while",
    examples: [
        {command: "e!drago", effect: "Instructs the lead spaghetti chef to acquire vitamin D."}
    ],
    ignoreHidden: true,
    category: "general",
    
    execute(bot: iSkarmbot, e: GuildMessageEvent, userData: User, guildData: Guild) {
        Skarm.sendMessageDelay(e.message.channel, "go play outside dragonite");
    },
    
    help(bot: iSkarmbot, e: GuildMessageEvent) {
        Skarm.help(this, e);
    },
}
