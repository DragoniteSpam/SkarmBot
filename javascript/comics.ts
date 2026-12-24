"use strict";

import { readdirSync } from "fs";
import { ComicNotifier } from "./notificationServices/_comic_base_class";

/**
 * Comics
 * 
 * An intermediate interface like Commands 
 * that allows for scalable onboarding of many comic classes
 */


export class ComicsCollection {
    static comics: { [key: string]: ComicNotifier };
    static signatures: string[];
    static initialize() {
        ComicsCollection.comics = {};
        ComicsCollection.signatures = [];
        let dir = readdirSync("./javascript/notificationServices/")
            .filter(filename => filename[0] != "_")
            .map(f => f.split(".")[0]);

        for (let file of dir) {
            let _class = require("./notificationServices/" + file);
            ComicsCollection.comics[file] = new _class();
            let signature = ComicsCollection.comics[file].signature;
            console.log(`[ComicsCollection] Initialized comic: ${file} (${signature})`);
            ComicsCollection.signatures.push(signature);
        }

        console.log(`[ComicsCollection] Initialized ${Object.keys(ComicsCollection.comics).length} notification services.`);
        return ComicsCollection;
    }

    static getAvailableSubscriptions() {
        return ComicsCollection.signatures;
    }

    static get(target?: string) {
        if (!target) return null;
        console.log("Requested", target, "from comics collection:", Object.keys(ComicsCollection.comics));
        return ComicsCollection.comics[target] || ComicsCollection.comics[target.toLowerCase()];
    }

    static poll(target?: string) {
        let comic = ComicsCollection.get(target);
        if (comic) {
            comic._poll();
        } else {
            for (let c in ComicsCollection.comics) {
                ComicsCollection.comics[c]._poll();
            }
        }
    }

    static poisonPill(target?: string) {
        if (target) {
            return ComicsCollection.comics[target].poisonPill();
        }
        for (let comic in ComicsCollection.comics) {
            ComicsCollection.comics[comic].poisonPill();
        }
    }

    static save(target?: string) {
        if (target) {
            return ComicsCollection.comics[target].save();
        }
        for (let comic in ComicsCollection.comics) {
            ComicsCollection.comics[comic].save();
        }
    }
}

