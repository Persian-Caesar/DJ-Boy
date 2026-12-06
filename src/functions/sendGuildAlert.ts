/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * If you encounter any issues or need assistance with this code,
 * please make sure to credit "Persian Caesar" in your documentation or communications.
 */

import { EmbedBuilder, Guild } from "discord.js";
import { BotClient } from "../types";
import { config } from "../config";
import { error } from "./error";
import { logStatus } from "./logger";

interface SendGuildAlertOptions {
  client: BotClient;
  guild: Guild;
  isWebhook?: boolean;
  description?: string;
}

/**
 * Sends a rich guild join/leave notification to the **status** webhook channel.
 */
export async function sendGuildAlert(options: SendGuildAlertOptions): Promise<void> {
  const { client, guild, isWebhook = false, description } = options;

  try {
    if (!isWebhook) return;

    let ownerTag = "Unknown";
    let ownerId = guild.ownerId;

    try {
      const owner = await guild.fetchOwner();
      ownerTag = owner.user.tag;
      ownerId = owner.id;
    } catch {
      // ignore
    }

    const isLeave =
      description?.toLowerCase().includes("removed") ||
      description?.toLowerCase().includes("left");

    const embed = new EmbedBuilder()
      .setDescription(
        description || `Server count: \`${client.guilds.cache.size.toLocaleString()}\``
      )
      .addFields(
        {
          name: "👑 Owner",
          value: `\`${ownerTag}\` (\`${ownerId}\`)`,
          inline: false
        },
        {
          name: "🏠 Server",
          value: `**${guild.name}**\n\`${guild.id}\` • \`${guild.memberCount.toLocaleString()}\` members`,
          inline: false
        },
        {
          name: "📅 Created",
          value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:D> (<t:${Math.floor(guild.createdTimestamp / 1000)}:R>)`,
          inline: false
        }
      )
      .setColor(isLeave ? config.colors.error : config.colors.success)
      .setThumbnail(guild.iconURL({ size: 256 }))
      .setFooter({
        text: client.user!.tag,
        iconURL: client.user!.displayAvatarURL()
      })
      .setTimestamp();

    await logStatus(embed);
  } catch (err) {
    error(err, "sendGuildAlert");
  }
}
