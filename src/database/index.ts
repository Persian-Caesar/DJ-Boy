/**
 * @copyright
 * Code by Sobhan-SRZA (mr.sinre) | https://github.com/Sobhan-SRZA
 * Developed for Persian Caesar | https://github.com/Persian-Caesar | https://dsc.gg/persian-caesar
 *
 * If you encounter any issues or need assistance with this code,
 * please make sure to credit "Persian Caesar" in your documentation or communications.
 */

import { config } from "../config";
import { Database } from "./Database";
import { JSONDatabase } from "./JSONDatabase";
import { MongoDatabase } from "./MongoDatabase";

/**
 * Creates and returns the appropriate database instance based on configuration.
 */
export function createDatabase(): Database {
  const type = config.source.database.type;

  if (type === "mongodb") {
    if (!config.source.database.mongoURL) {
      throw new Error(
        'Database type is set to "mongodb" but database_mongoURL is missing in environment variables.'
      );
    }
    return new MongoDatabase(config.source.database.mongoURL);
  }

  // Default to JSON
  return new JSONDatabase();
}

export { Database } from "./Database";
export { JSONDatabase } from "./JSONDatabase";
export { MongoDatabase } from "./MongoDatabase";
