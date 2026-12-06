/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * If you encounter any issues or need assistance with this code,
 * please make sure to credit "Persian Caesar" in your documentation or communications.
 */

import mongoose, { Schema, Model, Connection } from "mongoose";
import { Database } from "./Database";

interface KeyValueDocument {
  _id: string;
  value: any;
  updatedAt?: Date;
}

/**
 * Production-grade MongoDB backend using Mongoose.
 * - Connection pooling & auto-reconnect
 * - Atomic numeric increments ($inc)
 * - Atomic array push ($push)
 * - Proper indexes and lean queries
 * - Safe close / re-init
 */
export class MongoDatabase extends Database {
  private model: Model<KeyValueDocument> | null = null;
  private connectionString: string;
  private connected = false;

  constructor(connectionString: string) {
    super();
    this.connectionString = connectionString;
  }

  async init(): Promise<void> {
    if (this.connected && mongoose.connection.readyState === 1) {
      return;
    }

    if (mongoose.connection.readyState === 0) {
      mongoose.set("strictQuery", true);

      await mongoose.connect(this.connectionString, {
        maxPoolSize: 20,
        minPoolSize: 2,
        serverSelectionTimeoutMS: 8_000,
        socketTimeoutMS: 45_000,
        connectTimeoutMS: 10_000,
        heartbeatFrequencyMS: 10_000,
        retryWrites: true,
        retryReads: true
      });
    }

    // Wait until fully connected if still connecting
    if (mongoose.connection.readyState !== 1) {
      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(
          () => reject(new Error("MongoDB connection timeout")),
          15_000
        );
        mongoose.connection.once("connected", () => {
          clearTimeout(timeout);
          resolve();
        });
        mongoose.connection.once("error", (err) => {
          clearTimeout(timeout);
          reject(err);
        });
      });
    }

    const schema = new Schema<KeyValueDocument>(
      {
        _id: { type: String, required: true },
        value: { type: Schema.Types.Mixed, required: true },
        updatedAt: { type: Date, default: Date.now }
      },
      {
        collection: "djboy_data",
        versionKey: false,
        timestamps: false
      }
    );

    schema.index({ updatedAt: -1 });

    this.model =
      (mongoose.models.DJBoyData as Model<KeyValueDocument>) ||
      mongoose.model<KeyValueDocument>("DJBoyData", schema);

    this.connected = true;

    mongoose.connection.on("disconnected", () => {
      this.connected = false;
    });
    mongoose.connection.on("reconnected", () => {
      this.connected = true;
    });
  }

  private ensureModel(): Model<KeyValueDocument> {
    if (!this.model) {
      throw new Error("MongoDatabase has not been initialized. Call init() first.");
    }
    return this.model;
  }

  async get<T = any>(key: string): Promise<T | null> {
    const doc = await this.ensureModel().findById(key).lean<KeyValueDocument>().exec();
    return doc ? (doc.value as T) : null;
  }

  async set<T = any>(key: string, value: T): Promise<T> {
    await this.ensureModel()
      .findByIdAndUpdate(
        key,
        { value, updatedAt: new Date() },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      )
      .exec();
    return value;
  }

  async delete(key: string): Promise<boolean> {
    const result = await this.ensureModel().deleteOne({ _id: key }).exec();
    return (result.deletedCount ?? 0) > 0;
  }

  async has(key: string): Promise<boolean> {
    const count = await this.ensureModel().countDocuments({ _id: key }).exec();
    return count > 0;
  }

  /**
   * Atomic increment using MongoDB $inc when the value is numeric.
   * Falls back to read-modify-write for non-numeric or missing keys.
   */
  async add(key: string, value: number): Promise<number> {
    const Model = this.ensureModel();
    const existing = await Model.findById(key).lean<KeyValueDocument>().exec();

    if (existing && typeof existing.value === "number") {
      const updated = await Model.findByIdAndUpdate(
        key,
        { $inc: { value }, $set: { updatedAt: new Date() } },
        { new: true }
      )
        .lean<KeyValueDocument>()
        .exec();
      return (updated?.value as number) ?? existing.value + value;
    }

    const current = typeof existing?.value === "number" ? existing.value : 0;
    const newValue = current + value;
    await this.set(key, newValue);
    return newValue;
  }

  async sub(key: string, value: number): Promise<number> {
    return this.add(key, -value);
  }

  async push(key: string, value: any): Promise<any> {
    const Model = this.ensureModel();
    const existing = await Model.findById(key).lean<KeyValueDocument>().exec();

    if (existing) {
      if (!Array.isArray(existing.value)) {
        throw new Error(`Key "${key}" is not an array.`);
      }
      const updated = await Model.findByIdAndUpdate(
        key,
        { $push: { value }, $set: { updatedAt: new Date() } },
        { new: true }
      )
        .lean<KeyValueDocument>()
        .exec();
      return updated?.value ?? [...existing.value, value];
    }

    const arr = [value];
    await this.set(key, arr);
    return arr;
  }

  async all(): Promise<Record<string, any>> {
    const docs = await this.ensureModel().find().lean<KeyValueDocument[]>().exec();
    const result: Record<string, any> = {};
    for (const doc of docs) {
      result[doc._id] = doc.value;
    }
    return result;
  }

  async deleteAll(): Promise<void> {
    await this.ensureModel().deleteMany({}).exec();
  }

  async close(): Promise<void> {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    this.connected = false;
    this.model = null;
  }

  /** Expose raw connection for advanced scripts */
  getConnection(): Connection {
    return mongoose.connection;
  }
}
