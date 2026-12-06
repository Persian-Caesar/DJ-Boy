/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * If you encounter any issues or need assistance with this code,
 * please make sure to credit "Persian Caesar" in your documentation or communications.
 */

import {
  ChannelType,
  Collection,
  EmbedBuilder,
  Message,
  PermissionsBitField,
  TextChannel
} from "discord.js";
import { BotClient } from "../../types";
import { config } from "../../config";
import { error } from "../../functions/error";

/**
 * Handles prefix-based message commands.
 */
export default async function messageCreate(client: BotClient, message: Message): Promise<void> {
  try {
    if (message.channel.type === ChannelType.DM) return;
    if (!message || message.webhookId || message.author.bot) return;

    const prefix = config.discord.prefix;
    const escapeRegex = (str: string) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const prefixRegex = new RegExp(`^(<@!?${client.user!.id}>|${escapeRegex(prefix)})\\s*`);

    if (!prefixRegex.test(message.content)) return;

    const match = message.content.match(prefixRegex);
    if (!match || message.content.indexOf(match[0]) !== 0) return;

    const args = message.content.slice(match[0].length).trim().split(/ +/g);
    const commandName = args.shift()?.toLowerCase();
    if (!commandName) return;

    const command =
      client.commands.get(commandName) ||
      client.commands.find((cmd) => cmd.aliases?.includes(commandName));

    if (!command || !command.onlyMessage) return;

    // Permissions
    if (message.guild) {
      if (command.botPermissions?.length) {
        const missing = command.botPermissions.filter(
          (perm) => !message.guild!.members.me!.permissions.has(perm)
        );
        if (missing.length) {
          await message.reply({
            embeds: [
              new EmbedBuilder()
                .setColor(config.colors.warning)
                .setDescription(
                  `I am missing the following permissions:\n${missing.map((p) => `\`${p}\``).join(", ")}`
                )
            ]
          });
          return;
        }
      }

      if (command.userPermissions?.length) {
        const missing = command.userPermissions.filter(
          (perm) => !message.member!.permissions.has(perm)
        );
        if (missing.length) {
          await message.reply({
            embeds: [
              new EmbedBuilder()
                .setColor(config.colors.error)
                .setDescription(
                  `You are missing the following permissions:\n${missing.map((p) => `\`${p}\``).join(", ")}`
                )
            ]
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

    if (timestamps.has(message.author.id)) {
      const expiration = timestamps.get(message.author.id)! + cooldownAmount;
      if (now < expiration) {
        const expiredTimestamp = Math.round(expiration / 1000);
        await message.reply(`You are on cooldown. Try again <t:${expiredTimestamp}:R>.`);
        return;
      }
    }

    timestamps.set(message.author.id, now);
    setTimeout(() => timestamps.delete(message.author.id), cooldownAmount);

    // Execute
    await (message.channel as TextChannel).sendTyping();
    await command.run(client, message, args);
    await client.db.add("totalCommandsUsed", 1);
  } catch (err) {
    error(err);
  }
}
