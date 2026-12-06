/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * If you encounter any issues or need assistance with this code,
 * please make sure to credit "Persian Caesar" in your documentation or communications.
 */

import dotenv from "dotenv";
dotenv.config();

function parseJSONArray(value: string | undefined, fallback: string[] = []): string[] {
  if (!value) return fallback;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export const config = {
  source: {
    defaultLanguage: process.env.default_language || "en",
    antiCrash: process.env.anti_crash === "true",
    oneGuild: process.env.one_guild === "true",
    logger: process.env.logger === "true",
    database: {
      type: (process.env.database_type || "json").toLowerCase() as "json" | "mongodb",
      mongoURL: process.env.database_mongoURL || ""
    }
  },
  discord: {
    token: process.env.token || "",
    prefix: process.env.prefix || "!",
    status: {
      activity: parseJSONArray(process.env.status_activity, [
        "Listening to {members} users",
        "Playing in {servers} servers"
      ]),
      type: parseJSONArray(process.env.status_type, ["Listening", "Playing"]),
      presence: parseJSONArray(process.env.status_presence, ["online"])
    },
    invites: {
      noPerms: "https://discord.com/api/oauth2/authorize?scope=bot+applications.commands&client_id={clientId}",
      admin: "https://discord.com/api/oauth2/authorize?scope=bot+applications.commands&client_id={clientId}&permissions=8",
      recommended: "https://discord.com/api/oauth2/authorize?scope=bot+applications.commands&client_id={clientId}&permissions=3230729"
    },
    support: {
      invite: process.env.support_url || "https://discord.gg/AfkuXgCKAQ",
      id: process.env.support_id || "",
      /** Public channel ID where the live bot status message is posted */
      statsChannel: process.env.support_stats || "",
      owners: parseJSONArray(process.env.owners),
      /**
       * Three independent webhooks (one channel each – no threads).
       * status → guild join/leave & system status
       * bugs   → runtime errors & exceptions
       * report → user reports
       */
      webhooks: {
        status: {
          url: process.env.webhook_status_url || "",
          username: process.env.webhook_status_username || "DJ-Boy Status",
          avatar: process.env.webhook_status_avatar || ""
        },
        bugs: {
          url: process.env.webhook_bugs_url || "",
          username: process.env.webhook_bugs_username || "DJ-Boy Errors",
          avatar: process.env.webhook_bugs_avatar || ""
        },
        report: {
          url: process.env.webhook_report_url || "",
          username: process.env.webhook_report_username || "DJ-Boy Reports",
          avatar: process.env.webhook_report_avatar || ""
        }
      }
    }
  },
  lavalink: {
    nodes: [
      { host: "lava-all.ajieblogs.eu.org", port: 443, password: "https://dsc.gg/ajidevserver", secure: true },
      { host: "lava-v4.ajieblogs.eu.org", port: 443, password: "https://dsc.gg/ajidevserver", secure: true },
      { host: "lavalinkv4.serenetia.com", port: 443, password: "https://dsc.gg/ajidevserver", secure: true },
      { host: "pool-us.alfari.id", port: 443, password: "alfari", secure: true },
      { host: "pool-sg.alfari.id", port: 443, password: "alfari", secure: true },
      { host: "lavalink_v4.muzykant.xyz", port: 443, password: "https://discord.gg/v6sdrD9kPh", secure: true },
      { host: "lavalink-v4.triniumhost.com", port: 443, password: "free", secure: true },
      { host: "lavalink.jirayu.net", port: 443, password: "youshallnotpass", secure: true }
    ]
  },
  colors: {
    theme: 0x2FB1FA,
    success: 0x57F287,
    error: 0xED4245,
    warning: 0xFEE75C,
    info: 0x5865F2,
    dark: 0x2B2D31
  }
} as const;

export type Config = typeof config;
