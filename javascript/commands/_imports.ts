import { Permissions } from "../permissions";

import os from "os";

import { ShantyCollection } from "../shanties";
import { Skarm } from "../skarm";
import { Constants } from "../constants";
import { Web } from "../web";
import { User } from "../user";
import { Guild } from "../guild";
import { Skinner } from "../skinnerbox";
import { SarGroup } from "../guildClasses/sar";

module.exports = {
    os: os,
    Skarm: Skarm,
    Constants: Constants,
    Web: Web,
    Users: User,
    Guilds: Guild,
    Permissions: Permissions,
    Skinner: Skinner,
    SarGroups: SarGroup,
    ShantyCollection: ShantyCollection
}
