"use strict";

import { Message } from "discord.js";
import { User } from "./user";
import { Skarm } from "./skarm";
import { Constants } from "./constants";

export type Keyword = {
    aliases: string[];
    standalone: boolean;
    odds: number;   // [0,1] probability of event
    execute(e: {_userData: User, message: Message<true>}): void;
}

export let Keywords: {[keyword: string]: Keyword} = {
    Hug: {
        aliases: ["hug", "hugs"],
        standalone: true,
        odds: 0.1,

        execute(e: { _userData: User, message: Message<true> }) {
            Skarm.sendMessageDelay(e.message.channel, "_hugs " + e._userData.getName(e.message) + "_");
        },
    },
    Sandwich: {
        aliases: ["sandwich", "sandwiches"],
        standalone: true,
        odds: 0.1,

        execute(e: { _userData: User, message: Message<true> }) {
            Skarm.sendMessageDelay(e.message.channel, "_steals " + e._userData.getName(e.message) + "'s sandwich_");
        },
    },
    Sandvich: {
        aliases: ["sandvich", "sandviches"],
        standalone: true,
        odds: 0.25,

        execute(e: { _userData: User, message: Message<true> }) {
            Skarm.sendMessageDelay(e.message.channel, "_steals " + e._userData.getName(e.message) + "'s sandvich_");
        },
    },
    Balance: {
        aliases: ["perfectly balanced", "perfect balance"],
        standalone: false,
        odds: 0.5,

        execute(e: { _userData: User, message: Message<true> }) {
            Skarm.sendMessageDelay(e.message.channel, "as all things should be");
        },
    },
    Time: {
        aliases: ["what time"],
        standalone: false,
        odds: 0.75,

        execute(e: { _userData: User, message: Message<true> }) {
            Skarm.sendMessageDelay(e.message.channel, (new Date(Date.now() * 2 * Math.random())).toLocaleDateString('sv-en'));
        },
    },
    Thanks: {
        aliases: ["thank*skarm"],
        standalone: false,
        odds: 0.9,

        execute(e: { _userData: User, message: Message<true> }) {
            Skarm.sendMessageDelay(e.message.channel, "no problem, buddy");
        },
    },
    KnifeDragon: {
        aliases: ["knife dragon"],
        standalone: false,
        odds: 1,

        execute(e: { _userData: User, message: Message<true> }) {
            Skarm.sendMessageDelay(e.message.channel, "_stabs dragonite_");
        },
    },
    Cookie: {
        aliases: ["cookie"],
        standalone: false,
        odds: 0.1,

        execute(e: { _userData: User, message: Message<true> }) {
            Skarm.sendMessageDelay(e.message.channel, "_steals " + e._userData.getName(e.message) + "'s cookies_");
        },
    },
    Debug: {
        aliases: ["debug"],
        standalone: false,
        odds: 0.3,

        execute(e: { _userData: User, message: Message<true> }) {
            Skarm.sendMessageDelay(e.message.channel, "the bugs didn't go away, they just got better at hiding");
        },
    },
    Wooki: {
        aliases: ["droids", "wooki"],
        standalone: true,
        odds: 0.3,

        execute(e: { _userData: User, message: Message<true> }) {
            Skarm.sendMessageDelay(e.message.channel, "it is critical that we send an attack group there immediately. it is a system we cannot afford to lose.");
        },
    },
    FightClub1: {
        aliases: ["first*rule*fight*club"],
        standalone: true,
        odds: 0.9,

        execute(e: { _userData: User, message: Message<true> }) {
            Skarm.sendMessageDelay(e.message.channel, "The first rule of Fight Club is: you do not talk about Fight Club.");
        },
    },
    FightClub2: {
        aliases: ["second*rule*fight*club"],
        standalone: true,
        odds: 0.9,

        execute(e: { _userData: User, message: Message<true> }) {
            Skarm.sendMessageDelay(e.message.channel, "The second rule of Fight Club is: you DO NOT talk about Fight Club!");
        },
    },
    HelloThere: {
        aliases: ["hello there"],
        standalone: false,
        odds: 1,

        execute(e: { _userData: User, message: Message<true> }) {
            let head = Constants.Lightsabers.Head;
            let blank = Constants.Lightsabers.Blank;

            let titlesCollection = {
                "king": 1,
                "queen": 1,
                "president": 1,
                "dictator": 1,
                "emperor": 1,
                "general": 1,
                "chancellor": 1,
                "guru": 1,
                "janitor": 1,
                "commander": 1,
                "captain": 1,
                "commodore": 1,
                "marshal": 1,
                "doctor": 1,
                "senator": 1,
            };

            let sabers = Constants.Lightsabers;

            let refName = e._userData.getName(e.message).toLowerCase();

            // set the user's title if they have one in their name
            let userTitle = "general";
            for (let title in titlesCollection) {
                if (refName.includes(title) || e.message.author.displayName?.toLowerCase()?.includes(title)) {
                    userTitle = title;
                    refName = refName.replace(title, "");        // remove the title from their name to avoid redundancy
                }
            }

            // set the user's name as a best approximation of the longest component of their refName
            let nameComponents = refName.split(" ");
            let usedName = "";
            for (let component of nameComponents) {
                if (component.length > usedName.length)
                    usedName = component;
            }

            function randomLeft() {
                try {
                    if (1)
                        return sabers.Hilts.Left;
                } catch (e) {
                    Skarm.spam(JSON.stringify(sabers));
                }
                let colors = Object.values(Constants.Lightsabers.Left);
                return colors[Math.floor(Math.random() * colors.length)];
            }

            function randomRight() {
                try {
                    if (1)
                        return sabers.Hilts.Right;
                } catch (e) {
                    Skarm.spam(JSON.stringify(sabers));
                }
                let colors = Object.values(Constants.Lightsabers.Right);                
                return colors[Math.floor(Math.random() * colors.length)];
            }

            function recursiveEdits(message: Message, i: number) {
                if (!message.content.toLowerCase().includes("hilt")) return;
                setTimeout(() => {
                    if (i % 2) {//Left start
                        message.edit(Skarm.lightsaber.insertLeft(message.content, 2)).then((r) => recursiveEdits(r, i + 1));
                    } else {//Right start
                        message.edit(Skarm.lightsaber.insertRight(message.content, 2)).then((r) => recursiveEdits(r, i + 1));
                    }
                }, 350);
            }

            let content = userTitle.toUpperCase() + " " + usedName.toUpperCase() + "\nYou are a bold one.\n" + randomLeft() + randomLeft() + head + randomRight() + randomRight();
            if (refName.toLowerCase().includes("master")) {
                content = "**" + refName.toUpperCase() + "\nYou are a bold one.**\n" +
                    randomLeft() + randomLeft() + blank + randomRight() + randomRight() + "\n" +
                    randomLeft() + randomLeft() + head + randomRight() + randomRight() + "\n" +
                    randomLeft() + randomLeft() + blank + randomRight() + randomRight() + "\n"
            }
            e.message.channel.send(content).then(r => {
                recursiveEdits(r, Math.floor(Math.random() * 2));
            });
        },
    },
}
