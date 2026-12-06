/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * If you encounter any issues or need assistance with this code,
 * please make sure to credit "Persian Caesar" in your documentation or communications.
 */

import {
  Client,
  Collection,
  ChatInputCommandInteraction,
  Message,
  PermissionResolvable,
  ApplicationCommandOptionData,
  AutocompleteInteraction,
  ButtonInteraction,
  StringSelectMenuInteraction,
  ModalSubmitInteraction
} from "discord.js";
import { MusicPlayer } from "@persian-caesar/discord-player";
import { Database } from "../database/Database";

export interface BotClient extends Client {
  prefix: string;
  token: string;
  commands: Collection<string, Command>;
  cooldowns: Collection<string, Collection<string, number>>;
  players: Collection<string, MusicPlayer>;
  manager: any;
  db: Database;
}

export type CommandCategory = "admin" | "misc" | "music";

export interface Command {
  name: string;
  description: string;
  category: CommandCategory;
  aliases?: string[];
  usage?: string;
  cooldown?: number;
  userPermissions?: PermissionResolvable[];
  botPermissions?: PermissionResolvable[];
  options?: ApplicationCommandOptionData[];
  onlySlash?: boolean;
  onlyMessage?: boolean;
  onlyOwner?: boolean;
  run: (
    client: BotClient,
    interaction: ChatInputCommandInteraction | Message,
    args: string[]
  ) => Promise<any> | any;
  autocomplete?: (interaction: AutocompleteInteraction) => Promise<void>;
}

export interface MusicPanelData {
  channelId: string;
  messageId: string;
}

export interface GuildSettings {
  language?: string;
  musicPanel?: MusicPanelData;
}

export type InteractionType =
  | ChatInputCommandInteraction
  | ButtonInteraction
  | StringSelectMenuInteraction
  | ModalSubmitInteraction;
