/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * If you encounter any issues or need assistance with this code,
 * please make sure to credit "Persian Caesar" in your documentation or communications.
 */

import { QuickDB, JSONDriver } from "quick.db";
import { Database } from "./Database";

/**
 * High-performance JSON database using quick.db + JSONDriver.
 * Suitable for small to medium bots.
 */
export class JSONDatabase extends Database {
  private db: QuickDB;

  constructor() {
    super();
    this.db = new QuickDB({ driver: new JSONDriver() });
  }

  async init(): Promise<void> {
    await this.db.init();
  }

  async get<T = any>(key: string): Promise<T | null> {
    const value = await this.db.get(key);
    return (value as T) ?? null;
  }

  async set<T = any>(key: string, value: T): Promise<T> {
    await this.db.set(key, value);
    return value;
  }

  async delete(key: string): Promise<boolean> {
    return await this.db.delete(key);
  }

  async has(key: string): Promise<boolean> {
    return await this.db.has(key);
  }

  async add(key: string, value: number): Promise<number> {
    return await this.db.add(key, value);
  }

  async sub(key: string, value: number): Promise<number> {
    return await this.db.sub(key, value);
  }

  async push(key: string, value: any): Promise<any> {
    return await this.db.push(key, value);
  }

  async all(): Promise<Record<string, any>> {
    const data = await this.db.all();
    const result: Record<string, any> = {};
    for (const item of data) {
      result[item.id] = item.value;
    }
    return result;
  }

  async deleteAll(): Promise<void> {
    await this.db.deleteAll();
  }

  async close(): Promise<void> {
    // JSON driver does not require explicit close
  }
}
