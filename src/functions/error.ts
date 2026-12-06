/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * If you encounter any issues or need assistance with this code,
 * please make sure to credit "Persian Caesar" in your documentation or communications.
 */

import { EmbedBuilder, WebhookClient, AttachmentBuilder } from "discord.js";
import { config } from "../config";
import { post } from "./logger";

/**
 * Centralized error handler.
 * Logs to console and optionally sends to Discord webhook.
 */
export function error(err: unknown): void {
  const errorObj = err instanceof Error ? err : new Error(String(err));

  try {
    if (config.source.logger && config.discord.support.webhook.url) {
      const webhook = new WebhookClient({ url: config.discord.support.webhook.url });

      const embed = new EmbedBuilder()
        .setTitle("⚠️ An error occurred")
        .setColor(config.colors.error)
        .setDescription(`\`\`\`js\n${(errorObj.stack || errorObj.message).slice(0, 4000)}\`\`\``)
        .addFields(
          { name: "Name", value: errorObj.name || "Error", inline: true },
          {
            name: "Timestamp",
            value: `<t:${Math.floor(Date.now() / 1000)}:F>`,
            inline: true
          }
        )
        .setFooter({ text: "DJ-Boy Error Logger" })
        .setTimestamp();

      const payload: any = {
        embeds: [embed],
        username: config.discord.support.webhook.username,
        avatarURL: config.discord.support.webhook.avatar || undefined
      };

      if (config.discord.support.webhook.threads.bugs) {
        payload.threadId = config.discord.support.webhook.threads.bugs;
      }

      // If stack is too long, send as file
      if ((errorObj.stack || "").length > 4000) {
        payload.embeds = undefined;
        payload.content = `**Error:** \`${errorObj.name}\`\n**Time:** <t:${Math.floor(Date.now() / 1000)}:F>`;
        payload.files = [
          new AttachmentBuilder(Buffer.from(errorObj.stack || errorObj.message), {
            name: "error.txt"
          })
        ];
      }

      webhook.send(payload).catch(() => {
        console.error("[Error Logger] Failed to send webhook");
        console.error(errorObj);
      });
    } else {
      console.error(errorObj);
    }
  } catch (loggerError) {
    post("Error logger itself failed!", "E");
    console.error(loggerError);
    console.error("Original error:", errorObj);
  }
}
