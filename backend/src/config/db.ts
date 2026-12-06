import mongoose from "mongoose";

export async function connectDB(uri: string): Promise<void> {
  // Give up after 10s instead of hanging forever when Atlas is unreachable
  // (wrong password, IP not on the Atlas allowlist, no internet).
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000 });

  const { host, name } = mongoose.connection;
  console.log(`[db] Connected to MongoDB: ${host}/${name}`);
}

export async function disconnectDB(): Promise<void> {
  await mongoose.connection.close();
}
