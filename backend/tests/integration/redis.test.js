
import test from "node:test";
import assert from "node:assert/strict";

import { createFakeRedis } from "../setup/redis.js";

test("fake Redis stores and retrieves values", async () => {
  const { redis } = createFakeRedis();

  await redis.set("jobs:list:123", '{"jobs":[]}');

  const result = await redis.get("jobs:list:123");

  assert.equal(result, '{"jobs":[]}');
});

test("fake Redis returns null for a missing key", async () => {
  const { redis } = createFakeRedis();

  const result = await redis.get("missing:key");

  assert.equal(result, null);
});

test("fake Redis deletes a specific key", async () => {
  const { redis } = createFakeRedis();

  await redis.set("jobs:list:123", "data");

  const deletedCount = await redis.del("jobs:list:123");

  assert.equal(deletedCount, 1);
  assert.equal(await redis.get("jobs:list:123"), null);
});

test("fake Redis deletes keys matching a pattern", async () => {
  const { redis } = createFakeRedis();

  await redis.set("jobs:list:123", "first");
  await redis.set("jobs:list:456", "second");
  await redis.set("users:list:123", "third");

  for await (const keys of redis.scanIterator({
    MATCH: "jobs:list:*",
  })) {
    await redis.del(keys);
  }

  assert.equal(await redis.get("jobs:list:123"), null);
  assert.equal(await redis.get("jobs:list:456"), null);
  assert.equal(await redis.get("users:list:123"), "third");
});
