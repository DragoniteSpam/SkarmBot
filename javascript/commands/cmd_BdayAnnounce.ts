"use strict";
import { Guild } from "../guild.js";
import { User } from "../user.js";
import { Skarm } from "../skarm.js";
import { Permissions } from "../permissions.js";
import { GuildMessageEvent, iSkarmbot, Command } from "../types.js";

module.exports = {
    aliases: ["birthdayannouncements", "bda"],
    params: ["enable", "disable", "list", "count"],
    usageChar: "@",
    helpText: [
        "Configures skarm to announce the birthdays of current members."
    ].join("\n"),
    examples: [
        { command: "e@birthdayannouncements enable", effect: "Configures skarm to announce birthdays in **this channel**" },
        { command: "e@bda", effect: "Indicates if this channel will announce birthdays" },
        { command: "e@bda enable", effect: "Configures skarm to announce birthdays in **this channel**" },
        { command: "e@bda disable", effect: "Turns off announcement of birthdays in **this channel**.  Announcements in other channels are unaffected." },
        { command: "e@bda count", effect: "Provides a count of how many users have allowed skarm to announce their birthday in this server" },
        { command: "e@bda list", effect: "Provides a list of users who have allowed skarm to announce their birthday in this server" },
        { command: "e@bda announce", effect: "Sends the announcement ahead of skarm's automated schedule for the day!" },
    ],
    ignoreHidden: false,
    perms: Permissions.MOD,
    category: "administrative",

    execute(bot: iSkarmbot, e: GuildMessageEvent, userData: User, guildData: Guild) {
        let cmd = Skarm.commandParamString(e.message.content);
        let bda = guildData.birthdayAnnouncer;
        let channel = e.message.channel;
        let success;
        switch (cmd) {
            case "enable":
            case "e":
                success = bda.enable(channel.id);
                if (success) {
                    Skarm.sendMessageDelay(channel, "I'll announce birthdays in this channel!");
                } else {
                    Skarm.sendMessageDelay(channel, "This channel is already configured to announce birthdays!");
                }
                break;

            case "disable":
            case "d":
                bda.disable(channel.id);
                Skarm.sendMessageDelay(channel, "Birthday announcements disabled in this channel!");
                break;

            case "list":
            case "l":
            case "":
                Skarm.sendMessageDelay(channel, "", false, {
                    timestamp: new Date(),
                    title: "Birthdays allowed to be announced in this server",
                    description: `Birthday announcements will be sent to: ${bda.channels.map(ch => `<#${ch}>`).join(" ") || "no channels"}`,
                    fields: bda.getEnabledMembers().map(m => {
                        return {
                            name: `${m.birthday}`,
                            value: `<@${m.id}>`,
                            inline: true
                        };
                    }),
                });
                break;

            case "count":
            case "c":
                Skarm.sendMessageDelay(channel, `I'll announce the birthdays of ${bda.getEnabledMembers().length} server members!`);
                break;

            case "announce":
                bda.announce();
                break;

            case "reset":
                bda.reset();
                break;
        }

    },

    help(bot: iSkarmbot, e: GuildMessageEvent) {
        Skarm.help(this, e);
    },
}

