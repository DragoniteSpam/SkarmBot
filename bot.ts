// lead spaghetti chef: https://github.com/DragoniteSpam
// secondary spaghetti chef: https://github.com/ArgoTheNaut
"use strict";

// don't touch this stuff - unless you want to, i guess

import { Activity, Client, Events, 
    GatewayIntentBits, Message, OmitPartialGroupDMChannel, PartialMessageReaction } from 'discord.js';
import fs from "fs";
import { spawn } from "child_process";
// discord things

// we made these
import Skarm from "./javascript/skarm.js";
import SkarmBot from "./javascript/skarmbot.js";
import Encrypt from "./javascript/encryption.js";
import Users from "./javascript/user.js";
import Guilds from "./javascript/guild.js";
import { Constants } from './javascript/constants.js';

// i'm in?
let tokenPath = "../discord_prod_token.txt";
if(process.env["SKARM_MODE"] === "test") {
	tokenPath = "../discord_test_token.txt";
}
const token = fs.readFileSync(tokenPath).toString().trim();
console.log(`Attempting to connect with token from: ${tokenPath}`);

// javascript
String.prototype.replaceAll = function(search, replacement) {
    return this.replace(new RegExp(search, "g"), replacement);
};

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildPresences,
        GatewayIntentBits.GuildMessageReactions,
    ]
});

client.login(token);


let uptimeController = {
	connectTime:     0,
	disconnectTime:  0
};

let bot: SkarmBot;

// try to put all of the actual event code in skarmbot.js to keep this main
// file clean
client.on(Events.ClientReady, (e) => {
	if (bot) {
		uptimeController.connectTime = Date.now();
		Skarm.log("Came back online after " + (uptimeController.connectTime - uptimeController.disconnectTime) / 1000 + " seconds down");
		return;
	}
	Constants.initializeDynamics(client);

	let dataPuller = spawn('pwsh', [Constants.skarmRootPath + "pullData.ps1"]);
    let skarmVersion = undefined;
	Encrypt.initialize();
	dataPuller.on('exit', (code) => {
		console.log("Pulled in skarmData.\nGit revision count: " + code);
        skarmVersion ??= code;
        console.log("Using version data: ", skarmVersion);
		Users.initialize(client);
		Guilds.initialize(client);
		bot = new SkarmBot(client, skarmVersion);
		Skarm.log("Connected as " + client.user?.username + ". Yippee!\n");
	});
	dataPuller.stderr.on("data", (err) => {
		console.error(err.toString());
	});
	dataPuller.stdout.on("data", (message) => {
		message = message.toString();
		if (message.length > 1) {	//if this minimum isn't included, extra new lines get added between each printed line
			console.log(message.replaceAll("\n", "").replaceAll("\r", ""));
		}
        
        let versionStartString = "Version: ";
        if(message.includes(versionStartString)){
            skarmVersion = message.substring(message.indexOf(versionStartString) + versionStartString.length);
        }
	});
	
})

client.Dispatcher.on(events.PRESENCE_UPDATE, e => {
	if(bot)
		setTimeout(()=>{bot.OnPresenceUpdate(e);},20);
});

client.Dispatcher.on(events.PRESENCE_MEMBER_INFO_UPDATE, e => {
	if(bot)
		bot.OnPresenceMemberUpdate(e);
});

client.Dispatcher.on(events.MESSAGE_CREATE, e => {
	if(bot)
		bot.OnMessageCreate(e);
});

client.Dispatcher.on(events.MESSAGE_DELETE, e => {
	if(bot)
		bot.OnMessageDelete(e.message);
});

//handle bulk message deletes
client.Dispatcher.on(events.MESSAGE_DELETE_BULK, e => {
	if(bot)
		for(let message of e.messages)
			bot.OnMessageDelete(message);
});

client.Dispatcher.on(events.MESSAGE_REACTION_ADD, e => {
	if(bot)
		bot.OnMessageReactionAdd(e);
});

client.Dispatcher.on(events.GUILD_MEMBER_ADD, e => {
	if(bot)
		bot.OnMemberAdd(e);
});

client.Dispatcher.on(events.GUILD_MEMBER_UPDATE, e => {
	if(bot)
		bot.OnMemberUpdate(e);
});

client.Dispatcher.on(events.GUILD_MEMBER_REMOVE, e => {
	if(bot)
		bot.OnMemberRemove(e);
});


client.Dispatcher.on(events.GUILD_BAN_ADD, e => {
	if(bot)
		bot.OnGuildBanAdd(e);
});

client.Dispatcher.on(events.GUILD_BAN_REMOVE, e => {
	if(bot)
		bot.OnGuildBanRemove(e);
});


//During a channel switch: Leave event will always be sent before the join event.
// This delta time may be of as little as <1ms.
// Because of this, these packets may be expected to arrive out of order.
// 20ms async period suggested for any channel state switching.

client.Dispatcher.on(events.VOICE_CHANNEL_JOIN, e => {
	if(bot)
		bot.OnVoiceChannelJoin(e);
});

client.Dispatcher.on(events.VOICE_CHANNEL_LEAVE, e => {
	if(bot)
		bot.OnVoiceChannelLeave(e);
});


client.Dispatcher.on(events.DISCONNECTED, e => {
	console.error("Network Error: disconnected at " + (new Date()).toString());
	uptimeController.disconnectTime = Date.now();
});
