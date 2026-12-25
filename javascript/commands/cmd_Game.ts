"use strict";
import { Guild } from "../guild.js";
import { User } from "../user.js";
import { Skarm } from "../skarm.js";
import { Permissions } from "../permissions.js";
import { GuildMessageEvent, iSkarmbot, Command } from "../types.js";

module.exports = {
        aliases: ["game"],
        params: ["[name]"],
        usageChar: "@",
        helpText: "Sets Skarm's current game. Omitting the game name will reset it to the spaghetti count.",
        examples: [
            {command: "e@game", effect: "Resets the game to switch between the normal oscillating states."},
            {command: "e@game We are here to drink your beer", effect: "Sets the game skarm is currently playing to `We are here to drink your beer` indefinitely."}
        ],
        ignoreHidden: false,
        perms: Permissions.MOM,
        category: "infrastructure",

        execute(bot: iSkarmbot, e: GuildMessageEvent, userData: User, guildData: Guild) {
            let cps = Skarm.commandParamString(e.message.content);
            if (cps === undefined || cps === null || cps.length < 1 || cps === "cycle") {
                bot.game = Constants.GameState.AUTOMATIC;
                cps = bot.games[bot.game];
            } else {
                bot.game = Constants.GameState.MANUAL;
            }
            if (cps === "-")
                cps = undefined;

            bot.client.User.setGame({name: cps, type: 0, url: "https://github.com/DragoniteSpam/Skarmbot"});

            Skarm.sendMessageDelay(e.message.channel, "Game set to **" + cps + "**.");

        },

        help(bot: iSkarmbot, e: GuildMessageEvent) {
            Skarm.help(this, e);
        },
}

