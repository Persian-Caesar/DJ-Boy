/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * If you encounter any issues or need assistance with this code,
 * please make sure to credit "Persian Caesar" in your documentation or communications.
 */

import mongoose, { Schema, Model } from "mongoose";
import { Database } from "./Database";

interface KeyValueDocument {
  _id: string;
  value: any;
}

/**
 * MongoDB-backed database using Mongoose.
 * Recommended for large-scale bots or multi-instance deployments.
 */
export class MongoDatabase extends Database {
  private model: Model<KeyValueDocument> | null = null;
  private connectionString: string;

  constructor(connectionString: string) {
    super();
    this.connectionString = connectionString;
  }

  async init(): Promise<void> {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(this.connectionString, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000
      });
    }

    const schema = new Schema<KeyValueDocument>(
      {
        _id: { type: String, required: true },
        value: { type: Schema.Types.Mixed, required: true }
      },
      { collection: "djboy_data", versionKey: false }
    );

    this.model = mongoose.models.DJBoyData || mongoose.model<KeyValueDocument>("DJBoyData", schema);
  }

  private ensureModel(): Model<KeyValueDocument> {
    if (!this.model) {
      throw new Error("MongoDatabase has not been initialized. Call init() first.");
    }
    return this.model;
  }

  async get<T = any>(key: string): Promise<T | null> {
    const doc = await this.ensureModel().findById(key).lean();
    return doc ? (doc.value as T) : null;
  }

  async set<T = any>(key: string, value: T): Promise<T> {
    await this.ensureModel().findByIdAndUpdate(
      key,
      { value },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    return value;
  }

  async delete(key: string): Promise<boolean> {
    const result = await this.ensureModel().deleteOne({ _id: key });
    return result.deletedCount > 0;
  }

  async has(key: string): Promise<boolean> {
    const count = await this.ensureModel().countDocuments({ _id: key });
    return count > 0;
  }

  async add(key: string, value: number): Promise<number> {
    const current = (await this.get<number>(key)) ?? 0;
    const newValue = current + value;
    await this.set(key, newValue);
    return newValue;
  }

  async sub(key: string, value: number): Promise<number> {
    return this.add(key, -value);
  }

  async push(key: string, value: any): Promise<any> {
    const current = (await this.get<any[]>(key)) ?? [];
    if (!Array.isArray(current)) {
      throw new Error(`Key "${key}" is not an array.`);
    }
    current.push(value);
    await this.set(key, current);
    return current;
  }

  async all(): Promise<Record<string, any>> {
    const docs = await this.ensureModel().find().lean();
    const result: Record<string, any> = {};
    for (const doc of docs) {
      result[doc._id] = doc.value;
    }
    return result;
  }

  async deleteAll(): Promise<void> {
    await this.ensureModel().deleteMany({});
  }

  async close(): Promise<void> {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}
