
import mongoose from "mongoose";

const { Schema } = mongoose;

// Evidence-backed skills identified by AI.
const relevantSkillSchema = new Schema(
  {
    skill: {
      type: String,
      required: true,
      trim: true,
    },
    evidence: {
      type: String,
      required: true,
      trim: true,
    },
    relevance: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false }
);

// Requirements matched against applicant information.
const matchingRequirementSchema = new Schema(
  {
    requirement: {
      type: String,
      required: true,
      trim: true,
    },
    evidence: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false }
);

// Requirements that are missing or not sufficiently supported.
const missingRequirementSchema = new Schema(
  {
    requirement: {
      type: String,
      required: true,
      trim: true,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false }
);

// Candidate strengths supported by available information.
const strengthSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    explanation: {
      type: String,
      required: true,
      trim: true,
    },
    evidence: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false }
);

// Points that the recruiter should verify.
const verificationPointSchema = new Schema(
  {
    point: {
      type: String,
      required: true,
      trim: true,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false }
);

// Complete AI-generated analysis.
const insightsSchema = new Schema(
  {
    candidateSummary: {
      type: String,
      required: true,
      trim: true,
    },

    relevantSkills: {
      type: [relevantSkillSchema],
      default: [],
    },

    experienceAnalysis: {
      type: String,
      default: "",
      trim: true,
    },

    matchingRequirements: {
      type: [matchingRequirementSchema],
      default: [],
    },

    missingRequirements: {
      type: [missingRequirementSchema],
      default: [],
    },

    strengths: {
      type: [strengthSchema],
      default: [],
    },

    verificationPoints: {
      type: [verificationPointSchema],
      default: [],
    },
  },
  { _id: false }
);

// Tracks actual changes between two applicant-data snapshots.
const insightChangeSchema = new Schema(
  {
    field: {
      type: String,
      required: true,
      trim: true,
        maxlength: 150,
    },

    changeType: {
      type: String,
      enum: ["ADDED", "MODIFIED", "REMOVED"],
      required: true,
    },

    previousValue: {
      type: Schema.Types.Mixed,
      default: null,
    },

    currentValue: {
      type: Schema.Types.Mixed,
      default: null,
    },

    description: {
      type: String,
      required: true,
      trim: true,
        maxlength: 300,
    },
  },
  { _id: false }
);

// Groups changes from the previous successful snapshot.
const changesSchema = new Schema(
  {
    added: {
      type: [insightChangeSchema],
      default: [],
    },

    modified: {
      type: [insightChangeSchema],
      default: [],
    },

    removed: {
      type: [insightChangeSchema],
      default: [],
    },
  },
  { _id: false }
);

const aiApplicantInsightSchema = new Schema(
  {
    application: {
      type: Schema.Types.ObjectId,
      ref: "Application",
      required: true,
    },

    recruiter: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Tracks the latest generation request.
    status: {
      type: String,
      enum: ["PENDING", "PROCESSING", "COMPLETED", "FAILED"],
      default: "PENDING",
      required: true,
    },

    // The last successfully generated insights.
    // Do not overwrite these when a refresh starts.
    insights: {
      type: insightsSchema,
      default: null,
    },

    // Previous successful applicant/job data snapshot.
    // Replaced only after successful generation.
    sourceSnapshot: {
      type: Schema.Types.Mixed,
      default: null,
    },

    // Changes detected during the latest successful refresh.
    changes: {
      type: changesSchema,
      default: () => ({}),
    },

    requestedAt: {
      type: Date,
      default: Date.now,
    },

    processingStartedAt: {
      type: Date,
      default: null,
    },
processingHeartbeatAt: {
  type: Date,
  default: null,
},
    generatedAt: {
      type: Date,
      default: null,
    },

    lastSuccessfulGeneratedAt: {
      type: Date,
      default: null,
    },

    lastError: {
      type: String,
      default: "",
      trim: true,
      maxlength: 1000,
    },
    // Identifies the latest generation or refresh request.
 // Identifies the latest generation or refresh request.
requestId: {
  type: String,
  required: true,
  trim: true,
  match: [
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    "Invalid AI insights request ID.",
  ],
},
// Identifies the worker attempt currently processing this request.
// Prevents an older worker from overwriting a newer attempt.
processingAttemptId: {
  type: String,
  default: null,
  trim: true,
},
  },
  {
    timestamps: true,
  }
);

// One AI insights document per application.
aiApplicantInsightSchema.index(
  { application: 1 },
  { unique: true }
);

// Supports recruiter-specific insight retrieval.
aiApplicantInsightSchema.index({
  recruiter: 1,
  updatedAt: -1,
});

const AIApplicantInsight = mongoose.model(
  "AIApplicantInsight",
  aiApplicantInsightSchema
);

export default AIApplicantInsight;
