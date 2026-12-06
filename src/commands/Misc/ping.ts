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
  ChatInputCommandInteraction,
  EmbedBuilder,
  Message
} from "discord.js";
import { BotClient, Command } from "../../types";
import { response, editResponse } from "../../functions/response";
import { config } from "../../config";

const command: Command = {
  name: "ping",
  description: "Check the bot's latency and API response time.",
  category: "misc",
  aliases: ["latency", "pong"],
  cooldown: 5,
  onlySlash: true,
  onlyMessage: true,
  options: [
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

  async run(client: BotClient, interaction: ChatInputCommandInteraction | Message) {
    const sent = await response(interaction, {
      embeds: [
        new EmbedBuilder()
          .setColor(config.colors.info)
          .setDescription("🏓 Pinging...")
      ]
    });

    const wsPing = Math.round(client.ws.ping);
    const roundtrip =
      sent && "createdTimestamp" in interaction
        ? sent.createdTimestamp - interaction.createdTimestamp
        : sent
          ? Date.now() - (interaction as Message).createdTimestamp
          : 0;

    const embed = new EmbedBuilder()
      .setColor(config.colors.success)
      .setTitle("🏓 Pong!")
      .addFields(
        {
          name: "📡 WebSocket",
          value: `\`${wsPing} ms\``,
          inline: true
        },
        {
          name: "⏱️ Round-trip",
          value: `\`${roundtrip} ms\``,
          inline: true
        },
        {
          name: "🗄️ Database",
          value: `\`${config.source.database.type.toUpperCase()}\``,
          inline: true
        }
      )
      .setFooter({
        text: client.user!.username,
        iconURL: client.user!.displayAvatarURL()
      })
      .setTimestamp();

    await editResponse({
      interaction,
      message: sent,
      data: { embeds: [embed] }
    });
  }
};

export default command;
