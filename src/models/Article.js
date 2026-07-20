// This defines what an article looks like in MongoDB.

const mongoose = require("mongoose");

const articleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    
// A URL slug is the specific, user-readable part of a web address 
// that comes after the domain name. It acts as a unique identifier
//  telling both users and search engines exactly what the page is about
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    content: {
      type: String,
      required: [true, "Content is required"],
      trim: true,
    },

    category: {
      type: String,
      enum: [
        "setup",
        "authentication",
        "template",
        "delivery",
        "webhook",
        "troubleshooting",
        "billing",
        "general",
      ],
      required: [true, "Category is required"],
    },

    apiType: {
      type: String,
      enum: ["sms", "whatsapp", "email", "otp", "general"],
      required: [true, "API type is required"],
    },

    tags: {
      type: [String],
      default: [],
    },

    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Article", articleSchema);