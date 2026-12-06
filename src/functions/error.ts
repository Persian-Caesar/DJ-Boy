/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * If you encounter any issues or need assistance with this code,
 * please make sure to credit "Persian Caesar" in your documentation or communications.
 */

import { logError, post } from "./logger";
import { isSilentDiscordError } from "./discordErrors";

/**
 * Centralized error handler used across the entire codebase.
 * - Prints a colored message to the console
 * - Forwards the full stack to the dedicated **bugs** webhook
 * - Never throws (safe to call inside catch blocks)
 * - Silently ignores Discord "Unknown interaction" / already-acknowledged errors
 */
export function error(err: unknown, context?: string): void {
  if (isSilentDiscordError(err)) return;

  logError(err, context).catch((loggerErr) => {
    post("Error logger itself failed!", "E");
    console.error(loggerErr);
    console.error("Original error:", err);
  });
}
