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

const DB_KEY_MESSAGE = "publicStatusMessage";
const DB_KEY_LAST_POST = "publicStatusLastPost";

/** Returns YYYY-MM-DD for the current UTC day */
function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Ensures a public status message exists in the configured stats channel.
 *
 * Behaviour (no spam):
 * - On bot start: create the message only if it is missing.
 * - If the message was deleted: recreate at most once per calendar day
 *   (or immediately on the next bot restart).
 * - Content is never auto-refreshed on a timer — only via the Refresh button.
 */
export async function ensureStatusMessage(
  client: BotClient,
  options: { forceCreate?: boolean; forceUpdate?: boolean } = {}
): Promise<void> {
  const channelId = config.discord.support.statsChannel;
  if (!channelId) return;

  try {
    const channel = await client.channels.fetch(channelId).catch(() => null);
    if (!channel || !channel.isTextBased()) {
      post(`Stats channel (${channelId}) not found or not text-based.`, "W");
      return;
    }

    const textChannel = channel as TextChannel;
    const storedId = await client.db.get<string>(DB_KEY_MESSAGE);
    const lastPostDay = await client.db.get<string>(DB_KEY_LAST_POST);

    let message = null;
    if (storedId) {
      message = await textChannel.messages.fetch(storedId).catch(() => null);
    }

    // Message still exists → optional content update only when explicitly requested
    if (message) {
      if (options.forceUpdate) {
        const embed = await buildStatusEmbed(client);
        const components = buildStatusComponents(client.user!.id);
        await message.edit({ embeds: [embed], components }).catch(() => null);
      }
      return;
    }

    // Message is missing. May we create a new one?
    const canCreate =
      options.forceCreate === true || // bot restart / explicit
      lastPostDay !== todayKey(); // not yet posted today

    if (!canCreate) {
      // Already posted once today and it got deleted — wait until tomorrow or next restart
      return;
    }

    const embed = await buildStatusEmbed(client);
    const components = buildStatusComponents(client.user!.id);

    const sent = await textChannel.send({ embeds: [embed], components });
    await client.db.set(DB_KEY_MESSAGE, sent.id);
    await client.db.set(DB_KEY_LAST_POST, todayKey());
    post("Public status message created.", "S");
  } catch (err) {
    error(err, "ensureStatusMessage");
  }
}

/**
 * Starts the status system.
 * - Creates the message on startup if missing.
 * - Does NOT run periodic recreate / refresh intervals (no spam).
 * - Refresh is handled exclusively by the "status:refresh" button.
 * - If the message is deleted mid-day it stays gone until the next day
 *   or the next bot restart.
 */
export function startStatusWatcher(client: BotClient): void {
  if (!config.discord.support.statsChannel) return;

  // On every bot start: create the message if it does not exist
  ensureStatusMessage(client, { forceCreate: true }).catch(() => null);

  post("Public status watcher started (create-on-start / once-per-day recreate).", "S");
}
