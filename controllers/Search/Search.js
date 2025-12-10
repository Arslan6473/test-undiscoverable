const authmodel = require("../../models/auth/auth");
const newsfeed = require("../../models/news feed/newsFeed");
const profileModel = require("../../models/profile/profile");
const universityModel = require("../../models/university/university");
const videomodel = require("../../models/video/video");

module.exports.Search = async (req, res) => {
  const { q } = req.query;

  if (!q) {
    return res.status(400).json({ message: "Search query is required" });
  }

  try {
    // Search NewsFeed
    const newsFeedResults = await newsfeed.find({
      $or: [
        { title: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
      ],
    });
    const matchedUsers = await authmodel.find(
      { name: { $regex: q, $options: "i" } },
      { _id: 1 }
    );

    const userIds = matchedUsers.map((user) => user._id);
    const videoResults = await videomodel.find({
      $or: [
        { title: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
        { featuredPlayer: { $in: userIds } },
      ],
    });

    // Search Universities
    const universityResults = await universityModel.find({
      universityName: { $regex: q, $options: "i" },
    });

    // Search Auths with role 'player'
    const authResults = await authmodel.find({
      $and: [{ name: { $regex: q, $options: "i" } }, { role: "player" }],
    });

    const authIds = authResults.map((user) => user._id);

    // Find Profiles linked to Auths
    const profiles = await profileModel
      .find({ auth: authIds })
      .populate({
        path: "player",
        populate: {
          path: "institute",
          model: "university",
        },
      })
      .populate("auth")
      .populate("coach");

    // Merge profile data into corresponding auth results
    const authWithProfiles = authResults.map((auth) => {
      const matchingProfile = profiles.find(
        (profile) => profile.auth._id.toString() === auth._id.toString()
      );

      return {
        ...auth.toObject(),
        profile: matchingProfile ? matchingProfile : null,
      };
    });

    const combinedResults = {
      videoResults: videoResults,
      newsFeeds: newsFeedResults,
      universities: universityResults,
      auths: authWithProfiles,
    };

    if (
      combinedResults.newsFeeds.length === 0 &&
      combinedResults.universities.length === 0 &&
      combinedResults.auths.length === 0
    ) {
      return res.status(200).json({ message: "No results found" });
    }

    return res.status(200).json(combinedResults);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};
