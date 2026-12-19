 
import mongoose from "mongoose";

const { Schema } = mongoose;

const outboxEventSchema = new Schema(
  {
    eventId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    eventType: {
      type: String,
      enum: [
        "APPLICATION_RECEIVED",
        "APPLICATION_STATUS_UPDATED",
      ],
      required: true,
    },

    payload: {
      type: Schema.Types.Mixed,
      required: true,
    },

    status: {
      type: String,
      enum: ["PENDING", "PROCESSING", "PROCESSED"],
      default: "PENDING",
    },

    attempts: {
      type: Number,
      default: 0,
      min: 0,
    },

    lastError: {
      type: String,
      default: "",
    },

    processedAt: {
      type: Date,
      default: null,
    },

    lockedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Supports fetching pending events in creation order.
outboxEventSchema.index({ status: 1, createdAt: 1 });

const OutboxEvent = mongoose.model(
  "OutboxEvent",
  outboxEventSchema
);

export default OutboxEvent;
