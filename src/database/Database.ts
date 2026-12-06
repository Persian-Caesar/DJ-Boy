/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * If you encounter any issues or need assistance with this code,
 * please make sure to credit "Persian Caesar" in your documentation or communications.
 */

/**
 * Abstract database interface supporting both JSON and MongoDB backends.
 * All methods are async for consistency.
 */
export abstract class Database {
  abstract init(): Promise<void>;
  abstract get<T = any>(key: string): Promise<T | null>;
  abstract set<T = any>(key: string, value: T): Promise<T>;
  abstract delete(key: string): Promise<boolean | number>;
  abstract has(key: string): Promise<boolean>;
  abstract add(key: string, value: number): Promise<number>;
  abstract sub(key: string, value: number): Promise<number>;
  abstract push(key: string, value: any): Promise<any>;
  abstract all(): Promise<Record<string, any>>;
  abstract deleteAll(): Promise<void>;
  abstract close(): Promise<void>;
}
