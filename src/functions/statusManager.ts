/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * If you encounter any issues or need assistance with this code,
 * please make sure to credit "Persian Caesar" in your documentation or communications.
 */

import { TextChannel } from "discord.js";
import { BotClient } from "../types";
import { config } from "../config";
import { error } from "./error";
import { post } from "./logger";
import { buildStatusEmbed, buildStatusComponents } from "./statusEmbed";

const DB_KEY = "publicStatusMessage";

/**
 * Ensures a public status message exists in the configured stats channel.
 * - If the stored message is missing / deleted → posts a new one and saves the ID.
 * - If it exists → optionally updates it.
 */
export async function ensureStatusMessage(client: BotClient, forceUpdate = false): Promise<void> {
  const channelId = config.discord.support.statsChannel;
  if (!channelId) return;

  try {
    const channel = await client.channels.fetch(channelId).catch(() => null);
    if (!channel || !channel.isTextBased()) {
      post(`Stats channel (${channelId}) not found or not text-based.`, "W");
      return;
    }

    const textChannel = channel as TextChannel;
    const storedId = await client.db.get<string>(DB_KEY);

    let message = null;
    if (storedId) {
      message = await textChannel.messages.fetch(storedId).catch(() => null);
    }

    const embed = await buildStatusEmbed(client);
    const components = buildStatusComponents(client.user!.id);

    if (!message) {
      // Message missing → create a new one
      const sent = await textChannel.send({ embeds: [embed], components });
      await client.db.set(DB_KEY, sent.id);
      post("Public status message created.", "S");
      return;
    }

    if (forceUpdate) {
      await message.edit({ embeds: [embed], components });
    }
  } catch (err) {
    error(err, "ensureStatusMessage");
  }
}

/**
 * Starts a background interval that periodically checks whether the
 * public status message still exists and recreates it if needed.
 * Also refreshes the content every hour.
 */
export function startStatusWatcher(client: BotClient): void {
  if (!config.discord.support.statsChannel) return;

  // Initial post
  ensureStatusMessage(client, true).catch(() => null);

  // Every 5 minutes: check existence (recreate if deleted)
  setInterval(() => {
    ensureStatusMessage(client, false).catch(() => null);
  }, 5 * 60 * 1000);

  // Every 1 hour: force content refresh
  setInterval(() => {
    ensureStatusMessage(client, true).catch(() => null);
  }, 60 * 60 * 1000);

  post("Public status watcher started.", "S");
}
