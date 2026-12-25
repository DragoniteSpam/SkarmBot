"use strict";
const { os, request, Skarm, Constants, Web, Users, Guilds, Permissions, Skinner, SarGroups, ShantyCollection } = require("./_imports.js");

module.exports = {
    aliases: ["user"],
    params: [],
    usageChar: "@",
    helpText: "Prints all of your profile data",
    examples: [
        { command: "e@user", effect: "Skarm sends you your profile data in whole" }
    ],
    ignoreHidden: false,
    perms: Permissions.MOM,
    category: "infrastructure",

    execute(bot: iSkarmbot, e: GuildMessageEvent, userData: User, guildData: Guild) {
        Skarm.sendMessageDelay(e.message.channel, "```" + JSON.stringify(userData, null, 4) + "```");
    },

    help(bot: iSkarmbot, e: GuildMessageEvent) {
        Skarm.help(this, e);
    },
}

