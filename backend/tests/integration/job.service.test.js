
import test, {
  before,
  after,
  beforeEach,
} from "node:test";

import assert from "node:assert/strict";
import esmock from "esmock";

import User from "../../src/models/User.js";
import Job from "../../src/models/Job.js";
import Application from "../../src/models/Application.js";
import Bookmark from "../../src/models/Bookmark.js";


import {
  startTestDatabase,
  stopTestDatabase,
} from "../setup/database.js";

// Track cache invalidation calls.
let invalidatedPatterns = [];

// Import the real job service while mocking only its Redis dependency.
const jobService = await esmock(
  "../../src/services/job.service.js",
  {
    "../../src/utils/cache.utils.js": {
      getOrSetCache: async (key, fetchData) => fetchData(),

      deleteCacheByPattern: async (pattern) => {
        invalidatedPatterns.push(pattern);
        return true;
      },
    },
  }
);

// Start the temporary MongoDB replica set.
before(async () => {
  await startTestDatabase();
});

// Clean test data before each test.
beforeEach(async () => {
  invalidatedPatterns = [];

  await Promise.all([
      Application.deleteMany({}),
    Bookmark.deleteMany({}),
    Job.deleteMany({}),
    User.deleteMany({}),
  ]);
});

// Stop the temporary database.
after(async () => {
  await stopTestDatabase();
});

// Create a recruiter for test cases.
const createRecruiter = async () => {
  return User.create({
    name: "Test Recruiter",
    email: "recruiter@test.com",
    password: "testpassword123",
    role: "RECRUITER",
  });
};

test("createJob saves a job and invalidates public job cache", async () => {
  const recruiter = await createRecruiter();

  const jobData = {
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
  };

  const createdJob = await jobService.createJob(
    recruiter._id,
    jobData
  );

  // Verify the returned job.
  assert.ok(createdJob._id);
  assert.equal(createdJob.title, "Backend Developer");
  assert.equal(
    createdJob.recruiter.toString(),
    recruiter._id.toString()
  );

  // Verify the actual MongoDB document.
  const savedJob = await Job.findById(createdJob._id);

  assert.ok(savedJob);
  assert.equal(savedJob.title, "Backend Developer");
  assert.equal(savedJob.status, "ACTIVE");

  // Verify public job cache invalidation.
  assert.deepEqual(invalidatedPatterns, [
    "jobs:list:*",
  ]);
});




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

test("updateJob updates an active job and invalidates public job cache", async () => {
  const recruiter = await createRecruiter();

  const job = await createTestJob(recruiter._id);

  const updatedData = {
    title: "Senior Backend Developer",
    salary: {
      min: 800000,
      max: 1200000,
      currency: "INR",
    },
  };

  const updatedJob = await jobService.updateJob(
    job._id,
    recruiter._id,
    updatedData
  );

  // Verify returned updated job.
  assert.equal(
    updatedJob.title,
    "Senior Backend Developer"
  );

  assert.equal(updatedJob.salary.min, 800000);
  assert.equal(updatedJob.salary.max, 1200000);

  // Verify changes persisted in MongoDB.
  const savedJob = await Job.findById(job._id);

  assert.equal(
    savedJob.title,
    "Senior Backend Developer"
  );

  assert.equal(savedJob.salary.min, 800000);
  assert.equal(savedJob.salary.max, 1200000);

  // Verify cache invalidation.
  assert.deepEqual(invalidatedPatterns, [
    "jobs:list:*",
  ]);
});

test("updateJob prevents another recruiter from updating the job", async () => {
  const owner = await createRecruiter();

  const anotherRecruiter = await User.create({
    name: "Another Recruiter",
    email: "another@test.com",
    password: "testpassword123",
    role: "RECRUITER",
  });

  const job = await createTestJob(owner._id);

  await assert.rejects(
    jobService.updateJob(
      job._id,
      anotherRecruiter._id,
      {
        title: "Unauthorized Job Update",
      }
    ),
    {
      statusCode: 404,
    }
  );

  // Original job must remain unchanged.
  const savedJob = await Job.findById(job._id);

  assert.equal(savedJob.title, "Backend Developer");

  // Failed update must not invalidate the cache.
  assert.deepEqual(invalidatedPatterns, []);
});


