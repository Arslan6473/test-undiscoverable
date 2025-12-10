const authmodel = require("../../models/auth/auth");
const coachmodel = require("../../models/coach/coach");
const Coach = require("../../models/coach/coach"); // Update with the correct path to your Coach model
const playerModel = require("../../models/player/player");
const videomodel = require("../../models/video/video");

module.exports.createCoachProfile = async (req, res) => {
  try {
    const coachData = req.body;
    console.log(coachData, "DATA");

    // Extract coachId from request body
    const coachId = coachData.auth;

    // Find the auth document by coachId
    const authData = await authmodel.findById(coachId);

    if (!authData) {
      return res.status(404).json({
        success: false,
        message: "Auth data not found for the given coach ID",
      });
    }

    // Update isProfileComplete to true
    authData.is_profile_complete = true;

    // Save the updated auth document
    await authData.save();

    // Create a new coach profile
    const newCoach = new Coach(coachData);
    await newCoach.save();

    // Respond with success
    res.status(201).json({
      success: true,
      data: newCoach,
      message: "Coach profile created successfully",
    });
  } catch (error) {
    console.error("Error creating coach profile:", error.message);
    res
      .status(500)
      .json({ success: false, message: "Server error, please try again" });
  }
};

module.exports.updateCoachProfile = async (req, res) => {
  try {
    const { id } = req.params;
    const coachData = req.body;

    // Find the coach profile by auth ID
    const existingCoach = await Coach.findOne({ auth: id });

    if (!existingCoach) {
      return res.status(404).json({
        success: false,
        message: "Coach profile not found",
      });
    }

    // Update the coach profile
    Object.keys(coachData).forEach((key) => {
      if (key !== "_id" && key !== "auth") {
        existingCoach[key] = coachData[key];
      }
    });

    // Save the updated coach profile
    await existingCoach.save();

    // Respond with success
    res.status(200).json({
      success: true,
      data: existingCoach,
      message: "Coach profile updated successfully",
    });
  } catch (error) {
    console.error("Error updating coach profile:", error.message);
    res
      .status(500)
      .json({ success: false, message: "Server error, please try again" });
  }
};

module.exports.getCoachProfile = async (req, res) => {
  const { id } = req.params;
  try {
    // Fetch coach profile with necessary populated fields
    let coachProfilePromise = await coachmodel
      .findOne({ auth: id })
      .populate("auth");

    // Fetch all players associated with this coach
    let playersUnderCoachPromise = playerModel
      .find({ coach: id })
      .populate("institute")
      .populate("auth");

    // Fetch videos featuring teams coached by this coach
    let videoDataPromise = videomodel.find({ featuredCoach: id });

    // Wait for all promises to resolve
    let [coachProfile, playersUnderCoach, teams, videoData, newsFeedData] =
      await Promise.all([
        coachProfilePromise,
        playersUnderCoachPromise,
        videoDataPromise,
      ]);

    if (!coachProfile) {
      return res.status(404).json({
        error: "Coach profile not found",
      });
    }

    // Calculate overall stats for the coach (e.g., total games coached, total wins, etc.)
    let overallStats = {
      gamesCoached: 0,
      wins: 0,
      losses: 0,
      draws: 0,
    };

    // Example stats aggregation (assuming `coachProfile.stats` contains relevant data)
    if (coachProfile.stats && coachProfile.stats.length > 0) {
      coachProfile.stats.forEach((stat) => {
        overallStats.gamesCoached += stat.gamesCoached || 0;
        overallStats.wins += stat.wins || 0;
        overallStats.losses += stat.losses || 0;
        overallStats.draws += stat.draws || 0;
      });
    }

    // Append overall stats to the coach profile
    let newCoachProfile = {
      ...coachProfile.toObject(),
      videoData,
      newsFeedData,
      overallStats,
    };

    return res.status(200).json({
      coachProfile: newCoachProfile,
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({
      error: "Server error. Please retry.",
    });
  }
};
