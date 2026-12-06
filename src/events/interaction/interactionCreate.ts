/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * If you encounter any issues or need assistance with this code,
 * please make sure to credit "Persian Caesar" in your documentation or communications.
 */

import {
  Interaction,
  Collection,
  EmbedBuilder,
  MessageFlags,
  ButtonInteraction,
  ChatInputCommandInteraction
} from "discord.js";
import { BotClient } from "../../types";
import { error } from "../../functions/error";
import { config } from "../../config";
import { isSilentDiscordError, safeDefer } from "../../functions/response";
import {
  createNowPlayingEmbed,
  createControlButtons,
  createQueueMenu,
  createPanelEmbed
} from "../../functions/playerUI";
import { buildStatusEmbed, buildStatusComponents } from "../../functions/statusEmbed";

/**
 * Single entry-point for ALL Discord interactions.
 * Routes chat-input commands and buttons safely, suppressing
 * "Unknown interaction" / "already acknowledged" noise.
 */
export default async function interactionCreate(
  client: BotClient,
  interaction: Interaction
): Promise<void> {
  try {
    if (interaction.isChatInputCommand()) {
      await handleSlashCommand(client, interaction);
      return;
    }

    if (interaction.isButton()) {
      await handleButton(client, interaction);
      return;
    }

    // Select menus used by help collector are handled by that collector.
    // Other select menus can be added here later.
  } catch (err) {
    if (!isSilentDiscordError(err)) error(err, "interactionCreate");
  }
}

/* -------------------------------------------------------------------------- */
/*                              Slash Commands                                */
/* -------------------------------------------------------------------------- */

async function handleSlashCommand(
  client: BotClient,
  interaction: ChatInputCommandInteraction
): Promise<void> {
  const command = client.commands.get(interaction.commandName);
  if (!command) return;

  // Build args from options
  const args: string[] = [];
  for (const option of interaction.options.data) {
    if (option.type === 1) {
      if (option.name) args.push(option.name);
      option.options?.forEach((x) => {
        if (x.value !== undefined) args.push(String(x.value));
      });
    } else if (option.value !== undefined) {
      args.push(String(option.value));
    }
  }

  // Permission checks (reply before defer so we can use ephemeral cleanly)
  if (interaction.guild) {
    if (command.botPermissions?.length) {
      const missing = command.botPermissions.filter(
        (perm) => !interaction.guild!.members.me!.permissions.has(perm)
      );
      if (missing.length) {
        await interaction
          .reply({
            embeds: [
              new EmbedBuilder()
                .setColor(config.colors.warning)
                .setDescription(
                  `I am missing the following permissions to run this command:\n${missing.map((p) => `\`${p}\``).join(", ")}`
                )
            ],
            flags: MessageFlags.Ephemeral
          })
          .catch(() => null);
        return;
      }
    }

    if (command.userPermissions?.length) {
      const missing = command.userPermissions.filter(
        (perm) => !interaction.memberPermissions?.has(perm)
      );
      if (missing.length) {
        await interaction
          .reply({
            embeds: [
              new EmbedBuilder()
                .setColor(config.colors.error)
                .setDescription(
                  `You are missing the following permissions:\n${missing.map((p) => `\`${p}\``).join(", ")}`
                )
            ],
            flags: MessageFlags.Ephemeral
          })
          .catch(() => null);
        return;
      }
    }
  }

  // Cooldown
  if (!client.cooldowns.has(command.name)) {
    client.cooldowns.set(command.name, new Collection());
  }

  const now = Date.now();
  const timestamps = client.cooldowns.get(command.name)!;
  const cooldownAmount = (command.cooldown ?? 3) * 1000;

  if (timestamps.has(interaction.user.id)) {
    const expiration = timestamps.get(interaction.user.id)! + cooldownAmount;
    if (now < expiration) {
      const expiredTimestamp = Math.round(expiration / 1000);
      await interaction
        .reply({
          content: `You are on cooldown. Try again <t:${expiredTimestamp}:R>.`,
          flags: MessageFlags.Ephemeral
        })
        .catch(() => null);
      return;
    }
  }

  timestamps.set(interaction.user.id, now);
  setTimeout(() => timestamps.delete(interaction.user.id), cooldownAmount);

  // Defer as early as possible to avoid 3-second timeout → Unknown Interaction
  const ephemeral = interaction.options.getString("ephemeral") === "true";
  const deferred = await safeDefer(interaction, { ephemeral });
  if (!deferred) return;

  try {
    await command.run(client, interaction, args);
    await client.db.add("totalCommandsUsed", 1).catch(() => null);
  } catch (err) {
    if (!isSilentDiscordError(err)) error(err, `command:${command.name}`);
    // Try to show a friendly error if the interaction is still open
    try {
      if (interaction.deferred || interaction.replied) {
        await interaction.editReply({
          content: "An unexpected error occurred while running this command."
        });
      }
    } catch {
      /* ignore */
    }
  }
}

/* -------------------------------------------------------------------------- */
/*                                  Buttons                                   */
/* -------------------------------------------------------------------------- */

async function handleButton(
  client: BotClient,
  interaction: ButtonInteraction
): Promise<void> {
  /* -------------------- Public Status Refresh -------------------- */
  if (interaction.customId === "status:refresh") {
    const ok = await safeDefer(interaction, { update: true });
    if (!ok) return;

    try {
      const embed = await buildStatusEmbed(client);
      const components = buildStatusComponents(client.user!.id);
      await interaction.message.edit({ embeds: [embed], components }).catch(() => null);
    } catch (err) {
      if (!isSilentDiscordError(err)) error(err, "status:refresh");
    }
    return;
  }

  /* -------------------- Music Controls -------------------- */
  if (!interaction.customId.startsWith("music:")) return;

  const action = interaction.customId.split(":")[1];
  const player = client.players.get(interaction.guildId!);

  if (!player) {
    await interaction
      .reply({
        content: "There is no active player in this server.",
        flags: MessageFlags.Ephemeral
      })
      .catch(() => null);
    return;
  }

  // Only allow users in the same voice channel
  const memberVoice = interaction.guild!.members.cache.get(interaction.user.id)?.voice
    .channelId;
  if (!memberVoice || memberVoice !== player.channel?.id) {
    await interaction
      .reply({
        content: "You must be in the same voice channel as the bot.",
        flags: MessageFlags.Ephemeral
      })
      .catch(() => null);
    return;
  }

  const ok = await safeDefer(interaction, { update: true });
  if (!ok) return;

  try {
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
      const components = [createQueueMenu([]), ...createControlButtons(true)];
      await interaction.message.edit({ embeds: [embed], components }).catch(() => null);
    }
  } catch (err) {
    if (!isSilentDiscordError(err)) error(err, "buttonInteraction");
  }
}
