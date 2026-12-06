/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * If you encounter any issues or need assistance with this code,
 * please make sure to credit "Persian Caesar" in your documentation or communications.
 */

import { Guild } from "discord.js";
import { BotClient } from "../../types";
import { error } from "../../functions/error";
import { sendGuildAlert } from "../../functions/sendGuildAlert";

export default async function guildDelete(client: BotClient, guild: Guild): Promise<void> {
  try {
    await sendGuildAlert({
      client,
      guild,
      isWebhook: true,
      description: `**-# I've been removed from a server. Still serving \`${client.guilds.cache.size.toLocaleString()}\` servers.**`
    });
  } catch (err) {
    error(err);
  }
}
