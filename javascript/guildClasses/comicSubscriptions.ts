"use strict";

import { ComicsCollection } from "../comics";
import { Constants } from "../constants";
import { Skarm } from "../skarm";

/**
 * since the two classes are serialized for Guilds.save, 
 *  setInterval cannot be attached to the object without
 *  causing circular serialization issues.
 */
let subIntervals: { [channelXComic: string]: NodeJS.Timeout } = {};

class Subscription {

    // The channel ID to send comics to
    channel: string;

    // Which comic (by name) the subscription is made to
    comic: string;

    /**
     * The position in the comics list of this entry. 
     * The value -1 indicates a live subscription feed.  
     * Not specifying the parameter will use the default live subscription.
     */
    index: number;

    /**
     * An instance of a subscription object, 
     * tracking a comic-channel pair and their tracking configuration 
     */
    constructor(channel: string, comic: string, index: number = -1) {
        this.channel = channel;
        this.comic = comic;
        this.index = index;

        if (!this.live()) {
            console.log("Set up catch-up publisher for comic:", this.channel, this.comic);
            let tis = this;
            subIntervals[channel + comic] = setInterval(
                () => { tis.postCatchup(); },
                1 * Constants.Time.DAYS
            );
        }
    }

    postCatchup() {
        // catch-up posts are only for non-live comic subscriptions
        if (this.live()) return;

        let comic = ComicsCollection.get(this.comic);
        if (!comic) {
            console.log("Failed to retrieve comic", this.comic, "from comic collection.  Got:", comic);
            return;
        }

        // check if the index has caught up to live yet
        if (comic.length() <= this.index) {
            console.log("Comic has caught up!");
            this.index = -1;
            return;
        }

        // post the next entry in the sequence
        comic.post(this.channel, this.index);

        // move up the pointer
        this.index++;
    }

    live() {
        // indicates if the subscription is to live releases
        // true  --> only notify about new releases
        // false --> post daily entries until caught up to live
        return (this.index === -1);
    }

    equals(other: Subscription) {
        // check if two subscriptions are the same channel+comic pair
        if (this.channel !== other.channel) return false;
        if (this.comic !== other.comic) return false;
        return true;
    }
}

export class ComicSubscriptions {
    subscriptions: Subscription[];
    constructor(oldChannels: { [comic: string]: string }, self: ComicSubscriptions) {
        this.subscriptions = [];

        // import legacy properties
        if (oldChannels) {
            for (let comic in oldChannels) {
                let channels = Object.keys(oldChannels[comic]);
                for (let channelID of channels) {
                    this.subscriptions.push(new Subscription(channelID, comic));
                }
            }
        }

        // merge with self
        if (self) {
            for (let sub of self.subscriptions) {
                this.subscriptions.push(new Subscription(sub.channel, sub.comic, sub.index));
            }
        }
    }

    notify(comicClassSignature: string, publishingData: string) {
        console.log("Comic channels for guild:", this.subscriptions);
        this.subscriptions
            .filter(sub => sub.comic === comicClassSignature) // publish just this comic class
            .filter(sub => sub.live())             // finding all the subscriptions to the live release only
            .map((sub) => {
                Skarm.spam(`Sending ${comicClassSignature} message to <#${sub.channel}>`);
                Skarm.sendMessageDelay(sub.channel, publishingData);
            });
    }

    getSubsFor(channel: string) {
        return this.subscriptions.filter(sub => sub.channel === channel);
    }

    getSubsTo(comic: string) {
        return this.subscriptions.filter(sub => sub.comic.toLowerCase() === comic.toLowerCase());
    }

    next(channel: string, comic: string) {
        let subscription = this.get(channel, comic);
        if (subscription) {
            // console.log("Posting catch-up for", subscription);
            subscription.postCatchup();
        } else {
            console.error("No matching subscriptions for", channel, comic);
        }
        // this._get(channel, comic).map(c => c.postCatchup());
    }

    _get(channel: string, comic: string) {
        // returns as array with 0 or 1 elements
        return this.subscriptions
            .filter(sub => sub.channel === channel)
            .filter(sub => sub.comic.toLowerCase() === comic.toLowerCase());
    }

    get(channel: string, comic: string) {
        // returns as object or null
        return this._get(channel, comic)[0];
    }

    isLive(channel: string, comic: string) {
        return this._get(channel, comic).filter(c => c.live()).length > 0;
    }

    isSubscribed(channel: string, comic: string) {
        return !!this.get(channel, comic);
    }

    subscribe(channel: string, comic: string) {
        this.subscriptions.push(new Subscription(channel, comic));
    }

    subscribeAt(channel: string, comic: string, index: number) {
        this.subscriptions.push(new Subscription(channel, comic, index));
    }

    unsubscribe(channel: string, comic: string) {
        let int = subIntervals[channel + comic];
        if (int) {
            clearInterval(int);
        }

        // remove this entity from the list
        this.subscriptions = this.subscriptions
            .filter(sub => sub.channel !== channel &&
                sub.comic.toLowerCase() !== comic.toLowerCase());
    }
}

