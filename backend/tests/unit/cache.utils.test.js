 
import test from "node:test";
import assert from "node:assert/strict";

import { createCacheUtils } from "../../src/utils/cache.factory.js";

const createFakeRedis = () => {
  const store = new Map();

  const redis = {
    store,

    async get(key) {
      return store.get(key) ?? null;
    },

    async set(key, value, options) {
      store.set(key, value);
      redis.lastSetOptions = options;
      return "OK";
    },

    async del(keys) {
      const keyList = Array.isArray(keys) ? keys : [keys];

      for (const key of keyList) {
        store.delete(key);
      }

      return keyList.length;
    },

    async *scanIterator({ MATCH }) {
      const escapedPattern = MATCH
        .replace(/[.+^${}()|[\]\\]/g, "\\$&")
        .replace(/\*/g, ".*");

      const regex = new RegExp(`^${escapedPattern}$`);

      const matchingKeys = [...store.keys()].filter((key) =>
        regex.test(key)
      );

      if (matchingKeys.length > 0) {
        yield matchingKeys;
      }
    },
  };

  return redis;
};

test("getCache returns parsed cached data", async () => {
  const redis = createFakeRedis();

  redis.store.set(
    "jobs:list:1",
    JSON.stringify({ jobs: [{ title: "Developer" }] })
  );

  const { getCache } = createCacheUtils(() => redis);

  const result = await getCache("jobs:list:1");

  assert.deepEqual(result, {
    jobs: [{ title: "Developer" }],
  });
});

test("getCache returns null when key does not exist", async () => {
  const redis = createFakeRedis();

  const { getCache } = createCacheUtils(() => redis);

  const result = await getCache("jobs:list:missing");

  assert.equal(result, null);
});

test("setCache stores JSON data with the requested TTL", async () => {
  const redis = createFakeRedis();

  const { setCache } = createCacheUtils(() => redis);

  const result = await setCache(
    "jobs:list:1",
    { total: 5 },
    60
  );

  assert.equal(result, true);

  assert.equal(
    redis.store.get("jobs:list:1"),
    JSON.stringify({ total: 5 })
  );

  assert.deepEqual(redis.lastSetOptions, {
    EX: 60,
  });
});

test("deleteCache removes a specific key", async () => {
  const redis = createFakeRedis();

  redis.store.set("jobs:list:1", JSON.stringify({ total: 5 }));

  const { deleteCache } = createCacheUtils(() => redis);

  const result = await deleteCache("jobs:list:1");

  assert.equal(result, true);
  assert.equal(redis.store.has("jobs:list:1"), false);
});

test("deleteCacheByPattern removes matching keys only", async () => {
  const redis = createFakeRedis();

  redis.store.set("jobs:list:1", "first");
  redis.store.set("jobs:list:2", "second");
  redis.store.set("users:list:1", "user");

  const { deleteCacheByPattern } = createCacheUtils(() => redis);

  const result = await deleteCacheByPattern("jobs:list:*");

  assert.equal(result, true);

  assert.equal(redis.store.has("jobs:list:1"), false);
  assert.equal(redis.store.has("jobs:list:2"), false);
  assert.equal(redis.store.has("users:list:1"), true);
});

test("getOrSetCache returns cached data without fetching again", async () => {
  const redis = createFakeRedis();

  redis.store.set(
    "jobs:list:1",
    JSON.stringify({ total: 3 })
  );

  const { getOrSetCache } = createCacheUtils(() => redis);

  let fetchCount = 0;

  const result = await getOrSetCache("jobs:list:1", async () => {
    fetchCount++;
    return { total: 10 };
  });

  assert.deepEqual(result, { total: 3 });
  assert.equal(fetchCount, 0);
});

test("getOrSetCache fetches and caches data on a cache miss", async () => {
  const redis = createFakeRedis();

  const { getOrSetCache } = createCacheUtils(() => redis);

  let fetchCount = 0;

  const result = await getOrSetCache(
    "jobs:list:1",
    async () => {
      fetchCount++;
      return { total: 10 };
    },
    120
  );

  assert.deepEqual(result, { total: 10 });
  assert.equal(fetchCount, 1);

  assert.equal(
    redis.store.get("jobs:list:1"),
    JSON.stringify({ total: 10 })
  );

  assert.deepEqual(redis.lastSetOptions, {
    EX: 120,
  });
});

test("getOrSetCache still returns fresh data when Redis is unavailable", async () => {
  const { getOrSetCache } = createCacheUtils(() => null);

  let fetchCount = 0;

  const result = await getOrSetCache("jobs:list:1", async () => {
    fetchCount++;
    return { total: 7 };
  });

  assert.deepEqual(result, { total: 7 });
  assert.equal(fetchCount, 1);
});

test("getOrSetCache still returns fresh data when Redis read fails", async () => {
  const redis = createFakeRedis();

  redis.get = async () => {
    throw new Error("Redis read failure");
  };

  const { getOrSetCache } = createCacheUtils(() => redis);

  const result = await getOrSetCache("jobs:list:1", async () => ({
    total: 8,
  }));

  assert.deepEqual(result, { total: 8 });
});

test("getOrSetCache still returns fresh data when Redis write fails", async () => {
  const redis = createFakeRedis();

  redis.set = async () => {
    throw new Error("Redis write failure");
  };

  const { getOrSetCache } = createCacheUtils(() => redis);

  const result = await getOrSetCache("jobs:list:1", async () => ({
    total: 9,
  }));

  assert.deepEqual(result, { total: 9 });
});
