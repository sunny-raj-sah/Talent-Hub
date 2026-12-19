
import mongoose from "mongoose";
import { MongoMemoryReplSet } from "mongodb-memory-server";

let mongoReplicaSet = null;

export const startTestDatabase = async () => {
  // Prevent starting multiple test databases.
  if (mongoReplicaSet) {
    return;
  }

  try {
    // Start an isolated MongoDB replica set.
    mongoReplicaSet = await MongoMemoryReplSet.create({
      replSet: {
        count: 1,
        storageEngine: "wiredTiger",
      },
    });

    // Get the temporary MongoDB connection URL.
    const mongoUri = mongoReplicaSet.getUri();

    // Connect Mongoose to the temporary database.
    await mongoose.connect(mongoUri, {
      dbName: "talenthub-test",
    });

    console.log("Test MongoDB connected.");
  } catch (error) {
    console.error("Test MongoDB startup failed:", error.message);

    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }

    if (mongoReplicaSet) {
      await mongoReplicaSet.stop();
      mongoReplicaSet = null;
    }

    throw error;
  }
};

export const stopTestDatabase = async () => {
  try {
    // Close the Mongoose connection.
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }

    // Stop the temporary MongoDB replica set.
    if (mongoReplicaSet) {
      await mongoReplicaSet.stop();
      mongoReplicaSet = null;
    }

    console.log("Test MongoDB disconnected.");
  } catch (error) {
    console.error("Test MongoDB shutdown failed:", error.message);
    throw error;
  }
};
