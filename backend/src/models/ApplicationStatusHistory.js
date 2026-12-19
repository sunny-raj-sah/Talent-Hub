import mongoose from "mongoose";

const { Schema } = mongoose;

const applicationStatusHistorySchema = new Schema(
  {
    application: {
      type: Schema.Types.ObjectId,
      ref: "Application",
      required: true,
      index: true,
    },

    applicant: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    recruiter: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    job: {
      type: Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },

    previousStatus: {
      type: String,
      enum: ["PENDING", "SHORTLISTED", "REJECTED", "WITHDRAWN"],
      default: null,
    },

    newStatus: {
      type: String,
      enum: ["PENDING", "SHORTLISTED", "REJECTED", "WITHDRAWN"],
      required: true,
    },

    actor: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    actorRole: {
      type: String,
      enum: ["APPLICANT", "RECRUITER"],
      required: true,
    },

    message: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    changedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Fetch an application's history in chronological order.
applicationStatusHistorySchema.index({
  application: 1,
  changedAt: -1,
});

const ApplicationStatusHistory = mongoose.model(
  "ApplicationStatusHistory",
  applicationStatusHistorySchema
);

export default ApplicationStatusHistory;