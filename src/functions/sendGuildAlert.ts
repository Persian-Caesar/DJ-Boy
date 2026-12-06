/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * If you encounter any issues or need assistance with this code,
 * please make sure to credit "Persian Caesar" in your documentation or communications.
 */

import { EmbedBuilder, Guild, WebhookClient } from "discord.js";
import { BotClient } from "../types";
import { config } from "../config";
import { error } from "./error";

interface SendGuildAlertOptions {
  client: BotClient;
  guild: Guild;
  isWebhook?: boolean;
  description?: string;
}

/**
 * Sends a rich guild join/leave notification.
 */
export async function sendGuildAlert(options: SendGuildAlertOptions): Promise<void> {
  const { client, guild, isWebhook = false, description } = options;

  try {
    if (!isWebhook || !config.discord.support.webhook.url) return;

    const webhook = new WebhookClient({ url: config.discord.support.webhook.url });

    let ownerTag = "Unknown";
    let ownerId = guild.ownerId;
    try {
      const owner = await guild.fetchOwner();
      ownerTag = owner.user.tag;
      ownerId = owner.id;
    } catch {
      // ignore
    }

    const embed = new EmbedBuilder()
      .setDescription(description || `Server count: \`${client.guilds.cache.size}\``)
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
      .setColor(
        description?.toLowerCase().includes("removed") || description?.toLowerCase().includes("left")
          ? config.colors.error
          : config.colors.success
      )
      .setThumbnail(guild.iconURL({ size: 256 }))
      .setFooter({
        text: client.user!.tag,
        iconURL: client.user!.displayAvatarURL()
      })
      .setTimestamp();

    const payload: any = {
      embeds: [embed],
      username: config.discord.support.webhook.username,
      avatarURL: config.discord.support.webhook.avatar || undefined
    };

    if (config.discord.support.webhook.threads.status) {
      payload.threadId = config.discord.support.webhook.threads.status;
    }

    await webhook.send(payload);
  } catch (err) {
    error(err);
  }
}
