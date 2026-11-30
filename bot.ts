// lead spaghetti chef: https://github.com/DragoniteSpam
// secondary spaghetti chef: https://github.com/ArgoTheNaut
"use strict";

// don't touch this stuff - unless you want to, i guess

import {
	Activity, Client, Events,
	GatewayIntentBits, GuildBan, GuildMember, Message, MessageReaction, OmitPartialGroupDMChannel, PartialGuildMember, PartialMessage, PartialMessageReaction,
	Presence
} from 'discord.js';
import fs from "fs";
import { spawn } from "child_process";
// discord things

// we made these
import Skarm from "./javascript/skarm.js";
import Encrypt from "./javascript/encryption.js";
import Guilds from "./javascript/guild.js";
import { Constants } from './javascript/constants.js';
import { SkarmBot } from './javascript/skarmbot.js';
import { User } from './javascript/user.js';

// i'm in?
let tokenPath = "../discord_prod_token.txt";
if (process.env["SKARM_MODE"] === "test") {
	tokenPath = "../discord_test_token.txt";
}
const token = fs.readFileSync(tokenPath).toString().trim();
console.log(`Attempting to connect with token from: ${tokenPath}`);

// javascript
String.prototype.replaceAll = function (search, replacement) {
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
	connectTime: 0,
	disconnectTime: 0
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
		User.initialize(client);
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
		if (message.includes(versionStartString)) {
			skarmVersion = message.substring(message.indexOf(versionStartString) + versionStartString.length);
		}
	});

})

client.on(Events.PresenceUpdate, (op: Presence | null, np: Presence | null) => {
	if (bot)
		setTimeout(() => { bot.OnPresenceUpdate(op, np); }, 20);
});

client.on(Events.MessageCreate, (message: OmitPartialGroupDMChannel<Message<boolean>>) => {
	if (bot)
		bot.OnMessageCreate(message);
});

client.on(Events.MessageDelete, (message: OmitPartialGroupDMChannel<Message<boolean>> | PartialMessage<boolean>) => {
	if (bot)
		bot.OnMessageDelete(message);
});

//handle bulk message deletes
client.on(Events.MessageBulkDelete, (messages) => {
	if (bot)
		messages.map((msg) => {
			bot.OnMessageDelete(msg);
		});

});

client.on(Events.MessageReactionAdd, (e: MessageReaction | PartialMessageReaction) => {
	if (bot)
		bot.OnMessageReactionAdd(e);
});

client.on(Events.GuildMemberAdd, (member: GuildMember) => {
	if (bot)
		bot.OnMemberAdd(member);
});

client.on(Events.GuildMemberUpdate, (member: GuildMember | PartialGuildMember) => {
	if (bot)
		bot.OnMemberUpdate(member);
});

client.on(Events.GuildMemberRemove, (member: GuildMember | PartialGuildMember) => {
	if (bot)
		bot.OnMemberRemove(member);
});


client.on(Events.GuildBanAdd, (ban: GuildBan) => {
	if (bot)
		bot.OnGuildBanAdd(ban);
});

client.on(Events.GuildBanRemove, (ban: GuildBan) => {
	if (bot)
		bot.OnGuildBanRemove(ban,);
});


//During a channel switch: Leave event will always be sent before the join event.
// This delta time may be of as little as <1ms.
// Because of this, these packets may be expected to arrive out of order.
// 20ms async period suggested for any channel state switching.

client.on(Events.VoiceStateUpdate, e => {
	// todo: figure out what the new events are up to
	// if (bot)
		// bot.OnVoiceChannelJoin(e);
});

client.on(Events.VoiceServerUpdate, e => {
	// todo: figure out what the new events are up to
	// if (bot)
		// bot.OnVoiceChannelLeave(e);
});


client.on(Events.ShardDisconnect, e => {
	console.error("Network Error: disconnected at " + (new Date()).toString());
	uptimeController.disconnectTime = Date.now();
});
