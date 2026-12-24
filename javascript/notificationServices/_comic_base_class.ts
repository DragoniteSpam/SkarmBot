import { Skarm } from "../skarm.js";
import { Guild } from "../guild.js";
import { Constants } from "../constants.js";
import { readFileSync, writeFileSync } from "fs";
import { TextChannel } from "discord.js";

export abstract class ComicNotifier {
	interval: NodeJS.Timeout | null;
	enabled: boolean;
	comicArchivePath: string;
	comicArchive: any;

	// @ts-ignore set by setSignature
	signature: string;

	// @ts-ignore set by setTimePattern
	discoveryDelay_ms: number;

	// @ts-ignore set by setTimePattern
	pollingInterval_ms: number;

	constructor() {
		this.interval = null;
		this.enabled = true;
		this.setSignature();
		// @ts-ignore set by setSignature
		this.comicArchivePath = "../skarmData/" + this.signature + ".penguin";

		this.initialize();   // override this.initialize instead of the constructor itself
		this.loadComics();
		this.setTimePattern();
		this.schedule();
	}

	loadComics() {
		try {
			this.comicArchive = JSON.parse(readFileSync(this.comicArchivePath).toString());
			console.log("Loaded in", this.length(), this.signature, "comics.");
		} catch (e) {
			// this.enabled = false;
			this.comicArchive = this.createComicArchive();
			console.log("Could not initialize the " + this.signature + " archive.", this.comicArchivePath, e);
		}
	}

	length() {
		// Returns the number of comics currently in the collection
		if (Array.isArray(this.comicArchive)) {
			return this.comicArchive.length;
		} else {
			return Object.keys(this.comicArchive).length;
		}
	}

	createComicArchive(): any {
		// The data structure to store comics
		return [];
	}

	setSignature() {
		// automatic constant tracking the class of an object
		// this method should not be overwritten
		this.signature = this.constructor.name;
	}

	setTimePattern() {
		// This is set in a separate function to allow for easy inheritence overrides
		this.discoveryDelay_ms = Constants.Time.MINUTES * 15; // delay between when a new comic is discovered and when it is posted in channels
		this.pollingInterval_ms = Constants.Time.MINUTES * 30;  // how often skarm pokes the source feed for new comics
	}

	initialize() {
		// This should be overriden by extending classes to make any necessary one-time initializations
		;
	}

	save() {
		if (!this.enabled) return;
		writeFileSync(this.comicArchivePath, JSON.stringify(this.comicArchive));
		console.log("Saved " + this.signature + " Data");
	}

	poisonPill() {
		if (this.interval === null) return;
		// Destroy any artifacts of the object that will not cease operation from garbage collection
		clearInterval(this.interval);
	}

	schedule() {
		// Creates the interval-based scanner to poll the website for new releases
		if (!this.enabled) {
			Skarm.spam("Service is not enabled:", this.signature);
			return;
		}
		if (this.interval) { clearInterval(this.interval); }
		let tis = this;
		this.interval = setInterval(() => { tis._poll(); }, tis.pollingInterval_ms);
		Skarm.spam(`Scheduled comic: ${this.signature} at interval (ms): ${tis.pollingInterval_ms}`);
	}

	_poll() {
		console.log("Polling comic:", this.signature);
		Skarm.spam("Polling comic:", this.signature);
		this.poll();
	}

	// Implements the necessary web requesting and handling to find new releases.
	// This should always be overriden by extending classes to implement core behavior.
	// Once the desired data is retrieved, it should be sent to publishRelease() for publication to channels.
	abstract poll(): Promise<void>


	// If possible, run a query on an existing collection of comics to look for any matches.
	// Should return a list of links to potential matches.
	abstract get(comicID: string | number): string[]

	publishRelease(publishingData: string) {
		let tis = this;
		for (let guild in Guild.guilds) {
			setTimeout(() => {
				console.log("Notifying guild", guild, "of new release:", publishingData);
				Guild.guilds[guild].comicSubscriptions.notify(tis.signature, publishingData);
			}, tis.discoveryDelay_ms);
		}
		tis.save();
	}

	post(channel: string | TextChannel | null, comicID: string | number) {
		let results = this.get(comicID);
		if (results.length === 0) {
			Skarm.sendMessageDelay(channel, "I couldn't find any comics matching **" + comicID + "** \nヽ( ｡ ヮﾟ)ノ");
			return;
		}

		if (results.length === 1) {
			Skarm.sendMessageDelay(channel, results[0]);
			return;
		}

		if (results.length > 1) {
			const MAX_RESULTS = 10;
			let overflow = results.length - MAX_RESULTS;
			let printresults = [];
			for (let i = 0; i < Math.min(results.length, MAX_RESULTS); i++) {
				printresults[i] = "<" + results[i] + ">";
			}
			let message = "Could not find an exact match for **" + comicID + "**, try one of these: \n" + printresults.join("\n");
			if (overflow > 0) {
				message += "\n(And " + overflow + " more)";
			}
			Skarm.sendMessageDelay(channel, message);
			return;
		}
	}
}

module.exports = ComicNotifier;
