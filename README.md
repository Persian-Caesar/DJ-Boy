# DJ-Boy

<div align="center">

![Version](https://img.shields.io/badge/version-0.8.1-blue)
![License](https://img.shields.io/badge/license-BSD--3--Clause-green)
![Node](https://img.shields.io/badge/node-%3E%3D18-brightgreen)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue)
![Discord.js](https://img.shields.io/badge/discord.js-v14-blue)

**High-performance Discord music bot with a beautiful custom music panel, dual database support, and modern TypeScript architecture.**

[Support Server](https://discord.gg/AfkuXgCKAQ) • [Invite](https://discord.com/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=3230729&scope=bot%20applications.commands)

</div>

---

## ✨ Features

- **Custom Music Panel** – Dedicated text channel where users simply type a song name or URL
- **Lavalink Powered** – Stable, high-quality audio with multiple public nodes out of the box
- **Dual Database** – Choose between lightweight **JSON** (quick.db) or scalable **MongoDB**
- **Modern UI/UX** – Clean embeds, intuitive control buttons, queue select menu
- **Full TypeScript** – Strict typing, better maintainability and developer experience
- **Slash + Prefix Commands** – Fully supports both interaction styles
- **Anti-Crash System** – Robust error handling and professional webhook logging
- **Three-Channel Logging** – Separate webhooks for Status, Bugs and Reports (no threads)
- **Public Live Status** – Auto-updating status message with Refresh button (recreates if deleted)
- **Multi-language Ready** – Easy to extend localization
- **Performance Focused** – Optimized event handling, efficient database access, smart caching

---

## 📋 Requirements

- **Node.js** 18 or higher
- A Discord Bot Token ([Discord Developer Portal](https://discord.com/developers/applications))
- (Optional) MongoDB instance if you prefer MongoDB over JSON

---

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/Persian-Caesar/DJ-Boy.git
cd DJ-Boy
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and fill in at least:

```env
token=YOUR_BOT_TOKEN
prefix=!
database_type=json          # or mongodb
# database_mongoURL=...     # only if using mongodb
```

### 3. Build & Run

```bash
npm run build
npm start
```

For development with hot-reload:

```bash
npm run dev
```

---

## ⚙️ Configuration

| Variable            | Description                               | Default      |
| ------------------- | ----------------------------------------- | ------------ |
| `token`             | Discord bot token                         | —            |
| `prefix`            | Message command prefix                    | `!`          |
| `default_language`  | Default language (`en` / `fa`)            | `en`         |
| `database_type`     | `json` or `mongodb`                       | `json`       |
| `database_mongoURL` | MongoDB connection string                 | —            |
| `status_activity`   | JSON array of status texts                | —            |
| `status_type`       | JSON array of activity types              | —            |
| `status_presence`   | JSON array of presence statuses           | `["online"]` |
| `support_stats`     | Public channel ID for live status message | —            |
| `anti_crash`        | Enable process error handlers             | `true`       |
| `logger`            | Send logs to Discord webhooks             | `true`       |
| `owners`            | JSON array of owner user IDs              | `[]`         |

Supported status placeholders: `{members}`, `{servers}`, `{prefix}`, `{usedCommands}`

### Webhooks (3 separate channels)

Create **three** webhooks in three different channels and put their URLs in `.env`:

| Variable             | Purpose                          |
| -------------------- | -------------------------------- |
| `webhook_status_url` | Guild join/leave & system status |
| `webhook_bugs_url`   | Runtime errors & exceptions      |
| `webhook_report_url` | User reports                     |

Optional: `webhook_*_username` and `webhook_*_avatar` for each.

### Public Live Status

Set `support_stats` to a channel ID. The bot will:
1. Post a rich status embed (servers, users, memory, CPU, uptime, ping, version…) on startup if missing
2. Add a **Refresh** button + Invite / Support links
3. Content is updated **only** when someone clicks the Refresh button (no timed spam)
4. If the message is deleted, it is recreated at most **once per day** (or on the next bot restart)

---

## 🎵 How the Music Panel Works

1. An administrator runs `/setup` (or `!setup`) in any text channel (or specifies one).
2. The bot posts a persistent **Music Controller** embed with disabled controls.
3. Users type a song name, YouTube/Spotify/SoundCloud link, etc. in that channel.
4. The bot joins the user’s voice channel, starts playback, and updates the panel with:
   - Now Playing embed
   - Volume / Loop / Shuffle status
   - Interactive buttons (Previous, Pause/Resume, Skip, Stop, Volume, Loop, Shuffle…)
   - Queue select menu
5. When the queue finishes, the panel returns to the idle state.

---

## 🛠️ Available Commands

| Command            | Description              | Permissions                   |
| ------------------ | ------------------------ | ----------------------------- |
| `/setup [channel]` | Create the music panel   | Manage Channels, Manage Guild |
| `/help`            | Interactive command list | —                             |
| `/ping`            | Latency & database info  | —                             |

Message aliases are also supported (e.g. `!setup`, `!h`, `!ping`).

---

## 🗄️ Database

### JSON (default)
- Zero configuration
- Uses `quick.db` + JSONDriver
- Perfect for small/medium bots

### MongoDB
```env
database_type=mongodb
database_mongoURL=mongodb+srv://user:pass@cluster.mongodb.net/djboy
```
- Recommended for large bots or multiple instances
- Uses Mongoose under the hood

---

## 🔄 Database Sync (JSON ↔ MongoDB)

You can migrate data between the two backends **without starting the bot**:

```bash
# JSON → MongoDB
npm run sync-db:to-mongo

# MongoDB → JSON
npm run sync-db:to-json

# Optional flags
npx ts-node scripts/sync-database.ts --to-mongo --clear-target   # wipe target first
npx ts-node scripts/sync-database.ts --to-mongo --dry-run        # preview only
```

Requires `database_mongoURL` in your `.env`.

---

## 📁 Project Structure

```
dj-boy/
├── src/
│   ├── commands/          # Slash & message commands
│   ├── events/
│   │   ├── interaction/   # Unified interactionCreate (slash + buttons)
│   │   ├── message/       # Prefix commands
│   │   ├── music/         # Music panel message handler
│   │   ├── guild/         # Join / leave alerts
│   │   └── ready/         # Startup, status, slash register
│   ├── database/          # JSON + MongoDB implementations
│   ├── functions/         # Shared utilities & UI builders
│   ├── handlers/          # Command & event loaders
│   ├── types/             # TypeScript interfaces
│   ├── config.ts          # Central configuration
│   └── index.ts           # Entry point
├── scripts/
│   └── sync-database.ts   # Offline JSON ↔ MongoDB migration
├── dist/                  # Compiled JavaScript
├── .env.example
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🎨 Customization

- **Colors** → `src/config.ts` → `colors` object
- **Lavalink nodes** → `src/config.ts` → `lavalink.nodes`
- **Embeds & Buttons** → `src/functions/playerUI.ts`
- **Status messages** → `.env` → `status_activity`

---

## 🤝 Support & Credits

Developed with ❤️ by **Sobhan-SRZA (mr.sinre)** for **Persian Caesar**.

- GitHub: [Sobhan-SRZA](https://github.com/Sobhan-SRZA)
- Organization: [Persian Caesar](https://github.com/Persian-Caesar)
- Support: [dsc.gg/persian-caesar](https://dsc.gg/persian-caesar)

If you use this code, please give credit to **Persian Caesar**.

---

## 📄 License

This project is licensed under the **BSD 3-Clause License**.  
See the [LICENSE](LICENSE) file for details.

---

<div align="center">
  <sub>Built with TypeScript • discord.js v14 • Lavalink</sub>
</div>
