/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * If you encounter any issues or need assistance with this code,
 * please make sure to credit "Persian Caesar" in your documentation or communications.
 */

import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder
} from "discord.js";
import os from "os";
import { BotClient } from "../types";
import { config } from "../config";

/**
 * Builds a rich public status embed with interesting live statistics.
 */
export async function buildStatusEmbed(client: BotClient): Promise<EmbedBuilder> {
  const totalServers = client.guilds.cache.size;
  const totalUsers = client.guilds.cache.reduce((acc, g) => acc + g.memberCount, 0);
  const totalChannels = client.channels.cache.size;
  const activePlayers = client.players.size;
  const usedCommands = (await client.db.get<number>("totalCommandsUsed")) || 0;

  const memUsed = Math.round((os.totalmem() - os.freemem()) / 1024 / 1024);
  const memTotal = Math.round(os.totalmem() / 1024 / 1024);
  const memPercent = ((memUsed / memTotal) * 100).toFixed(1);
  const cpuModel = os.cpus()[0]?.model?.split("@")[0]?.trim() || "Unknown";
  const loadAvg = os.loadavg()[0]?.toFixed(2) ?? "0.00";
  const uptimeTs = Math.floor((client.readyTimestamp || Date.now()) / 1000);
  const ping = Math.round(client.ws.ping);

  const slashCount = client.commands.filter((c) => c.onlySlash !== false).size;
  const messageCount = client.commands.filter((c) => c.onlyMessage).size;

  const pkg = require("../../package.json");

  return new EmbedBuilder()
    .setAuthor({
      name: `${client.user!.username} • Live Status`,
      iconURL: client.user!.displayAvatarURL({ size: 128 })
    })
    .setColor(config.colors.theme)
    .setThumbnail(client.user!.displayAvatarURL({ size: 256 }))
    .setDescription(
      [
        `> High-performance music bot powered by **Lavalink** & **TypeScript**.`,
        `> Database: \`${config.source.database.type.toUpperCase()}\` • Prefix: \`${config.discord.prefix}\``
      ].join("\n")
    )
    .addFields(
      {
        name: "📊 Statistics",
        value: [
          `🏠 **Servers:** \`${totalServers.toLocaleString()}\``,
          `👥 **Users:** \`${totalUsers.toLocaleString()}\``,
          `📺 **Channels:** \`${totalChannels.toLocaleString()}\``,
          `🎵 **Active Players:** \`${activePlayers}\``,
          `⚡ **Commands Used:** \`${usedCommands.toLocaleString()}\``
        ].join("\n"),
        inline: true
      },
      {
        name: "⚙️ System",
        value: [
          `📡 **Ping:** \`${ping} ms\``,
          `💾 **Memory:** \`${memUsed}/${memTotal} MB\` (\`${memPercent}%\`)`,
          `🖥️ **CPU Load:** \`${loadAvg}\``,
          `⏳ **Uptime:** <t:${uptimeTs}:R>`,
          `🟢 **Started:** <t:${uptimeTs}:F>`
        ].join("\n"),
        inline: true
      },
      {
        name: "🛠️ Technical",
        value: [
          `📦 **Version:** \`v${pkg.version}\``,
          `📚 **Discord.js:** \`v${require("discord.js").version}\``,
          `🟢 **Node.js:** \`${process.version}\``,
          `💻 **Platform:** \`${process.platform} ${process.arch}\``,
          `⌨️ **Commands:** \`/${slashCount}\` slash • \`${messageCount}\` message`
        ].join("\n"),
        inline: false
      },
      {
        name: "🖥️ Host",
        value: `\`\`\`${cpuModel}\`\`\``,
        inline: false
      }
    )
    .setFooter({
      text: "Click Refresh to update • Auto-restored if deleted",
      iconURL: client.user!.displayAvatarURL()
    })
    .setTimestamp();
}

/**
 * Creates the action row with the Refresh button (and optional invite link).
 */
export function buildStatusComponents(clientId: string): ActionRowBuilder<ButtonBuilder>[] {
  const refresh = new ButtonBuilder()
    .setCustomId("status:refresh")
    .setLabel("Refresh")
    .setEmoji("🔄")
    .setStyle(ButtonStyle.Primary);

  const invite = new ButtonBuilder()
    .setLabel("Invite Me")
    .setEmoji("💌")
    .setStyle(ButtonStyle.Link)
    .setURL(
      config.discord.invites.recommended.replace("{clientId}", clientId)
    );

  const support = new ButtonBuilder()
    .setLabel("Support")
    .setEmoji("💬")
    .setStyle(ButtonStyle.Link)
    .setURL(config.discord.support.invite);

  return [
    new ActionRowBuilder<ButtonBuilder>().addComponents(refresh, invite, support)
  ];
}
