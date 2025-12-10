const mongoose = require("mongoose");
const EmbedLinkSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ["youtube", "vimeo", "hudl"], // Only allow valid platforms
    required: true,
  },
  link: {
    embedLink: { type: String, default: "" }, // Video link
    title: { type: String, default: "" }, // Video title
    description: { type: String, default: "" }, // Video description
  },
  views: {
    type: Number,
    default: 0,
  },
});
const VideoData = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  video: { type: String, required: true }, // Cloudinary Video URL
  createdAt: { type: Date, default: Date.now },
});
const profileSchema = mongoose.Schema(
  {
    auth: {
      type: mongoose.Schema.ObjectId,
      ref: "auth",
    },
    about: {
      type: String,
      // required:true
    },
    coach: {
      name: { type: String },
      email: { type: String },
      phoneNumber: { type: String },
      role: { type: String },
      type: { type: String },
      socialLinks: {
        twitter: { type: String },
        instagram: { type: String },
        facebook: { type: String },
        youtube: { type: String },
      },
    },
    athleticaccomplishments: {
      type: [String],
      default: [""],
    },
    writtenEvaluation: {
      type: [String],
      default: [""],
    },
    socialLinks: {
      type: [{ social_type: String, link: String }],
      // required:true
    },
    player: {
      type: mongoose.Schema.ObjectId,
      ref: "player",
    },
    photos: {
      type: [String],
    },
    stats: {
      gp: {
        type: Number,
        default: 0,
      },
      fg: {
        type: Number,
        default: 0,
      },
      threep: {
        type: Number,
        default: 0,
      },
      ft: {
        type: Number,
        default: 0,
      },
      reb: {
        type: Number,
        default: 0,
      },
      ast: {
        type: Number,
        default: 0,
      },
      blk: {
        type: Number,
        default: 0,
      },
      stl: {
        type: Number,
        default: 0,
      },
      pf: {
        type: Number,
        default: 0,
      },
      to: {
        type: Number,
        default: 0,
      },
      pts: {
        type: Number,
        default: 0,
      },
    },
    offers: {
      type: [
        {
          university: {
            type: String,
          },
          logo: {
            type: String,
          },
          status: {
            type: String,
          },
          date: {
            type: Date,
          },
        },
      ],
    },
    videos: {
      type: mongoose.Schema.ObjectId,
      ref: "video",
    },
    flaggedBy: {
      type: [
        {
          userId: {
            type: mongoose.Schema.ObjectId,
            ref: "auth",
          },
          reason: {
            type: String,
            required: true,
          },
        },
      ],
    },
    embed_links: [EmbedLinkSchema],
    videoData: [VideoData],
    is_shown: {
      type: Number,
      enum: [0, 1],
      default: 0,
    },
    academics: {
      type: [
        {
          gpa: {
            type: String,
            // required: true
          },
          satScore: {
            type: String,
            // required: true
          },
          actScore: {
            type: String,
            // required: true
          },
          ncaaId: {
            type: String,
          },
        },
      ],
    },
  },
  { timestamps: true }
);
profileSchema.index({ auth: 1 });
profileSchema.index({ university: 1 });
profileSchema.index({ player: 1 });
const profileModel = mongoose.model("profile", profileSchema);
module.exports = profileModel;
