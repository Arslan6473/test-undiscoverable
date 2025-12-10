const mongoose = require("mongoose");

const universitySchema = mongoose.Schema({
  universityName: { type: String, required: true, unique: true },
  logoUrl: String,
  division: String,
  conference: String,
  headCoach: String,
  directorOfOperations: String,
  directorOfPlayerPersonnel: String,
  studentToFacultyRatio: String,
  calendarSystem: String,
  graduationRate: String,
  retentionRate: String,
  teams: String,

  universityBio: { type: String },
  universityAddress: { type: String },
  openingTime: { type: String },
  closingTime: { type: String },
  phoneNumber: { type: String },

  socialLinks: {
    facebook: { type: String },
    twitter: { type: String },
    instagram: { type: String },
    youtube: { type: String },
  },

  scheduledGames: [
    {
      homeUniversity: {
        id: { type: mongoose.Schema.Types.ObjectId, ref: "university" },
        name: { type: String },
      },
      opponentUniversity: {
        id: { type: mongoose.Schema.Types.ObjectId, ref: "university" },
        name: { type: String },
      },
      date: { type: String },
      time: { type: String },
      createdAt: { type: Date, default: Date.now },
    },
  ],
});

const universityModel = mongoose.model("university", universitySchema);
module.exports = universityModel;
