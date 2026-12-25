"use strict";
import { Guild } from "../guild.js";
import { User } from "../user.js";
import { Skarm } from "../skarm.js";
import { Permissions } from "../permissions.js";
import { GuildMessageEvent, iSkarmbot, Command } from "../types.js";

module.exports = {
        aliases: ["save","quicksave","s","f5"],
        params: [],
        usageChar: "@",
        helpText: "Save skarm's data in memory to storage. Saving data will automatically run during a restart or shutdown command",
        examples: [
            {command: "e@save", effect: "Saves data."}
        ],
        ignoreHidden: false,
        perms: Permissions.MOM,
        category: "infrastructure",

        execute(bot: iSkarmbot, e: GuildMessageEvent, userData: User, guildData: Guild) {
            bot.save(Constants.SaveCodes.DONOTHING);
            Skarm.sendMessageDelay(e.message.channel, "Data has been saved.");
        },
        
        help(bot, e){
            Skarm.help(this, e);
        },
}

