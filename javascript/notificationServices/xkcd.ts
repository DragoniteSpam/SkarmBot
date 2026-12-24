"use strict";
import request from "request";

import { Skarm } from "../skarm.js";
import { Constants } from "../constants.js";
import { ComicNotifier } from "./_comic_base_class.js";
import { TextChannel } from "discord.js";

export type XKCDComicRecord = [
	title: string,
	xkcdID: string | number,
];

function URLify(xkcdNum: string | number) {
	return `https://xkcd.com/${xkcdNum}/`
}

export class XKCD extends ComicNotifier {
	// @ts-ignore
	comicArchive: { ordered: string[]; alphabetized: XKCDComicRecord[]; };

	length() {
		return this.comicArchive.ordered.length;
	}

	createComicArchive(): { ordered: string[]; alphabetized: XKCDComicRecord[]; } {
		let ordered: string[] = [];
		let alphabetized: XKCDComicRecord[] = [];
		return {
			ordered,
			alphabetized
		};
	}

	setTimePattern() {
		// Uncomment during testing for faster polling
		this.discoveryDelay_ms = 0; // delay between when a new comic is discovered and when it is posted in channels
		this.pollingInterval_ms = 1000 * 60 * 30;  // how often skarm pokes the source feed for new comics
	}

	async poll() {
		if (!this.enabled) return;
		let tis = this;
		let newXkcdId = this.length();

		let params = {
			timeout: 2000,
			followAllRedirects: true,
			uri: URLify(newXkcdId),
		};

		console.log("Requesting:", JSON.stringify(params));
		request.get(params, function (error: any, response: { statusCode: number; }, body: string) {
			//Skarm.spam(JSON.stringify(response));return;
			if (!response) return Skarm.spam("Failed to receive a response object when attempting to request " + JSON.stringify(params));
			if (response.statusCode !== 200) return;
			if (!error) {
				let startTarget = "<title>";
				let arguo = body.indexOf(startTarget);
				let title = body.substring(arguo + startTarget.length);
				title = title
					.substring(0, title.indexOf("<"))
					.replace("xkcd: ", "");
				tis.comicArchive.ordered.push(title);
				tis.comicArchive.alphabetized.push([title, newXkcdId]);
				tis.comicArchive.alphabetized.sort((a, b) => { return (a[0] > b[0]) ? 1 : -1; });
				console.log("Publishing release:", params.uri);
				tis.publishRelease(params.uri);
			}
		});
	}

	get(id: string | number): string[] {
		if (Number.isInteger(id)) return [URLify(id)];
		if (typeof id === "number") return [URLify(Math.floor(id))];
		id = (id || "").toLowerCase();
		if (id === "") return ["https://xkcd.com/"];
		return [];
	}

	post(channel: string | TextChannel | null, id: string) {
		if (!this.enabled) return;
		let comics = this.get(id);
		if (comics.length === 1)
			return Skarm.sendMessageDelay(channel, comics[0]);


		// the name IDs have already been loaded in lower case
		let results = [];
		for (let i in this.comicArchive.alphabetized) {
			let data = this.comicArchive.alphabetized[i];
			// is an exact match?
			if (data[0] === id) {
				results = [[data[0], "https://xkcd.com/" + data[1] + "/"]];
				break;
			}
			// is a missal of silos?
			//console.log(`Searching for ${id} in ${data[0]}`);
			if (data[0].includes("xkcd: ")) data[0] = data[0].replace("xkcd: ", "");	//correct any artifacts that were imported in the form "xkcd: title"
			if (data[0].includes(id)) {
				results.push([data[0], "https://xkcd.com/" + data[1] + "/"]);
			}
		}

		if (results.length === 0) {
			Skarm.sendMessageDelay(channel, "I couldn't find any xkcds containing **" + id + "** in the title\nヽ( ｡ ヮﾟ)ノ");
			return;
		}

		if (results.length === 1) {
			Skarm.sendMessageDelay(channel, results[0][1]);
			return;
		}

		if (results.length > 1) {
			const MAX_RESULTS = 10;
			let overflow = results.length - MAX_RESULTS;
			let printresults = [];
			for (let i = 0; i < Math.min(results.length, MAX_RESULTS); i++) {
				printresults[i] = "**" + results[i][0] + "** <" + results[i][1] + ">";
			}
			let message = "Could not find an exact match for **" + id + "**, try one of these: \n" + printresults.join("\n");
			if (overflow > 0) {
				message += "\n(And " + overflow + " more)";
			}
			Skarm.sendMessageDelay(channel, message);
			return;
		}

		return;
	}
}

module.exports = XKCD;
