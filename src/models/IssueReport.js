// Defines how issues are stored.

const mongoose = require("mongoose");

const issueReportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: [true, "Issue title is required"],
      trim: true,
      minlength: [5, "Title must contain at least 5 characters"],
      maxlength: [150, "Title cannot exceed 150 characters"],
    },

    description: {
      type: String,
      required: [true, "Issue description is required"],
      trim: true,
      minlength: [10, "Description must contain at least 10 characters"],
      maxlength: [3000, "Description cannot exceed 3000 characters"],
    },

    apiType: {
      type: String,
      required: [true, "API type is required"],
      enum: ["sms", "whatsapp", "email", "otp", "general"],
      index: true,
    },

    category: {
      type: String,
      required: [true, "Issue category is required"],
      enum: [
        "authentication",
        "template",
        "delivery",
        "webhook",
        "configuration",
        "billing",
        "other",
      ],
      index: true,
    },

    severity: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
      index: true,
    },

    environment: {
      type: String,
      enum: ["dev", "prod"],
      default: "dev",
    },

    errorCode: {
      type: String,
      trim: true,
      default: "",
    },

    errorMessage: {
      type: String,
      trim: true,
      default: "",
      maxlength: [2000, "Error message cannot exceed 2000 characters"],
    },

    status: {
      type: String,
      enum: ["open", "under-review", "resolved"],
      default: "open",
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("IssueReport", issueReportSchema);