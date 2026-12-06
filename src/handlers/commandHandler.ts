/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * If you encounter any issues or need assistance with this code,
 * please make sure to credit "Persian Caesar" in your documentation or communications.
 */

import fs from "fs";
import path from "path";
import { BotClient, Command } from "../types";
import { post } from "../functions/logger";
import { firstUpperCase } from "../functions/utils";
import clc from "cli-color";

/**
 * Loads all commands from the commands directory.
 */
export default async function commandHandler(client: BotClient): Promise<void> {
  const commandsPath = path.join(__dirname, "../commands");

  if (!fs.existsSync(commandsPath)) {
    post("Commands directory not found.", "W");
    return;
  }

  const categories = fs.readdirSync(commandsPath);

  for (const category of categories) {
    const categoryPath = path.join(commandsPath, category);
    if (!fs.statSync(categoryPath).isDirectory()) continue;

    const files = fs.readdirSync(categoryPath).filter((f) => f.endsWith(".js") || f.endsWith(".ts"));

    for (const file of files) {
      try {
        const filePath = path.join(categoryPath, file);
        const commandModule = require(filePath);
        const command: Command = commandModule.default || commandModule;

        if (!command?.name) {
          post(`Command file ${file} is missing a name.`, "E");
          continue;
        }

        client.commands.set(command.name, command);
      } catch (err) {
        post(`Failed to load command ${file}: ${err}`, "E");
      }
    }
  }

  const slashCount = client.commands.filter((c) => c.onlySlash !== false).size;
  const messageCount = client.commands.filter((c) => c.onlyMessage).size;

  post(
    `${clc.cyanBright(slashCount)} Slash + ${clc.cyanBright(messageCount)} Message commands loaded.`,
    "S"
  );
}
