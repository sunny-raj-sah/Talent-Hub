
import test from "node:test";
import assert from "node:assert/strict";

import mongoose from "mongoose";

import {
  startTestDatabase,
  stopTestDatabase,
} from "../setup/database.js";

test("MongoDB test replica set starts and connects successfully", async () => {
  try {
    await startTestDatabase();

    // readyState === 1 means Mongoose is connected.
    assert.equal(mongoose.connection.readyState, 1);

    // Verify that the intended test database is selected.
    assert.equal(mongoose.connection.name, "talenthub-test");
  } finally {
    await stopTestDatabase();
  }

  // readyState === 0 means Mongoose is disconnected.
  assert.equal(mongoose.connection.readyState, 0);
});
