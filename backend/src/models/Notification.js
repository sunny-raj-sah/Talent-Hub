 
import mongoose from "mongoose";

const { Schema } = mongoose;

const notificationSchema = new Schema(
  {
    recipient: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    sender: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    application: {
      type: Schema.Types.ObjectId,
      ref: "Application",
      required: true,
    },

    job: {
      type: Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },

    type: {
      type: String,
      enum: [
        "APPLICATION_RECEIVED",
        "APPLICATION_STATUS_UPDATED",
        "AI_INSIGHTS_REFRESHED",
      ],
      required: true,
    },

    title: {
      type: String,
      trim: true,
      required: true,
      maxlength: 120,
    },

    message: {
      type: String,
      trim: true,
      required: true,
      maxlength: 1000,
    },

    isRead: {
      type: Boolean,
      default: false,
    },

    readAt: {
      type: Date,
      default: null,
    },

    // Unique identifier for preventing duplicate notifications.
    eventId: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
  },
  {
    timestamps: true,
  }
);

// Retrieve a user's notifications in newest-first order.
notificationSchema.index({
  recipient: 1,
  createdAt: -1,
});

// Retrieve unread notifications efficiently.
notificationSchema.index({
  recipient: 1,
  isRead: 1,
  createdAt: -1,
});

const Notification = mongoose.model(
  "Notification",
  notificationSchema
);

export default Notification;
