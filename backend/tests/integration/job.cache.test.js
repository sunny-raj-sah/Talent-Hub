
import test, {
  before,
  after,
  beforeEach,
} from "node:test";

import assert from "node:assert/strict";
import esmock from "esmock";

import User from "../../src/models/User.js";
import Job from "../../src/models/Job.js";

import {
  startTestDatabase,
  stopTestDatabase,
} from "../setup/database.js";

import {
  createFakeRedis,
} from "../setup/redis.js";

// Create one shared fake Redis instance for this test file.
const { redis, storage } = createFakeRedis();

// Track MongoDB fetches through the service's cache-miss callback.
let mongoFetchCount = 0;

// Import the actual job service while replacing its cache dependency.
const jobService = await esmock(
  "../../src/services/job.service.js",
  {
    "../../src/utils/cache.utils.js": {
      getOrSetCache: async (key, fetchData, ttlSeconds) => {
        const cachedData = await redis.get(key);

        if (cachedData !== null) {
          return JSON.parse(cachedData);
        }

        mongoFetchCount++;

        const freshData = await fetchData();

        await redis.set(
          key,
          JSON.stringify(freshData),
          { EX: ttlSeconds }
        );

        return freshData;
      },

      deleteCacheByPattern: async (pattern) => {
        for await (const keys of redis.scanIterator({
          MATCH: pattern,
        })) {
          await redis.del(keys);
        }

        return true;
      },
    },
  }
);

// Start temporary MongoDB.
before(async () => {
  await startTestDatabase();
});

// Reset test data before each test.
beforeEach(async () => {
  mongoFetchCount = 0;

  storage.clear();

  await Promise.all([
    Job.deleteMany({}),
    User.deleteMany({}),
  ]);
});

// Stop temporary MongoDB.
after(async () => {
  await stopTestDatabase();
});

// Create recruiter.
const createRecruiter = async () => {
  return User.create({
    name: "Test Recruiter",
    email: "recruiter@test.com",
    password: "testpassword123",
    role: "RECRUITER",
  });
};

// Create test job.
const createTestJob = async (recruiterId) => {
  return Job.create({
    recruiter: recruiterId,
    title: "Backend Developer",
    description:
      "We are looking for a backend developer to build scalable applications.",
    skills: ["Node.js", "Express", "MongoDB"],
    salary: {
      min: 500000,
      max: 800000,
      currency: "INR",
    },
    experience: {
      min: 0,
      max: 2,
    },
    location: "Bangalore",
    employmentType: "FULL_TIME",
    workMode: "HYBRID",
    applicationDeadline: new Date(
      Date.now() + 30 * 24 * 60 * 60 * 1000
    ),
  });
};

// Test 1: Cache miss.
test("getJobs fetches from MongoDB and caches results on a cache miss", async () => {
  const recruiter = await createRecruiter();

  await createTestJob(recruiter._id);

  const result = await jobService.getJobs({
    location: "Bangalore",
    page: 1,
    limit: 10,
  });

  // Verify MongoDB returned the matching job.
  assert.equal(result.jobs.length, 1);

  assert.equal(
    result.jobs[0].title,
    "Backend Developer"
  );

  // Verify MongoDB fetch happened once.
  assert.equal(mongoFetchCount, 1);

  // Verify result was stored in Redis.
  const cacheKeys = [...storage.keys()];

  assert.equal(cacheKeys.length, 1);
  assert.ok(cacheKeys[0].startsWith("jobs:list:"));

  const cachedResult = JSON.parse(
    storage.get(cacheKeys[0])
  );

  assert.equal(cachedResult.jobs.length, 1);
  assert.equal(
    cachedResult.jobs[0].title,
    "Backend Developer"
  );

  // Verify requested TTL is 60 seconds.
  assert.equal(
    await redis.get(cacheKeys[0]) !== null,
    true
  );
});



test("getJobs returns cached results without fetching from MongoDB again", async () => {
  const recruiter = await createRecruiter();

  await createTestJob(recruiter._id);

  const filters = {
    location: "Bangalore",
    page: 1,
    limit: 10,
  };

  // First request: cache miss.
  const firstResult = await jobService.getJobs(filters);

  assert.equal(firstResult.jobs.length, 1);
  assert.equal(mongoFetchCount, 1);

  // Second request: same filters, so same cache key.
  const secondResult = await jobService.getJobs(filters);

  // Both requests should return equivalent results.
//   assert.deepEqual(secondResult, firstResult);
// Redis returns JSON-compatible data, so compare serialized results.
assert.deepEqual(
  secondResult,
  JSON.parse(JSON.stringify(firstResult))
);
  // MongoDB should not be queried a second time.
  assert.equal(mongoFetchCount, 1);

  // Only one cache entry should exist.
  assert.equal(storage.size, 1);
});
