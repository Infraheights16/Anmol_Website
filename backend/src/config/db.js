const mongoose = require("mongoose");

async function connectDB(uri) {
  // Give up after 10s instead of hanging forever when Atlas is unreachable
  // (wrong password, IP not on the Atlas allowlist, no internet).
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000 });

  const { host, name } = mongoose.connection;
  console.log(`[db] Connected to MongoDB: ${host}/${name}`);
}

async function disconnectDB() {
  await mongoose.connection.close();
}

module.exports = { connectDB, disconnectDB };
