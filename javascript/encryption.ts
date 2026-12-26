"use strict";
import fs from "fs";
import crypto from "crypto-js";
import Skarm from "../javascript/skarm.js";

export class Encrypt {
    static dataToken: string;
    static initialize() {
        Encrypt.dataToken = fs.readFileSync("../aes.txt").toString();
    }

    static readSync(filename: string) {
        console.log("Loading in encrypted file:", filename);
        let data = fs.readFileSync(filename);
        return crypto.AES.decrypt(data.toString(), Encrypt.dataToken).toString(crypto.enc.Utf8);
    }

    static read(filename: string, callback: (data: string) => void) {
        console.log("Loading in encrypted file:", filename);
        fs.readFile(filename, function (err, data) {
            console.log("Loaded encrypted file:", filename);
            if (err) return Skarm.logError(err);
            callback(
                crypto.AES.decrypt(data.toString(), Encrypt.dataToken).toString(crypto.enc.Utf8),
            );
        });
    }

    static write(filename: string, data: string) {
        return new Promise((res, rej) => {
            fs.writeFile(
                filename,
                crypto.AES.encrypt(data, Encrypt.dataToken).toString(),
                function (err) {
                    if (err) {
                        Skarm.logError(err);
                        rej(err);
                    } else {
                        res(true);
                    }
                }
            );
        });
    }

    static append(filename: string, data: string) {
        Encrypt.read(filename, (existingContent) => {
            Encrypt.write(filename, existingContent + data);
        });
    }
}
