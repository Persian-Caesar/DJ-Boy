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
import { BotClient } from "../types";
import { post } from "../functions/logger";
import clc from "cli-color";

/**
 * Loads and registers all event listeners.
 */
export default async function eventsHandler(client: BotClient): Promise<void> {
  const eventsPath = path.join(__dirname, "../events");

  if (!fs.existsSync(eventsPath)) {
    post("Events directory not found.", "W");
    return;
  }

  let count = 0;
  const folders = fs.readdirSync(eventsPath);

  for (const folder of folders) {
    const folderPath = path.join(eventsPath, folder);
    if (!fs.statSync(folderPath).isDirectory()) continue;

    const files = fs.readdirSync(folderPath).filter((f) => f.endsWith(".js") || f.endsWith(".ts"));

    for (const file of files) {
      try {
        const eventModule = require(path.join(folderPath, file));
        const event = eventModule.default || eventModule;
        const eventName = file.split(".")[0];

        if (typeof event === "function") {
          client.on(eventName, event.bind(null, client));
          count++;
        }
      } catch (err) {
        post(`Failed to load event ${file}: ${err}`, "E");
      }
    }
  }

  post(`${clc.cyanBright(count)} event(s) loaded successfully.`, "S");
}
