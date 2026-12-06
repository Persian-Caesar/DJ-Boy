/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * Offline database sync tool (JSON ↔ MongoDB).
 * Does NOT start the Discord bot.
 *
 * Usage:
 *   npx ts-node scripts/sync-database.ts --to-mongo
 *   npx ts-node scripts/sync-database.ts --to-json
 *   npx ts-node scripts/sync-database.ts --to-mongo --clear-target
 *   npx ts-node scripts/sync-database.ts --to-json  --clear-target
 *
 * Environment (from .env or process):
 *   database_mongoURL   – required for any Mongo operation
 *   JSON data is read/written via quick.db default file (json.sqlite or quickdb.json depending on driver)
 */

import "dotenv/config";
import path from "path";
import fs from "fs";
import { QuickDB, JSONDriver } from "quick.db";
import mongoose, { Schema, Model } from "mongoose";

/* -------------------------------------------------------------------------- */
/*                                   Args                                     */
/* -------------------------------------------------------------------------- */

const args = process.argv.slice(2);
const TO_MONGO = args.includes("--to-mongo");
const TO_JSON = args.includes("--to-json");
const CLEAR_TARGET = args.includes("--clear-target");
const DRY_RUN = args.includes("--dry-run");

if (!TO_MONGO && !TO_JSON) {
  console.log(`
DJ-Boy Database Sync Tool
=========================

  --to-mongo        Copy all keys from JSON (quick.db) → MongoDB
  --to-json         Copy all keys from MongoDB → JSON (quick.db)
  --clear-target    Delete all existing keys in the target before writing
  --dry-run         Show what would be done without writing

Examples:
  npx ts-node scripts/sync-database.ts --to-mongo
  npx ts-node scripts/sync-database.ts --to-json --clear-target
  npx ts-node scripts/sync-database.ts --to-mongo --dry-run
`);
  process.exit(1);
}

if (TO_MONGO && TO_JSON) {
  console.error("Choose only one direction: --to-mongo OR --to-json");
  process.exit(1);
}

const MONGO_URL = process.env.database_mongoURL || process.env.DATABASE_MONGO_URL || "";
if (!MONGO_URL) {
  console.error("Missing database_mongoURL in environment / .env");
  process.exit(1);
}

/* -------------------------------------------------------------------------- */
/*                              JSON (quick.db)                               */
/* -------------------------------------------------------------------------- */

async function openJsonDb(): Promise<QuickDB> {
  // Prefer project root relative path
  const db = new QuickDB({ driver: new JSONDriver() });
  await db.init();
  return db;
}

/* -------------------------------------------------------------------------- */
/*                                 MongoDB                                    */
/* -------------------------------------------------------------------------- */

interface KeyValueDocument {
  _id: string;
  value: any;
  updatedAt?: Date;
}

async function openMongo(): Promise<Model<KeyValueDocument>> {
  await mongoose.connect(MONGO_URL, {
    maxPoolSize: 5,
    serverSelectionTimeoutMS: 10_000
  });

  const schema = new Schema<KeyValueDocument>(
    {
      _id: { type: String, required: true },
      value: { type: Schema.Types.Mixed, required: true },
      updatedAt: { type: Date, default: Date.now }
    },
    { collection: "djboy_data", versionKey: false }
  );

  return (
    (mongoose.models.DJBoyData as Model<KeyValueDocument>) ||
    mongoose.model<KeyValueDocument>("DJBoyData", schema)
  );
}

/* -------------------------------------------------------------------------- */
/*                                   Sync                                     */
/* -------------------------------------------------------------------------- */

async function jsonToMongo(): Promise<void> {
  console.log("→ Direction: JSON → MongoDB");
  const json = await openJsonDb();
  const Model = await openMongo();

  const all = await json.all();
  const entries = all.map((item: any) => ({
    key: item.id as string,
    value: item.value
  }));

  console.log(`  Found ${entries.length} key(s) in JSON.`);

  if (CLEAR_TARGET && !DRY_RUN) {
    await Model.deleteMany({});
    console.log("  Cleared MongoDB collection.");
  }

  let written = 0;
  for (const { key, value } of entries) {
    if (DRY_RUN) {
      console.log(`  [dry-run] would set ${key}`);
      continue;
    }
    await Model.findByIdAndUpdate(
      key,
      { value, updatedAt: new Date() },
      { upsert: true, new: true }
    );
    written++;
  }

  console.log(DRY_RUN ? "  Dry-run complete." : `  Wrote ${written} key(s) to MongoDB.`);
}

async function mongoToJson(): Promise<void> {
  console.log("→ Direction: MongoDB → JSON");
  const json = await openJsonDb();
  const Model = await openMongo();

  const docs = await Model.find().lean<KeyValueDocument[]>().exec();
  console.log(`  Found ${docs.length} key(s) in MongoDB.`);

  if (CLEAR_TARGET && !DRY_RUN) {
    await json.deleteAll();
    console.log("  Cleared JSON database.");
  }

  let written = 0;
  for (const doc of docs) {
    if (DRY_RUN) {
      console.log(`  [dry-run] would set ${doc._id}`);
      continue;
    }
    await json.set(doc._id, doc.value);
    written++;
  }

  console.log(DRY_RUN ? "  Dry-run complete." : `  Wrote ${written} key(s) to JSON.`);
}

async function main(): Promise<void> {
  try {
    if (TO_MONGO) await jsonToMongo();
    if (TO_JSON) await mongoToJson();
  } catch (err) {
    console.error("Sync failed:", err);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

main();
