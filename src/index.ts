/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * If you encounter any issues or need assistance with this code,
 * please make sure to credit "Persian Caesar" in your documentation or communications.
 */

import "dotenv/config";
import {
  Client,
  Collection,
  GatewayIntentBits,
  Partials
} from "discord.js";
import { LavalinkManager } from "@persian-caesar/discord-player";
import clc from "cli-color";
import fs from "fs";
import path from "path";

import { config } from "./config";
import { createDatabase } from "./database";
import { BotClient } from "./types";
import { post } from "./functions/logger";
import { error } from "./functions/error";

// Package info
const pkg = require("../package.json");

// Create client with required intents
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ],
  partials: [Partials.Channel, Partials.Message, Partials.User, Partials.GuildMember]
}) as BotClient;

// Attach collections & config
client.prefix = config.discord.prefix;
client.token = config.discord.token;
client.commands = new Collection();
client.cooldowns = new Collection();
client.players = new Collection();

// Lavalink Manager
client.manager = LavalinkManager(client as any, {
  send(id: string, payload: any) {
    const guild = client.guilds.cache.get(id);
    if (guild) guild.shard.send(payload);
  },
  nodes: config.lavalink.nodes as any
});

async function bootstrap() {
  try {
    // Banner
    post(
      clc.cyanBright(`Welcome to ${clc.blueBright(pkg.name)}! | Version: ${clc.blueBright(pkg.version)}`) +
        "\n" +
        `Coded By ${clc.yellow("Sobhan-SRZA")} & ${clc.yellow("Persian Caesar")} With ${clc.redBright("❤️")}` +
        "\n" +
        `Discord: ${clc.blueBright("Mr.Sinre")} | ${clc.blueBright("https://dsc.gg/persian-caesar")}`,
      "W"
    );

    // Initialize Database
    post("Initializing database...", "S");
    client.db = createDatabase();
    await client.db.init();
    post(`Database (${config.source.database.type.toUpperCase()}) is ready.`, "S");

    // Load Handlers
    const handlersPath = path.join(__dirname, "handlers");
    const handlerFiles = fs.readdirSync(handlersPath).filter((f) => f.endsWith(".js") || f.endsWith(".ts"));

    let loaded = 0;
    for (const file of handlerFiles) {
      const handler = require(path.join(handlersPath, file));
      if (typeof handler.default === "function") {
        await handler.default(client);
      } else if (typeof handler === "function") {
        await handler(client);
      }
      loaded++;
    }
    post(`${clc.cyanBright(loaded)} handler(s) loaded successfully.`, "S");

    // Login
    if (!client.token) {
      post("Bot token is missing! Please set the `token` environment variable.", "E");
      process.exit(1);
    }

    post("Logging into Discord...", "S");
    await client.login(client.token);
  } catch (err) {
    error(err);
    process.exit(1);
  }
}

// Anti-crash
if (config.source.antiCrash) {
  process.on("unhandledRejection", (reason) => error(reason));
  process.on("uncaughtException", (err) => error(err));
  process.on("uncaughtExceptionMonitor", (err) => error(err));
}

bootstrap();
