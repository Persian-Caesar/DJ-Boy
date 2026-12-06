# DJ-Boy v0.8.1 – Change Log

## 1. fix: silence unknown-interaction errors
**Commit:** `fix-unknown-interaction`

English description:
- Unified all interaction handling into a single `events/interaction/interactionCreate.ts` router (slash + buttons).
- Added `safeDefer()` and `isSilentDiscordError()` so expired / already-acknowledged interactions no longer spam the error webhook or console.
- Command handler defers immediately after permission/cooldown checks to stay within Discord’s 3-second window.
- `response()` / `editResponse()` / `error()` now ignore Discord API codes 10062, 40060 and 10008.

## 2. refactor: consolidate interaction event folders
**Commit:** `refactor-interaction-events`

English description:
- Removed duplicate `events/button/` and `events/command/` folders that both registered as `interactionCreate`.
- Cleaned empty `events/report` and `events/status` directories.
- Updated project structure documentation in README.

## 3. feat: professional MongoDB backend
**Commit:** `improve-mongodb-backend`

English description:
- Connection pooling (min 2 / max 20), heartbeat, retryWrites/retryReads, and proper connect timeout handling.
- Atomic `$inc` for numeric `add`/`sub` and atomic `$push` for arrays.
- `updatedAt` field + secondary index for bulk/list operations.
- Safe re-init, disconnect tracking, and `getConnection()` helper for scripts.
- Lean queries with explicit `.exec()` throughout.

## 4. feat: offline JSON ↔ MongoDB sync script
**Commit:** `add-db-sync-script`

English description:
- New standalone script `scripts/sync-database.ts` that does **not** start the bot.
- Supports `--to-mongo`, `--to-json`, `--clear-target`, and `--dry-run`.
- npm scripts: `sync-db`, `sync-db:to-mongo`, `sync-db:to-json`.
- Requires only `database_mongoURL` in `.env`.

## 5. fix: stop status-message spam
**Commit:** `fix-status-message-spam`

English description:
- Removed the 5-minute existence check and the hourly force-refresh intervals.
- Status message is created on bot startup if missing.
- If deleted, it is recreated at most **once per calendar day** (or on the next restart).
- Content updates happen **only** when a user clicks the Refresh button.
- Last-post day is stored in the database under `publicStatusLastPost`.

## Version
- Bumped package version and README badge to **0.8.1**.
