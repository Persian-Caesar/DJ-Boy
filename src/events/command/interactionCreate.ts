/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * If you encounter any issues or need assistance with this code,
 * please make sure to credit "Persian Caesar" in your documentation or communications.
 */

import {
  ChatInputCommandInteraction,
  Collection,
  EmbedBuilder,
  MessageFlags,
  PermissionsBitField
} from "discord.js";
import { BotClient } from "../../types";
import { error } from "../../functions/error";
import { config } from "../../config";

/**
 * Handles slash command interactions.
 */
export default async function interactionCreate(
  client: BotClient,
  interaction: ChatInputCommandInteraction
): Promise<void> {
  try {
    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    // Build args from options
    const args: string[] = [];
    for (const option of interaction.options.data) {
      if (option.type === 1) {
        // Subcommand
        if (option.name) args.push(option.name);
        option.options?.forEach((x) => {
          if (x.value !== undefined) args.push(String(x.value));
        });
      } else if (option.value !== undefined) {
        args.push(String(option.value));
      }
    }

    // Permission checks
    if (interaction.guild) {
      if (command.botPermissions?.length) {
        const missing = command.botPermissions.filter(
          (perm) => !interaction.guild!.members.me!.permissions.has(perm)
        );
        if (missing.length) {
          await interaction.reply({
            embeds: [
              new EmbedBuilder()
                .setColor(config.colors.warning)
                .setDescription(
                  `I am missing the following permissions to run this command:\n${missing.map((p) => `\`${p}\``).join(", ")}`
                )
            ],
            flags: MessageFlags.Ephemeral
          });
          return;
        }
      }

      if (command.userPermissions?.length) {
        const missing = command.userPermissions.filter(
          (perm) => !interaction.memberPermissions?.has(perm)
        );
        if (missing.length) {
          await interaction.reply({
            embeds: [
              new EmbedBuilder()
                .setColor(config.colors.error)
                .setDescription(
                  `You are missing the following permissions:\n${missing.map((p) => `\`${p}\``).join(", ")}`
                )
            ],
            flags: MessageFlags.Ephemeral
          });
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
        await interaction.reply({
          content: `You are on cooldown. Try again <t:${expiredTimestamp}:R>.`,
          flags: MessageFlags.Ephemeral
        });
        return;
      }
    }

    timestamps.set(interaction.user.id, now);
    setTimeout(() => timestamps.delete(interaction.user.id), cooldownAmount);

    // Defer & run
    const ephemeral = interaction.options.getString("ephemeral") === "true";
    await interaction.deferReply({
      flags: ephemeral ? MessageFlags.Ephemeral : undefined
    });

    await command.run(client, interaction, args);
    await client.db.add("totalCommandsUsed", 1);
  } catch (err) {
    error(err);
  }
}
