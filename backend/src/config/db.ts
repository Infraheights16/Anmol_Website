import mongoose from "mongoose";

export interface ConnectOptions {
  /**
   * Let Mongoose create missing collections and indexes on start-up
   * (default: yes). Handy while developing, but it sends one request per
   * model to MongoDB before the first query can run: measured at ~2 seconds
   * of every cold start on the Netlify Function. There it is switched off,
   * and `npm run migrate` creates the indexes once per deploy instead.
   */
  manageIndexes?: boolean;
}

export async function connectDB(uri: string, { manageIndexes = true }: ConnectOptions = {}): Promise<void> {
  // Give up after 10s instead of hanging forever when Atlas is unreachable
  // (wrong password, IP not on the Atlas allowlist, no internet).
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10_000,
    autoIndex: manageIndexes,
    autoCreate: manageIndexes,
  });

  const { host, name } = mongoose.connection;
  console.log(`[db] Connected to MongoDB: ${host}/${name}`);
}

export async function disconnectDB(): Promise<void> {
  await mongoose.connection.close();
}