test("archiveJob archives an active job and invalidates public job cache", async () => {
  const recruiter = await createRecruiter();
  const job = await createTestJob(recruiter._id);

  const archivedJob = await jobService.archiveJob(
    job._id,
    recruiter._id
  );

  assert.equal(archivedJob.status, "ARCHIVED");

  const savedJob = await Job.findById(job._id);

  assert.equal(savedJob.status, "ARCHIVED");

  assert.deepEqual(invalidatedPatterns, [
    "jobs:list:*",
  ]);
});

test("archiveJob prevents another recruiter from archiving the job", async () => {
  const owner = await createRecruiter();

  const anotherRecruiter = await User.create({
    name: "Another Recruiter",
    email: "another@test.com",
    password: "testpassword123",
    role: "RECRUITER",
  });

  const job = await createTestJob(owner._id);

  await assert.rejects(
    jobService.archiveJob(job._id, anotherRecruiter._id),
    {
      statusCode: 404,
    }
  );

  const savedJob = await Job.findById(job._id);

  assert.equal(savedJob.status, "ACTIVE");
  assert.deepEqual(invalidatedPatterns, []);
});


test("restoreJob restores an archived job and invalidates public job cache", async () => {
  const recruiter = await createRecruiter();
  const job = await createTestJob(recruiter._id);

  // First archive the job.
  await Job.updateOne(
    { _id: job._id },
    { $set: { status: "ARCHIVED" } }
  );

  const restoredJob = await jobService.restoreJob(
    job._id,
    recruiter._id
  );

  assert.equal(restoredJob.status, "ACTIVE");

  const savedJob = await Job.findById(job._id);

  assert.equal(savedJob.status, "ACTIVE");

  assert.deepEqual(invalidatedPatterns, [
    "jobs:list:*",
  ]);
});

test("restoreJob prevents another recruiter from restoring the job", async () => {
  const owner = await createRecruiter();

  const anotherRecruiter = await User.create({
    name: "Another Recruiter",
    email: "another@test.com",
    password: "testpassword123",
    role: "RECRUITER",
  });

  const job = await createTestJob(owner._id);

  await Job.updateOne(
    { _id: job._id },
    { $set: { status: "ARCHIVED" } }
  );

  await assert.rejects(
    jobService.restoreJob(job._id, anotherRecruiter._id),
    {
      statusCode: 404,
    }
  );

  const savedJob = await Job.findById(job._id);

  assert.equal(savedJob.status, "ARCHIVED");
  assert.deepEqual(invalidatedPatterns, []);
});


test("deleteJob deletes a job, its bookmarks, and invalidates public cache", async () => {
  const recruiter = await createRecruiter();

  const applicant = await User.create({
    name: "Test Applicant",
    email: "applicant@test.com",
    password: "testpassword123",
    role: "APPLICANT",
  });

  const job = await createTestJob(recruiter._id);

  // Create a bookmark for this job.
  await Bookmark.create({
    applicant: applicant._id,
    job: job._id,
  });

  const result = await jobService.deleteJob(
    job._id,
    recruiter._id
  );

  // Verify deletion response.
  assert.equal(
    result.jobId.toString(),
    job._id.toString()
  );

  // Verify job was deleted.
  const deletedJob = await Job.findById(job._id);
  assert.equal(deletedJob, null);

  // Verify associated bookmark was deleted.
  const remainingBookmarks = await Bookmark.countDocuments({
    job: job._id,
  });

  assert.equal(remainingBookmarks, 0);

  // Verify cache invalidation.
  assert.deepEqual(invalidatedPatterns, [
    "jobs:list:*",
  ]);
});

test("deleteJob prevents deleting a job that has an application", async () => {
  const recruiter = await createRecruiter();

  const applicant = await User.create({
    name: "Test Applicant",
    email: "applicant@test.com",
    password: "testpassword123",
    role: "APPLICANT",
  });

  const job = await createTestJob(recruiter._id);

  await Application.create({
    applicant: applicant._id,
    job: job._id,
    recruiter: recruiter._id,
    coverLetter: "I am interested in this position.",
  });

  await assert.rejects(
    jobService.deleteJob(job._id, recruiter._id),
    {
      statusCode: 409,
    }
  );

  // Job must still exist.
  const savedJob = await Job.findById(job._id);
  assert.ok(savedJob);

  // Application must still exist.
  const savedApplication = await Application.findOne({
    job: job._id,
  });

  assert.ok(savedApplication);

  // Failed deletion must not invalidate cache.
  assert.deepEqual(invalidatedPatterns, []);
});