const mongoose = require("mongoose");

// Coach Schema
const CoachSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
      default: "",
    },
    coachType: {
      type: String,
      required: true,
      enum: [
        "Head Coach",
        "Assistant Coach",
        "Skills Coach",
        "Strength Coach",
        "Defensive Coach",
        "Offensive Coach",
      ],
    },
    ageGroup: {
      type: String,
      required: true,
    },
  },
  { _id: true }
);

// Player Schema
const PlayerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
      default: "",
    },
    cityState: {
      type: String,
      required: true,
      trim: true,
    },
    position: {
      type: String,
      required: true,
      enum: [
        "Point Guard",
        "Shooting Guard",
        "Small Forward",
        "Power Forward",
        "Center",
      ],
    },
    height: {
      type: String,
      required: true,
    },
    year: {
      type: String,
      required: true,
    },
  },
  { _id: true }
);

// Team Schema
const TeamSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    image: {
      type: String,
      default: "",
    },
    roster: [PlayerSchema],
  },
  { _id: true }
);

// Game Team Schema (for schedule)
const GameTeamSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
      default: "",
    },
  },
  { _id: false }
);

// Game Schedule Schema
const GameScheduleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    date: {
      type: Date,
      required: true,
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    startTime: {
      type: String,
      required: true,
    },
    endTime: {
      type: String,
      required: true,
    },
    ageGroup: {
      type: String,
      required: true,
    },
    team1: GameTeamSchema,
    team2: GameTeamSchema,
  },
  { _id: true }
);

// Social Media Schema
const SocialMediaSchema = new mongoose.Schema(
  {
    facebook: {
      type: String,
      default: "",
    },
    twitter: {
      type: String,
      default: "",
    },
    instagram: {
      type: String,
      default: "",
    },
    youtube: {
      type: String,
      default: "",
    },
  },
  { _id: false }
);

// Main Program Schema
const ProgramSchema = new mongoose.Schema(
  {
    // Basic Program Information
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    programImage: {
      type: String,
      default: "",
    },
    about: {
      type: String,
      required: true,
      maxlength: 2000,
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    timingStart: {
      type: String,
      required: true,
    },
    timingEnd: {
      type: String,
      required: true,
    },
    phoneNumber: {
      type: String,
      required: true,
      trim: true,
    },

    // Social Media Links
    socialMedia: SocialMediaSchema,

    // Program Staff
    coaches: [CoachSchema],

    // Program Teams
    teams: [TeamSchema],

    // Game Schedule
    gameSchedule: [GameScheduleSchema],

    // Program Status
    status: {
      type: String,
      enum: ["Active", "Inactive", "Draft"],
      default: "Active",
    },

    // Program Director (who created this program)
    programDirector: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "auth",
      required: false,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "admins",
      required: false,
    },

    // Metadata
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for better performance
ProgramSchema.index({ programDirector: 1 });
ProgramSchema.index({ status: 1 });
ProgramSchema.index({ location: 1 });
ProgramSchema.index({ createdAt: -1 });

// Pre-save middleware to update the updatedAt field
ProgramSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

// Instance methods
ProgramSchema.methods.getTotalPlayers = function () {
  return this.teams.reduce((total, team) => total + team.roster.length, 0);
};

ProgramSchema.methods.getTotalCoaches = function () {
  return this.coaches.length;
};

ProgramSchema.methods.getTotalGames = function () {
  return this.gameSchedule.length;
};

ProgramSchema.methods.getUpcomingGames = function () {
  const now = new Date();
  return this.gameSchedule.filter((game) => new Date(game.date) > now);
};

// Static methods
ProgramSchema.statics.findByDirector = function (directorId) {
  return this.find({ programDirector: directorId });
};

ProgramSchema.statics.findActivePrograms = function () {
  return this.find({ status: "Active" });
};

ProgramSchema.statics.findByLocation = function (location) {
  return this.find({ location: new RegExp(location, "i") });
};

module.exports = mongoose.model("Program", ProgramSchema);
