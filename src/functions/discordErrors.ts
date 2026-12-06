/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * If you encounter any issues or need assistance with this code,
 * please make sure to credit "Persian Caesar" in your documentation or communications.
 */

import { DiscordAPIError } from "discord.js";

/** Discord error codes that are safe to ignore (already handled / expired) */
const SILENT_CODES = new Set([
  10062, // Unknown interaction
  40060, // Interaction has already been acknowledged
  10008  // Unknown Message
]);

/**
 * Returns true for Discord API errors that should not be logged
 * (expired interactions, double-acks, deleted messages).
 */
export function isSilentDiscordError(err: unknown): boolean {
  if (err instanceof DiscordAPIError && SILENT_CODES.has(err.code as number)) return true;
  if (err && typeof err === "object" && "code" in err) {
    return SILENT_CODES.has((err as any).code);
  }
  const msg = String((err as any)?.message || err || "");
  return (
    msg.includes("Unknown interaction") ||
    msg.includes("already been acknowledged") ||
    msg.includes("Unknown Message")
  );
}
