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
  EmbedBuilder,
  StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder,
  ColorResolvable
} from "discord.js";
import { MusicPlayer } from "@persian-caesar/discord-player";
import { config } from "../config";
import { createProgressBar, formatDuration } from "./utils";

/**
 * Creates the default waiting music panel embed.
 */
export function createPanelEmbed(clientName: string, clientAvatar: string, color: ColorResolvable): EmbedBuilder {
  return new EmbedBuilder()
    .setTitle("🎵 Music Controller")
    .setDescription(
      "```\n" +
      "Waiting for a song...\n" +
      "```\n" +
      "> Send a **song name** or **URL** in this channel to start playing.\n" +
      "> Supported: YouTube, Spotify, SoundCloud, and more."
    )
    .setImage("https://media.discordapp.net/attachments/1180530594606760028/1266346269358424074/mic-1132528_1920-min-1024x678.webp")
    .setColor(color || config.colors.theme)
    .setFooter({
      text: `${clientName} • Music Panel`,
      iconURL: clientAvatar
    })
    .setTimestamp();
}

/**
 * Builds a rich now-playing embed with progress information.
 */
export function createNowPlayingEmbed(
  player: MusicPlayer,
  track: any,
  guildColor?: ColorResolvable
): EmbedBuilder {
  const volume = player.getVolume?.() ?? 100;
  const isPaused = player.isPaused?.() ?? false;
  const loopMode = player.isLoopQueue?.()
    ? "🔁 Queue"
    : player.isLoopTrack?.()
      ? "🔂 Track"
      : "➡️ Off";
  const shuffle = player.isShuffiled?.() ? "On" : "Off";

  const embed = new EmbedBuilder()
    .setAuthor({
      name: isPaused ? "⏸️ Paused" : "🎶 Now Playing",
      iconURL: "https://cdn.discordapp.com/emojis/741612713258556010.gif?size=96"
    })
    .setTitle(track.title || "Unknown Title")
    .setURL(track.url || null)
    .setColor(guildColor || config.colors.theme)
    .addFields(
      {
        name: "👤 Artist",
        value: track.author || "Unknown",
        inline: true
      },
      {
        name: "⏱️ Duration",
        value: track.duration || "Live",
        inline: true
      },
      {
        name: "🔊 Volume",
        value: `${volume}%`,
        inline: true
      },
      {
        name: "🔁 Loop",
        value: loopMode,
        inline: true
      },
      {
        name: "🔀 Shuffle",
        value: shuffle,
        inline: true
      },
      {
        name: "📋 Queue",
        value: `${(player as any).queue?.length ?? 0} track(s)`,
        inline: true
      }
    )
    .setFooter({ text: "Use the buttons below to control playback" })
    .setTimestamp();

  if (track.thumbnail) {
    embed.setThumbnail(track.thumbnail);
  }

  return embed;
}

/**
 * Creates the control buttons for the music panel.
 */
export function createControlButtons(disabled = false): ActionRowBuilder<ButtonBuilder>[] {
  const row1 = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId("music:previous")
      .setEmoji("⏮️")
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(disabled),
    new ButtonBuilder()
      .setCustomId("music:pause")
      .setEmoji("⏯️")
      .setStyle(ButtonStyle.Primary)
      .setDisabled(disabled),
    new ButtonBuilder()
      .setCustomId("music:skip")
      .setEmoji("⏭️")
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(disabled),
    new ButtonBuilder()
      .setCustomId("music:stop")
      .setEmoji("⏹️")
      .setStyle(ButtonStyle.Danger)
      .setDisabled(disabled),
    new ButtonBuilder()
      .setCustomId("music:disconnect")
      .setEmoji("❌")
      .setStyle(ButtonStyle.Danger)
      .setDisabled(disabled)
  );

  const row2 = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId("music:volume_down")
      .setEmoji("🔉")
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(disabled),
    new ButtonBuilder()
      .setCustomId("music:volume_up")
      .setEmoji("🔊")
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(disabled),
    new ButtonBuilder()
      .setCustomId("music:loop")
      .setEmoji("🔁")
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(disabled),
    new ButtonBuilder()
      .setCustomId("music:shuffle")
      .setEmoji("🔀")
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(disabled),
    new ButtonBuilder()
      .setCustomId("music:queue")
      .setEmoji("📋")
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(disabled)
  );

  return [row1, row2];
}

/**
 * Creates a queue select menu.
 */
export function createQueueMenu(queue: any[] = []): ActionRowBuilder<StringSelectMenuBuilder> {
  const menu = new StringSelectMenuBuilder()
    .setCustomId("music:queue_select")
    .setPlaceholder(queue.length > 0 ? `${queue.length} track(s) in queue` : "Queue is empty")
    .setDisabled(queue.length === 0);

  if (queue.length > 0) {
    const options = queue.slice(0, 25).map((track, index) =>
      new StringSelectMenuOptionBuilder()
        .setLabel(`${index + 1}. ${(track.title || "Unknown").slice(0, 90)}`)
        .setDescription((track.author || "Unknown").slice(0, 50))
        .setValue(String(index))
    );
    menu.addOptions(options);
  } else {
    menu.addOptions(
      new StringSelectMenuOptionBuilder()
        .setLabel("No tracks")
        .setValue("none")
    );
  }

  return new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(menu);
}

/**
 * Full set of components for the idle panel.
 */
export function createIdleComponents(): ActionRowBuilder<any>[] {
  const buttons = createControlButtons(true);
  const menu = createQueueMenu([]);
  return [menu, ...buttons];
}
