/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * If you encounter any issues or need assistance with this code,
 * please make sure to credit "Persian Caesar" in your documentation or communications.
 */

import { ChannelType, Message, TextChannel } from "discord.js";
import { MusicPlayer } from "@persian-caesar/discord-player";
import { BotClient } from "../../types";
import { error } from "../../functions/error";
import {
  createNowPlayingEmbed,
  createControlButtons,
  createQueueMenu,
  createPanelEmbed
} from "../../functions/playerUI";

/**
 * Handles messages sent in the configured music panel channel.
 * Plays the requested track and updates the panel.
 */
export default async function musicMessageCreate(client: BotClient, message: Message): Promise<void> {
  try {
    if (message.channel.type === ChannelType.DM) return;
    if (!message || message.webhookId || message.author.bot) return;
    if (!message.guild) return;

    const panel = await client.db.get<{ channelId: string; messageId: string }>(
      `musicPanel.${message.guild.id}`
    );

    if (!panel || message.channel.id !== panel.channelId) return;

    const query = message.content.trim();
    if (!query) return;

    // Delete the user's message for a cleaner look
    await message.delete().catch(() => null);

    const voiceChannel = message.member?.voice?.channel;
    if (!voiceChannel) {
      const reply = await (message.channel as TextChannel).send({
        content: `${message.author} You need to join a voice channel first.`
      });
      setTimeout(() => reply.delete().catch(() => null), 5000);
      return;
    }

    let player = client.players.get(message.guild.id);

    if (player && player.channel?.id !== voiceChannel.id) {
      const reply = await (message.channel as TextChannel).send({
        content: `${message.author} I'm already playing in <#${player.channel?.id}>.`
      });
      setTimeout(() => reply.delete().catch(() => null), 5000);
      return;
    }

    // Permission checks
    if (!voiceChannel.viewable || !voiceChannel.joinable) {
      const reply = await (message.channel as TextChannel).send({
        content: `${message.author} I need **View Channel** and **Connect** permissions.`
      });
      setTimeout(() => reply.delete().catch(() => null), 5000);
      return;
    }

    if (voiceChannel.full) {
      const reply = await (message.channel as TextChannel).send({
        content: `${message.author} The voice channel is full.`
      });
      setTimeout(() => reply.delete().catch(() => null), 5000);
      return;
    }

    // Create player if needed
    if (!player) {
      player = new MusicPlayer(voiceChannel, message.channel, client.manager, {
        initialVolume: 100
      });
      client.players.set(message.guild.id, player);

      // Event listeners
      player.on("start", async ({ metadata, queue }: any) => {
        try {
          const embed = createNowPlayingEmbed(player!, metadata, message.guild!.members.me!.displayHexColor);
          const components = [
            createQueueMenu(queue || []),
            ...createControlButtons(false)
          ];

          const panelMsg = await message.channel.messages.fetch(panel.messageId).catch(() => null);
          if (panelMsg) {
            await panelMsg.edit({ embeds: [embed], components });
          }
        } catch (e) {
          error(e);
        }
      });

      player.on("finish", async () => {
        try {
          const embed = createPanelEmbed(
            client.user!.username,
            client.user!.displayAvatarURL(),
            message.guild!.members.me!.displayHexColor
          );
          const components = [
            createQueueMenu([]),
            ...createControlButtons(true)
          ];

          const panelMsg = await message.channel.messages.fetch(panel.messageId).catch(() => null);
          if (panelMsg) {
            await panelMsg.edit({ embeds: [embed], components });
          }
          client.players.delete(message.guild!.id);
        } catch (e) {
          error(e);
        }
      });

      player.on("disconnect", async () => {
        client.players.delete(message.guild!.id);
      });

      player.on("error", async (err: any) => {
        const reply = await (message.channel as TextChannel).send({
          content: `⚠️ ${err.message || "An error occurred while playing."}`
        });
        setTimeout(() => reply.delete().catch(() => null), 6000);
      });
    }

    // Resolve short SoundCloud links
    let finalQuery = query;
    if (query.startsWith("https://on.soundcloud.com")) {
      try {
        const res = await fetch(query.split(" ")[0]);
        finalQuery = res.url;
      } catch {
        // keep original
      }
    }

    const searching = await (message.channel as TextChannel).send({ content: `🔍 Searching for \`${query.slice(0, 50)}\`...` });

    try {
      await player.play(finalQuery);
      await searching.delete().catch(() => null);
    } catch (playError: any) {
      await searching.edit({ content: `❌ Could not play: ${playError.message || "Unknown error"}` });
      setTimeout(() => searching.delete().catch(() => null), 6000);
    }
  } catch (err) {
    error(err);
  }
}
