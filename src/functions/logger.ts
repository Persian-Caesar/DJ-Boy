/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * If you encounter any issues or need assistance with this code,
 * please make sure to credit "Persian Caesar" in your documentation or communications.
 */

import clc from "cli-color";
import {
  AttachmentBuilder,
  EmbedBuilder,
  WebhookClient,
  type APIEmbedField
} from "discord.js";
import { config } from "../config";

/* -------------------------------------------------------------------------- */
/*                              Console Logger                                */
/* -------------------------------------------------------------------------- */

export type LogLevel = "S" | "E" | "W" | "I" | "D";

const LEVEL_META: Record<LogLevel, { label: string; color: keyof typeof clc }> = {
  S: { label: "SUCCESS", color: "greenBright" },
  E: { label: "ERROR", color: "redBright" },
  W: { label: "WARN", color: "yellowBright" },
  I: { label: "INFO", color: "cyanBright" },
  D: { label: "DEBUG", color: "magentaBright" }
};

/**
 * Pretty colored console logger.
 */
export function post(
  data: unknown,
  level: LogLevel = "I",
  _color1?: string,
  _color2?: string
): void {
  const meta = LEVEL_META[level];
  const prefix = (clc as any)[meta.color](`[${meta.label}]〢┃  `);

  if (typeof data === "string") {
    console.log(
      prefix +
        data
          .split("\n")
          .map((line) => clc.white(line))
          .join(`\n${prefix}`)
    );
  } else if (typeof data === "object" && data !== null) {
    console.log(prefix + clc.white(JSON.stringify(data, null, 2)));
  } else {
    console.log(prefix + clc.white(String(data)));
  }
}

/**
 * Startup / general structured logger (branded).
 */
export function logger(data: string): void {
  const brand =
    `${clc.yellowBright(`[G]〢┃  ${clc.greenBright("Persian Caesar")}`)}` +
    `${clc.magenta(" 〢 ")}`;

  console.log(
    brand +
      data
        .split("\n")
        .map((line) => clc.green(line))
        .join(`\n${brand}`)
  );
}

/* -------------------------------------------------------------------------- */
/*                         Discord Webhook Logger                             */
/* -------------------------------------------------------------------------- */

export type WebhookChannel = "status" | "bugs" | "report";

interface WebhookPayload {
  content?: string;
  embeds?: EmbedBuilder[];
  files?: AttachmentBuilder[];
  username?: string;
  avatarURL?: string;
}

/**
 * Returns a ready-to-use WebhookClient for the given channel, or null if not configured.
 */
function getWebhook(channel: WebhookChannel): WebhookClient | null {
  const cfg = config.discord.support.webhooks[channel];
  if (!cfg?.url) return null;
  return new WebhookClient({ url: cfg.url });
}

/**
 * Sends a payload to one of the three dedicated webhook channels.
 * Never throws – failures are logged to console only.
 */
export async function sendWebhook(
  channel: WebhookChannel,
  payload: WebhookPayload
): Promise<boolean> {
  if (!config.source.logger) return false;

  const webhook = getWebhook(channel);
  if (!webhook) return false;

  const cfg = config.discord.support.webhooks[channel];

  try {
    await webhook.send({
      content: payload.content,
      embeds: payload.embeds,
      files: payload.files,
      username: payload.username || cfg.username || "DJ-Boy",
      avatarURL: payload.avatarURL || cfg.avatar || undefined
    });
    return true;
  } catch (err) {
    console.error(`[Webhook:${channel}] Failed to send:`, err);
    return false;
  }
}

/* -------------------------------------------------------------------------- */
/*                         High-level Log Helpers                             */
/* -------------------------------------------------------------------------- */

/**
 * Log a runtime error to the **bugs** webhook with a rich embed.
 */
export async function logError(err: unknown, context?: string): Promise<void> {
  const errorObj = err instanceof Error ? err : new Error(String(err));
  const stack = errorObj.stack || errorObj.message;
  const timestamp = Math.floor(Date.now() / 1000);

  // Always print to console
  post(context ? `${context}\n${stack}` : stack, "E");

  if (!config.source.logger) return;

  const fields: APIEmbedField[] = [
    { name: "Name", value: `\`${errorObj.name || "Error"}\``, inline: true },
    { name: "Time", value: `<t:${timestamp}:F>`, inline: true }
  ];

  if (context) {
    fields.push({ name: "Context", value: context.slice(0, 1024), inline: false });
  }

  // Short stack → embed, long stack → attachment
  if (stack.length <= 3900) {
    const embed = new EmbedBuilder()
      .setTitle("⚠️ Runtime Error")
      .setColor(config.colors.error)
      .setDescription(`\`\`\`js\n${stack.slice(0, 3900)}\`\`\``)
      .addFields(fields)
      .setFooter({ text: "DJ-Boy Error Logger" })
      .setTimestamp();

    await sendWebhook("bugs", { embeds: [embed] });
  } else {
    const embed = new EmbedBuilder()
      .setTitle("⚠️ Runtime Error (stack attached)")
      .setColor(config.colors.error)
      .addFields(fields)
      .setFooter({ text: "DJ-Boy Error Logger" })
      .setTimestamp();

    await sendWebhook("bugs", {
      embeds: [embed],
      files: [
        new AttachmentBuilder(Buffer.from(stack), { name: "error-stack.txt" })
      ]
    });
  }
}

/**
 * Log a guild join / leave event to the **status** webhook.
 */
export async function logStatus(embed: EmbedBuilder): Promise<void> {
  await sendWebhook("status", { embeds: [embed] });
}

/**
 * Log a user report to the **report** webhook.
 */
export async function logReport(embed: EmbedBuilder, username?: string, avatarURL?: string): Promise<void> {
  await sendWebhook("report", {
    embeds: [embed],
    username,
    avatarURL
  });
}
