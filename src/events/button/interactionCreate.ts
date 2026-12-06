/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * If you encounter any issues or need assistance with this code,
 * please make sure to credit "Persian Caesar" in your documentation or communications.
 */

import { ButtonInteraction, MessageFlags } from "discord.js";
import { BotClient } from "../../types";
import { error } from "../../functions/error";
import {
  createNowPlayingEmbed,
  createControlButtons,
  createQueueMenu,
  createPanelEmbed
} from "../../functions/playerUI";
import { buildStatusEmbed, buildStatusComponents } from "../../functions/statusEmbed";

/**
 * Handles all button interactions (music controls + status refresh).
 */
export default async function buttonInteraction(
  client: BotClient,
  interaction: ButtonInteraction
): Promise<void> {
  try {
    if (!interaction.isButton()) return;

    /* -------------------- Public Status Refresh -------------------- */
    if (interaction.customId === "status:refresh") {
      await interaction.deferUpdate();

      const embed = await buildStatusEmbed(client);
      const components = buildStatusComponents(client.user!.id);

      await interaction.message.edit({ embeds: [embed], components }).catch(() => null);
      return;
    }

    /* -------------------- Music Controls -------------------- */
    if (!interaction.customId.startsWith("music:")) return;

    const action = interaction.customId.split(":")[1];
    const player = client.players.get(interaction.guildId!);

    if (!player) {
      await interaction.reply({
        content: "There is no active player in this server.",
        flags: MessageFlags.Ephemeral
      });
      return;
    }

    // Only allow users in the same voice channel
    const memberVoice = interaction.guild!.members.cache.get(interaction.user.id)?.voice.channelId;
    if (!memberVoice || memberVoice !== player.channel?.id) {
      await interaction.reply({
        content: "You must be in the same voice channel as the bot.",
        flags: MessageFlags.Ephemeral
      });
      return;
    }

    await interaction.deferUpdate();

    switch (action) {
      case "previous":
        await player.previous?.();
        break;
      case "skip":
        await player.skip?.();
        break;
      case "pause":
        if (player.isPaused?.()) {
          await player.resume?.();
        } else {
          await player.pause?.();
        }
        break;
      case "stop":
        await player.stop?.(true);
        client.players.delete(interaction.guildId!);
        break;
      case "disconnect":
        await player.stop?.(false);
        client.players.delete(interaction.guildId!);
        break;
      case "volume_down": {
        const vol = Math.max(0, (player.getVolume?.() ?? 100) - 10);
        await player.setVolume?.(vol);
        break;
      }
      case "volume_up": {
        const vol = Math.min(150, (player.getVolume?.() ?? 100) + 10);
        await player.setVolume?.(vol);
        break;
      }
      case "loop":
        if (player.isLoopTrack?.()) {
          await player.toggleLoopTrack?.();
          await player.toggleLoopQueue?.();
        } else if (player.isLoopQueue?.()) {
          await player.toggleLoopQueue?.();
        } else {
          await player.toggleLoopTrack?.();
        }
        break;
      case "shuffle":
        if (player.isShuffiled?.()) {
          await player.undoShuffle?.();
        } else {
          await player.shuffle?.();
        }
        break;
      case "queue":
        break;
      default:
        break;
    }

    // Refresh panel if still playing
    if (client.players.has(interaction.guildId!) && player) {
      const current = (player as any).current || (player as any).queue?.[0];
      if (current) {
        const embed = createNowPlayingEmbed(
          player,
          current,
          interaction.guild!.members.me!.displayHexColor
        );
        const components = [
          createQueueMenu((player as any).queue || []),
          ...createControlButtons(false)
        ];
        await interaction.message.edit({ embeds: [embed], components }).catch(() => null);
      }
    } else {
      const embed = createPanelEmbed(
        client.user!.username,
        client.user!.displayAvatarURL(),
        interaction.guild!.members.me!.displayHexColor
      );
      const components = [
        createQueueMenu([]),
        ...createControlButtons(true)
      ];
      await interaction.message.edit({ embeds: [embed], components }).catch(() => null);
    }
  } catch (err) {
    error(err, "buttonInteraction");
  }
}
