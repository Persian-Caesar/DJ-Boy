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
  Message,
  InteractionReplyOptions,
  MessageCreateOptions,
  MessageEditOptions
} from "discord.js";
import { error } from "./error";

type AnyInteraction = ChatInputCommandInteraction | Message;

/**
 * Unified response helper for both slash commands and message commands.
 */
export async function response(
  interaction: AnyInteraction,
  data: InteractionReplyOptions | MessageCreateOptions
): Promise<Message | null> {
  try {
    // Slash / interaction
    if ("user" in interaction && interaction.isChatInputCommand?.()) {
      if (interaction.deferred || interaction.replied) {
        return await interaction.editReply(data as any);
      }
      return (await interaction.reply({ ...(data as any), fetchReply: true })) as Message;
    }

    // Message command
    return await (interaction as Message).reply(data as MessageCreateOptions);
  } catch (e) {
    error(e);
    return null;
  }
}

/**
 * Edit a previously sent response.
 */
export async function editResponse(options: {
  interaction: AnyInteraction;
  message?: Message | null;
  data: MessageEditOptions | InteractionReplyOptions;
}): Promise<Message | null> {
  try {
    const { interaction, message, data } = options;

    if ("user" in interaction && interaction.isChatInputCommand?.()) {
      return await interaction.editReply(data as any);
    }

    if (message) {
      return await message.edit(data as MessageEditOptions);
    }

    return null;
  } catch (e) {
    error(e);
    return null;
  }
}
