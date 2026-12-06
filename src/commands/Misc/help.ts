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
  ApplicationCommandOptionType,
  ApplicationCommandType,
  ButtonBuilder,
  ButtonStyle,
  ChatInputCommandInteraction,
  EmbedBuilder,
  Message,
  StringSelectMenuBuilder
} from "discord.js";
import { BotClient, Command } from "../../types";
import { response } from "../../functions/response";
import { firstUpperCase } from "../../functions/utils";
import { config } from "../../config";

const command: Command = {
  name: "help",
  description: "Display the list of available commands.",
  category: "misc",
  aliases: ["h", "commands"],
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
    const categories = new Set<string>();
    client.commands.forEach((cmd) => {
      if (!cmd.onlyOwner) categories.add(cmd.category);
    });

    const menuOptions = Array.from(categories).map((cat) => ({
      label: firstUpperCase(cat),
      value: cat,
      description: `View ${cat} commands`
    }));

    const author =
      "user" in interaction ? interaction.user : (interaction as Message).author;

    const homeEmbed = new EmbedBuilder()
      .setAuthor({
        name: `${client.user!.username} Help Center`,
        iconURL: client.user!.displayAvatarURL()
      })
      .setColor(config.colors.theme)
      .setThumbnail(client.user!.displayAvatarURL({ size: 256 }))
      .setDescription(
        `Hello! I'm **${client.user!.username}**, a high-performance music bot with a beautiful custom panel.\n\n` +
          `Select a category from the menu below to explore my commands.`
      )
      .addFields(
        {
          name: "🎵 Music Panel",
          value: "Use `/setup` to create a dedicated music channel. Then just type song names or links!",
          inline: false
        },
        {
          name: "📎 Useful Links",
          value: `[Support Server](${config.discord.support.invite}) • [Invite Me](${config.discord.invites.recommended.replace("{clientId}", client.user!.id)})`,
          inline: false
        }
      )
      .setFooter({
        text: `Requested by ${author.tag}`,
        iconURL: author.displayAvatarURL()
      })
      .setTimestamp();

    const menu = new StringSelectMenuBuilder()
      .setCustomId("help_menu")
      .setPlaceholder("Select a category...")
      .addOptions(menuOptions);

    const homeButton = new ButtonBuilder()
      .setCustomId("help_home")
      .setLabel("Home")
      .setStyle(ButtonStyle.Success)
      .setDisabled(true);

    const message = await response(interaction, {
      embeds: [homeEmbed],
      components: [
        new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(menu),
        new ActionRowBuilder<ButtonBuilder>().addComponents(homeButton)
      ]
    });

    if (!message) return;

    const collector = message.createMessageComponentCollector({
      time: 60_000,
      filter: (i) => i.user.id === author.id
    });

    collector.on("collect", async (i) => {
      if (i.isButton() && i.customId === "help_home") {
        await i.update({
          embeds: [homeEmbed],
          components: [
            new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(menu.setDisabled(false)),
            new ActionRowBuilder<ButtonBuilder>().addComponents(homeButton.setDisabled(true))
          ]
        });
        return;
      }

      if (i.isStringSelectMenu() && i.customId === "help_menu") {
        const category = i.values[0];
        const cmds = client.commands.filter((c) => c.category === category);

        let description = "";
        cmds.forEach((cmd) => {
          const slash = cmd.onlySlash !== false ? `\`/${cmd.name}\`` : "";
          const msg = cmd.onlyMessage
            ? `\`${config.discord.prefix}${cmd.name}${cmd.usage ? " " + cmd.usage : ""}\``
            : "";
          const sep = slash && msg ? " | " : "";
          description += `**${slash}${sep}${msg}**\n${cmd.description}\n\n`;
        });

        const categoryEmbed = new EmbedBuilder()
          .setAuthor({
            name: `${firstUpperCase(category)} Commands`,
            iconURL: client.user!.displayAvatarURL()
          })
          .setColor(config.colors.theme)
          .setDescription(description || "No commands in this category.")
          .setFooter({
            text: `Requested by ${author.tag}`,
            iconURL: author.displayAvatarURL()
          })
          .setTimestamp();

        await i.update({
          embeds: [categoryEmbed],
          components: [
            new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(
              menu.setDisabled(false).setOptions(
                menuOptions.filter((o) => o.value !== category)
              )
            ),
            new ActionRowBuilder<ButtonBuilder>().addComponents(homeButton.setDisabled(false))
          ]
        });
      }
    });

    collector.on("end", async () => {
      await message.edit({
        components: [
          new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(menu.setDisabled(true)),
          new ActionRowBuilder<ButtonBuilder>().addComponents(homeButton.setDisabled(true))
        ]
      }).catch(() => null);
    });
  }
};

export default command;
