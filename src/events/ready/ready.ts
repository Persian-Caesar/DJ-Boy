/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * If you encounter any issues or need assistance with this code,
 * please make sure to credit "Persian Caesar" in your documentation or communications.
 */

import { ActivityType, REST, Routes } from "discord.js";
import os from "os";
import { BotClient } from "../../types";
import { config } from "../../config";
import { post, logger } from "../../functions/logger";
import { error } from "../../functions/error";
import { chooseRandom, replaceValues } from "../../functions/utils";
import { startStatusWatcher } from "../../functions/statusManager";
import clc from "cli-color";

/**
 * Fired when the bot is fully ready.
 * Registers slash commands and starts status rotation.
 */
export default async function ready(client: BotClient): Promise<void> {
  try {
    // Register Slash Commands
    const commands = client.commands
      .filter((cmd) => cmd.onlySlash !== false)
      .map((cmd) => ({
        name: cmd.name,
        description: cmd.description,
        options: cmd.options || []
      }));

    const rest = new REST({ version: "10" }).setToken(client.token);

    post(`Updating ${clc.cyanBright(commands.length)} slash command(s)...`, "S");

    const data = (await rest.put(Routes.applicationCommands(client.user!.id), {
      body: commands
    })) as any[];

    post(`${clc.cyanBright(data.length)} slash command(s) successfully registered.`, "S");

    // Attach command IDs
    const fetched = await client.application!.commands.fetch();
    for (const [name, cmd] of client.commands) {
      const slash = fetched.find((c) => c.name === name);
      if (slash) {
        (cmd as any).id = slash.id;
      }
    }

    // Status rotation
    setInterval(async () => {
      if (config.discord.status.activity.length === 0) return;

      const presence = chooseRandom(config.discord.status.presence as string[]);
      const activityText = chooseRandom(config.discord.status.activity as string[]);
      const typeName = chooseRandom(config.discord.status.type as string[]);

      const usedCommands = (await client.db.get<number>("totalCommandsUsed")) || 0;

      const name = replaceValues(activityText, {
        username: client.user!.displayName,
        servers: client.guilds.cache.size.toLocaleString(),
        members: client.guilds.cache.reduce((a, b) => a + b.memberCount, 0).toLocaleString(),
        prefix: config.discord.prefix,
        usedCommands: usedCommands.toLocaleString()
      });

      const activityType = (ActivityType as any)[typeName] ?? ActivityType.Custom;

      client.user!.setPresence({
        status: presence as any,
        activities: [
          {
            type: activityType,
            name,
            state: typeName === "Custom" ? name : undefined
          }
        ]
      });
    }, 30_000);

    // Startup log
    post(`${clc.blueBright("Discord bot is online!")}\n${clc.cyanBright(client.user!.tag)} is now online.`, "S");

    logger(
      clc.blueBright("Working Guilds: ") +
        clc.cyanBright(`${client.guilds.cache.size.toLocaleString()} Servers`) +
        "\n" +
        clc.blueBright("Watching Members: ") +
        clc.cyanBright(
          `${client.guilds.cache.reduce((a, b) => a + b.memberCount, 0).toLocaleString()} Members`
        ) +
        "\n" +
        clc.blueBright("Commands: ") +
        clc.cyanBright(
          `slash[${client.commands.filter((c) => c.onlySlash !== false).size}] & message[${client.commands.filter((c) => c.onlyMessage).size}]`
        ) +
        "\n" +
        clc.blueBright("Discord.js: ") +
        clc.cyanBright(`v${require("discord.js").version}`) +
        "\n" +
        clc.blueBright("Node.js: ") +
        clc.cyanBright(process.version) +
        "\n" +
        clc.blueBright("Platform: ") +
        clc.cyanBright(`${process.platform} ${process.arch}`) +
        "\n" +
        clc.blueBright("Memory: ") +
        clc.cyanBright(
          `${Math.round((os.totalmem() - os.freemem()) / 1024 / 1024).toLocaleString()}/${Math.round(os.totalmem() / 1024 / 1024).toLocaleString()} MB`
        )
    );

    // Public status channel (auto-repost + hourly refresh)
    startStatusWatcher(client);
  } catch (err) {
    error(err, "ready event");
  }
}
