const profileModel = require("../../models/profile/profile");
const universityModel = require("../../models/university/university");
const playerModel = require("../../models/player/player");
const videoModel = require("../../models/video/video");
const newsFeedModel = require("../../models/news feed/newsFeed");

// module.exports.getPlayers = async (req, res) => {
//   try {
//     let query = { is_shown: 1 };

//     // Fetch players with populated auth
//     let players = await playerModel.find(query).populate("institute").populate("auth");

//     // Filter by name manually after populating `auth`
//     if (req.query.name) {
//       const searchName = req.query.name.toLowerCase();
//       players = players.filter(player =>
//         player.auth?.name?.toLowerCase().includes(searchName)
//       );
//     }

//     let profiles = await profileModel.find({});
//     let videos = await videoModel.find({});
//     let news = await newsFeedModel.find({});

//     let profileMap = new Map();
//     profiles.forEach((profile) => {
//       profileMap.set(profile.auth.toString(), profile);
//     });

//     players = players.map((player) => {
//       const playerAuthId = player.auth._id.toString();
//       if (profileMap.has(playerAuthId)) {
//         player = player.toObject();
//         player.offers = profileMap.get(playerAuthId).offers || [];
//       } else {
//         player.offers = [];
//       }
//       return player;
//     });

//     return res.status(200).json({
//       players,
//       videos,
//       news,
//     });
//   } catch (e) {
//     console.log(e.message);
//     return res.status(500).json({
//       error: "Server error. Please retry.",
//     });
//   }
// };

module.exports.getPlayers = async (req, res) => {
  try {
    let query = { is_shown: 1 };

    // Fetch players with populated auth
    let players = await playerModel
      .find(query)
      .sort({ createdAt: -1 })
      .populate("auth");

    // Debug: Check if Kane Brown's player record exists
    console.log(`Total players found with is_shown: 1: ${players.length}`);
    const kaneBrownPlayer = players.find((p) =>
      p.auth?.name?.toLowerCase().includes("kane brown")
    );
    if (kaneBrownPlayer) {
      console.log(`Kane Brown found in players:`, {
        name: kaneBrownPlayer.auth?.name,
        authId: kaneBrownPlayer.auth?._id,
        is_shown: kaneBrownPlayer.is_shown,
      });
    } else {
      console.log(`Kane Brown NOT found in players list`);
    }

    // Filter by name manually after populating `auth`
    if (req.query.name) {
      const searchName = req.query.name.toLowerCase();
      players = players.filter((player) =>
        player.auth?.name?.toLowerCase().includes(searchName)
      );
    }

    // ✅ Extract unique university names from players
    const universityNames = [
      ...new Set(players.map((p) => p.universityName).filter(Boolean)),
    ];

    // ✅ Fetch university data based on `universityName` (string)
    const universities = await universityModel.find({
      universityName: { $in: universityNames },
    });

    // ✅ Create a map for quick lookup of university details
    const universityMap = universities.reduce((map, uni) => {
      map[uni.universityName] = uni;
      return map;
    }, {});

    // Fetch additional data - OPTIMIZED
    // Only fetch profiles for players we have
    const playerAuthIds = players.map((p) => p.auth?._id).filter(Boolean);
    let profiles = await profileModel
      .find({
        auth: { $in: playerAuthIds },
      })
      .sort({ createdAt: -1 });

    let videos = await videoModel
      .find({ isTrending: true })
      .sort({ createdAt: -1 })
      .limit(10); // Limit trending videos

    let videos2 = await videoModel
      .find({ isfeatured: true })
      .sort({ createdAt: -1 })
      .limit(10); // Limit featured videos

    let news = await newsFeedModel.find({}).sort({ createdAt: -1 }).limit(10); // Limit news articles

    // ✅ Create a profile map for quick lookup
    let profileMap = new Map();
    profiles.forEach((profile) => {
      const authId = profile.auth.toString();
      profileMap.set(authId, profile);
    });

    // ✅ Fetch all videos for players in a single query - OPTIMIZED
    const authIds = players.map((p) => p.auth?._id).filter(Boolean);
    const videosByAuth = await videoModel
      .find({
        featuredPlayer: { $in: authIds },
      })
      .limit(50); // Limit player videos

    // ✅ Create a video map by `featuredPlayer`
    const videoMap = new Map();
    videosByAuth.forEach((video) => {
      const playerAuthId = video.featuredPlayer.toString();
      if (!videoMap.has(playerAuthId)) videoMap.set(playerAuthId, []);
      videoMap.get(playerAuthId).push(video);
    });

    // ✅ Attach profile "about", written evaluation, profile offers, university, and related videos
    players = players.map((player) => {
      const playerAuthId = player.auth._id.toString();
      player = player.toObject(); // Convert to plain object

      // Get profile data for this player
      const profileData = profileMap.get(playerAuthId);

      // Attach "about" field
      player.about = profileData?.about || "";

      // Attach written evaluation if profile exists
      player.writtenEvaluation = profileData?.writtenEvaluation || [];

      // Attach offers if profile exists
      player.offers = profileData?.offers || [];
      // player.offers = "No offers available";

      // Replace `universityName` (string) with full university object
      player.university = universityMap[player.universityName] || null;

      // Attach related videos (if available)
      player.videos = videoMap.get(playerAuthId) || [];

      return player;
    });

    return res.status(200).json({
      players,
      videos,
      videos2,
      news,
    });
  } catch (e) {
    console.error(e.message);
    return res.status(500).json({
      error: "Server error. Please retry.",
    });
  }
};
