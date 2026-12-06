/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * If you encounter any issues or need assistance with this code,
 * please make sure to credit "Persian Caesar" in your documentation or communications.
 */

import {
  ApplicationCommandOptionType,
  ApplicationCommandType,
  ChannelType,
  ChatInputCommandInteraction,
  Message,
  PermissionFlagsBits
} from "discord.js";
import { BotClient, Command } from "../../types";
import { response } from "../../functions/response";
import { createPanelEmbed, createIdleComponents } from "../../functions/playerUI";
import { error } from "../../functions/error";

const command: Command = {
  name: "setup",
  description: "Set up the music player panel in a text channel.",
  category: "admin",
  aliases: ["set", "st", "musicpanel"],
  usage: "[channel]",
  cooldown: 10,
  userPermissions: [PermissionFlagsBits.ManageChannels, PermissionFlagsBits.ManageGuild],
  botPermissions: [PermissionFlagsBits.ManageChannels, PermissionFlagsBits.SendMessages, PermissionFlagsBits.EmbedLinks],
  onlySlash: true,
  onlyMessage: true,
  options: [
    {
      name: "channel",
      description: "The text channel where the music panel will be created.",
      type: ApplicationCommandOptionType.Channel,
      channelTypes: [ChannelType.GuildText],
      required: false
    },
    {
      name: "ephemeral",
      description: "Whether the reply should be ephemeral.",
      type: ApplicationCommandOptionType.String,
      choices: [
        { name: "Yes", value: "true" },
        { name: "No", value: "false" }
      ],
      required: false
    }
  ],

  async run(client: BotClient, interaction: ChatInputCommandInteraction | Message, args: string[]) {
    try {
      let channel;

      if ("options" in interaction) {
        // Slash
        channel =
          interaction.options.getChannel("channel") ||
          (interaction.channel as any);
      } else {
        // Message
        channel =
          interaction.mentions.channels.first() ||
          interaction.guild?.channels.cache.get(args[0]) ||
          interaction.channel;
      }

      if (!channel || channel.type !== ChannelType.GuildText) {
        return response(interaction, {
          content: "Please provide a valid text channel."
        });
      }

      const embed = createPanelEmbed(
        client.user!.username,
        client.user!.displayAvatarURL(),
        interaction.guild!.members.me!.displayHexColor
      );

      const components = createIdleComponents();

      const message = await channel.send({
        embeds: [embed],
        components
      });

      await client.db.set(`musicPanel.${interaction.guild!.id}`, {
        channelId: channel.id,
        messageId: message.id
      });

      return response(interaction, {
        content: `✅ Music panel has been successfully set up in ${channel}.`
      });
    } catch (err) {
      error(err);
    }
  }
};

export default command;
