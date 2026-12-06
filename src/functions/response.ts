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
import { isSilentDiscordError } from "./discordErrors";

type AnyInteraction = ChatInputCommandInteraction | Message;

export { isSilentDiscordError };

/**
 * Unified response helper for both slash commands and message commands.
 * Silently ignores expired / already-acknowledged interactions.
 */
export async function response(
  interaction: AnyInteraction,
  data: InteractionReplyOptions | MessageCreateOptions
): Promise<Message | null> {
  try {
    if ("user" in interaction && typeof (interaction as any).isChatInputCommand === "function") {
      const i = interaction as ChatInputCommandInteraction;
      if (i.deferred || i.replied) {
        return (await i.editReply(data as any)) as Message;
      }
      return (await i.reply({ ...(data as any), fetchReply: true })) as Message;
    }

    return await (interaction as Message).reply(data as MessageCreateOptions);
  } catch (e) {
    if (!isSilentDiscordError(e)) error(e);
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

    if ("user" in interaction && typeof (interaction as any).isChatInputCommand === "function") {
      const i = interaction as ChatInputCommandInteraction;
      if (i.deferred || i.replied) {
        return (await i.editReply(data as any)) as Message;
      }
    }

    if (message) {
      return await message.edit(data as MessageEditOptions);
    }

    return null;
  } catch (e) {
    if (!isSilentDiscordError(e)) error(e);
    return null;
  }
}

/**
 * Safely acknowledge an interaction (defer or reply) without throwing
 * on unknown / already-acknowledged cases.
 * Returns true if acknowledged successfully.
 */
export async function safeDefer(
  interaction: {
    deferUpdate?: () => Promise<any>;
    deferReply?: (o?: any) => Promise<any>;
    deferred: boolean;
    replied: boolean;
  },
  options?: { ephemeral?: boolean; update?: boolean }
): Promise<boolean> {
  try {
    if (interaction.deferred || interaction.replied) return true;

    if (options?.update && typeof interaction.deferUpdate === "function") {
      await interaction.deferUpdate();
    } else if (typeof interaction.deferReply === "function") {
      await interaction.deferReply({
        flags: options?.ephemeral ? 64 : undefined
      });
    }
    return true;
  } catch (e) {
    if (!isSilentDiscordError(e)) error(e);
    return false;
  }
}
