/**
 * Guild Icon Scheduled Rotator
 */

"use strict";
import { parseCronExpression } from "cron-schedule";
import { Constants } from "../constants";

/**
 * since classes are serialized for Guilds.save, 
 *  setInterval cannot be attached to the object without
 *  causing circular serialization issues.
 * 
 * It also doesn't need to be saved as it gets reset when skarm restarts
 */
let subIntervals: { [guildID: string]: NodeJS.Timeout } = {};

export class Icon {
    cron: string;
    url: string;
    name: string;
    constructor(self: Icon) {
        this.cron = self.cron || "";
        this.url = self.url || "";
        this.name = self.name || "";
    }

    isValidCron() {
        try {
            return parseCronExpression(this.cron); // truthy object
        } catch (error) {
            return null; // falsy null
        }
    }

    isValidUrl() {
        if (!this.url) return false;
        return isValidUrl(this.url);
    }

    isValidIcon() {
        if (!this.isValidCron()) return "Bad cron";
        if (!this.isValidUrl()) return "Bad URL";
        return true;
    }

    async uploadToGuild(guildId: string) {
        let guild = await Constants.client.guilds.fetch(guildId);
        let name = undefined;
        let icon = this.isValidUrl();
        if (!icon) return;
        if (!guild) {
            console.log("[IconRotator.uploadToGuild] Null guild", guildId);
            return;
        }

        // format URL to get the buffer response back
        let url = `${icon}.png`;

        // load the buffer
        let response = await fetch(url);
        let aBuffer = await response.arrayBuffer();
        let buffer = Buffer.from(aBuffer);

        // TODO: check for perms

        // upload the icon to discord
        await guild.edit({ name, icon: buffer });
        return true;
    }

    isDue(fromDate = new Date()): boolean {
        let cron = this.isValidCron();
        let now = new Date();
        if (!cron) return false;

        if (cron.getNextDate(fromDate) <= now) {
            return true;
        }
        return false;
    }

    nextScheduledTime() {
        let cron = this.isValidCron();
        return cron?.getNextDate()?.toLocaleString('sv');
    }
}

export class IconRotator {
    channels: string[];
    lastUpdatedTime: number;
    enabled: boolean;
    icons: Icon[];
    guildId: string;

    constructor(self: IconRotator | undefined, guildId: string) {
        this.channels = self?.channels || [];                  // list of channel ID's
        this.lastUpdatedTime = self?.lastUpdatedTime || 0;     // Unix timestamp of last run
        this.enabled = self?.enabled || true;                  // turns the feature on and off without data destruction
        this.icons = (self?.icons || []).map(i => new Icon(i));
        this.guildId = guildId;

        // initial rotation after a presumed outage or update
        this.catchUp();

        // run every hour just to make sure we cover everyone in case of an outage
        // this is being run every hour as a lower bound in order to avoid any troublemaking with discord's rate limits
        // this also allows us to avoid having to clear any intervals when schedules are edited
        let tis = this;
        subIntervals[guildId] = setInterval(() => {
            tis.rotate();
        }, 1 * Constants.Time.HOURS);
    }

    getValidIcons() {
        return this.icons
            .filter(icon => !!icon)
            .filter(icon => icon.isValidUrl())
            .filter(icon => icon.isValidCron());
    }

    getNextState() {
        let validIcons = this.getValidIcons();
        let next = validIcons
            .filter(icon => icon.isValidCron())
            .map(icon => {
                let cron = icon.isValidCron();
                let date = cron!.getNextDate(new Date);
                return { cron, date, icon };
            })
            .sort((a, b) => a.date.getTime() - b.date.getTime())[0];

        let upcomingTime = next.date;
        let nextState = next.icon;

        return { nextState, upcomingTime };
    }

    getCurrentState() {
        let validIcons = this.getValidIcons();
        // console.log(`[IconRotator] catching up among ${validIcons.length} valid icons`);
        return validIcons
            .filter(icon => icon.isValidCron())
            .map(icon => {
                let cron = icon.isValidCron();
                let date = cron!.getPrevDate(new Date);
                return { cron, date, icon };
            })
            .sort((a, b) => {
                let diff = b.date.getTime() - a.date.getTime();
                // console.log("Diff:", diff, a.icon.name, b.icon.name);
                return diff;
            })
            .map(tuple => tuple.icon)[0];
    }

    async catchUp() {
        if (!this.enabled) return;
        let response = this.getCurrentState()?.uploadToGuild(this.guildId);
        this.updateTimestamp(response);
    }

    async rotate() {
        if (!this.enabled) return;

        let response = this.getValidIcons()
            .find(icon => icon.isDue(new Date(this.lastUpdatedTime)))
            ?.uploadToGuild(this.guildId);

        this.updateTimestamp(response);
    }

    async updateTimestamp(response: Promise<true | undefined> | undefined) {
        if (!response) return;

        // if an upload was made, update the last updated timestamp
        if (await response) {
            this.lastUpdatedTime = Date.now();
        }
    }
}

export function isValidUrl(url: string) {
    // imgur-only URLs
    let regex = /https:\/\/imgur\.com\/[\w]+/;
    // console.log(`Matching ${url} against ${regex}`);
    let match = url.match(regex);
    // console.log(`Result: ${match}`);
    return match?.[0];
}
