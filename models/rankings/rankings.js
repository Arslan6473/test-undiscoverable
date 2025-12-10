// models/rankedPlayer.js

const mongoose = require("mongoose");

const rankedPlayerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    position: {
      type: String,
      trim: true,
    },
    height: {
      type: String,
      trim: true,
    },
    weight: {
      type: String,
      trim: true,
    },
    class: {
      type: String,
      trim: true,
    },
    location: {
      type: String,
      trim: true,
    },
    universityName: {
      type: String,
      trim: true,
    },
    ranking: {
      type: Number,
      required: true,
    },
    img: {
      type: String,
      trim: true,
    },
    auth: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "auth",
    },
  },
  {
    timestamps: true,
  }
);

// Add non-unique index for ranking within class for faster queries
rankedPlayerSchema.index({ ranking: 1, class: 1 }, { unique: false });

// Make player name unique within a class and university combination
rankedPlayerSchema.index(
  { name: 1, class: 1, universityName: 1 },
  { unique: true }
);

const RankedPlayer = mongoose.model("RankedPlayer", rankedPlayerSchema);

module.exports = RankedPlayer;
