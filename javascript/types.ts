import { Message } from "discord.js";
import { User } from "./user";
import { Guild } from "./guild";


export type GuildMessageEvent = {
    message: Message<true>;
}

export type iSkarmbot = {

}

export type Command = {
    aliases: string[],
    params: string[],
    usageChar: "!" | "@",
    helpText: string,
    examples: [
        {
            command: string,
            effect: string,
        }
    ],
    ignoreHidden: boolean,
    category: string,

    execute(
        bot: iSkarmbot,
        e: GuildMessageEvent,
        userData: User,
        guildData: Guild,
    ): void,

    help(
        bot: iSkarmbot,
        e: GuildMessageEvent
    ): void,
};
