const mongoose = require('mongoose');

const HighSchoolSchema = mongoose.Schema({
    schoolName: { type: String, required: true, unique: true },
    team: String, // Team name equivalent
    logoURL: String,
});

const HighSchool = mongoose.model('HighSchool', HighSchoolSchema);
module.exports = HighSchool;
