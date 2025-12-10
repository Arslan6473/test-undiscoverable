const University = require("../../models/university/university");
const HighSchool = require("../../models/highschool/highschool");
const Coach = require("../../models/coach/coach");
const Video = require("../../models/video/video");
const NewsFeed = require("../../models/news feed/newsFeed");
const Player = require("../../models/player/player");
const Profile = require("../../models/profile/profile");

exports.searchUniandSchool = async (req, res) => {
  try {
    const { name } = req.params;

    // Define a regex for partial, case-insensitive matching
    const searchRegex = { $regex: name, $options: "i" };
    // Query both collections in parallel
    const [universities, highSchools] = await Promise.all([
      University.find(
        { universityName: searchRegex },
        { universityName: 1, logoUrl: 1, _id: 1 } // Projection for universities
      ),
      HighSchool.find(
        { schoolName: searchRegex },
        { schoolName: 1, logoUrl: 1, _id: 1 } // Projection for high schools
      ),
    ]);

    // Combine the results and add a `type` field to distinguish them
    const results = [
      ...universities.map((uni) => ({
        id: uni._id,
        name: uni.universityName,
        logoUrl: uni.logoUrl,
        type: "University",
      })),
      ...highSchools.map((school) => ({
        id: school._id,
        name: school.schoolName,
        logoUrl: school.logoUrl,
        type: "High School",
      })),
    ];

    if (results.length === 0) {
      return res.status(404).json({ message: "No matches found" });
    }

    res.status(200).json(results);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error searching database", error: error.message });
  }
};

// Controller Function
exports.searchUniversityByName = async (req, res) => {
  try {
    const { name } = req.params;
    // Use regular expression for partial name matching (case-insensitive)
    const universities = await University.find(
      { universityName: { $regex: name, $options: "i" } }, // Match partially and case-insensitive
      { universityName: 1, logoUrl: 1, _id: 1 } // Projection: Include _id, universityName, and logoURL
    );

    res.status(200).json(universities);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error searching universities", error: error.message });
  }
};

// // Return Name and Logo URL by Full Name
// exports.getNameAndLogo = async (req, res) => {
//     try {
//         const name = req.params.name;
//         const university = await University.findOne({ universityName: name });
//         if (!university) return res.status(404).json({ error: 'University not found' });
//         res.status(200).json({
//             universityName: university.universityName,
//             logoURL: university.logoURL,
//         });
//     } catch (err) {
//         res.status(500).json({ error: 'Failed to get name and logo' });
//     }
// };

// Return Full Record by Full Name
exports.getFullRecordByName = async (req, res) => {
  try {
    const name = req.params.name;
    const university = await University.findOne({ universityName: name });
    if (!university)
      return res.status(404).json({ error: "University not found" });
    res.status(200).json(university);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to get full record" });
  }
};

// Return Random 9 Universities
exports.getRandomUniversities = async (req, res) => {
  try {
    const universities = await University.aggregate([{ $sample: { size: 9 } }]);
    res.status(200).json(universities);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch random universities" });
  }
};

// Create University
exports.createUniversity = async (req, res) => {
  try {
    const newUniversity = new University(req.body);
    await newUniversity.save();
    res.status(201).json(newUniversity);
  } catch (err) {
    res.status(500).json({ error: "Failed to create university" });
  }
};

// Update University
exports.updateUniversity = async (req, res) => {
  try {
    const id = req.params.id;
    const updatedData = req.body;
    const updatedUniversity = await University.findByIdAndUpdate(
      id,
      updatedData,
      { new: true }
    );
    if (!updatedUniversity)
      return res.status(404).json({ error: "University not found" });
    res.status(200).json(updatedUniversity);
  } catch (err) {
    res.status(500).json({ error: "Failed to update university" });
  }
};

// Delete University
exports.deleteUniversity = async (req, res) => {
  try {
    const id = req.params.id;
    const deletedUniversity = await University.findByIdAndDelete(id);
    if (!deletedUniversity)
      return res.status(404).json({ error: "University not found" });
    res.status(200).json({ message: "University deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete university" });
  }
};

// Get University Details with Related Data
exports.getUniversityDetails = async (req, res) => {
  console.log("getUniversityDetails");
  try {
    const { universityName } = req.params;
    console.log("Fetching details for university:", universityName);

    // Fetch the university data
    const university = await University.findOne({
      universityName: universityName,
    });
    console.log("University:", university);
    if (!university) {
      console.log("University not found:", universityName);
      return res.status(404).json({ error: "University not found" });
    }

    const universityObj = university.toObject();
    console.log("University object:", universityObj);

    // Fetch coaches related to this university from the coach collection
    const coaches = await Coach.find(
      {
        $or: [
          { "personalInformation.schoolCollege": universityName },
          { "personalInformation.teamName": universityName },
          { coachProgram: universityName },
        ],
      },
      {
        name: 1,
        "personalInformation.firstName": 1,
        "personalInformation.lastName": 1,
        "personalInformation.position": 1,
        "contactDetail.phone": 1,
        "contactDetail.email": 1,
        phone: 1,
        email: 1,
        coachProgram: 1,
        _id: 1,
      }
    );
    // Format coaches data from the coach collection
    let formattedCoaches = coaches.map((coach) => ({
      id: coach._id,
      name:
        coach.name ||
        `${coach.personalInformation?.firstName || ""} ${
          coach.personalInformation?.lastName || ""
        }`.trim(),
      role: coach.personalInformation?.position || "Coach",
      phone: coach.phone || coach.contactDetail?.phone,
      email: coach.email || coach.contactDetail?.email,
    }));

    // Add university staff as coaches if they exist in the university record
    const universityStaff = [];

    if (universityObj.headCoach) {
      universityStaff.push({
        id: `${universityObj._id}_headCoach`,
        name: universityObj.headCoach,
        role: "HEAD COACH",
        image: null,
      });
    }

    if (universityObj.directorOfOperations) {
      universityStaff.push({
        id: `${universityObj._id}_directorOfOperations`,
        name: universityObj.directorOfOperations,
        role: "DIRECTOR OF OPERATIONS",
        image: null,
      });
    }

    // Use direct access from the JSON object for player personnel director
    if (universityObj.directorOfPlayerPersonnel) {
      universityStaff.push({
        id: `${universityObj._id}_directorOfPlayerPersonnel`,
        name: universityObj.directorOfPlayerPersonnel,
        role: "DIRECTOR OF PLAYER PERSONNEL",
        image: null,
      });
    }
    // Combine coaches from both sources, ensuring no duplicates by name
    const staffNames = new Set(
      universityStaff.map((staff) => staff.name.toLowerCase())
    );

    // Only add coaches that aren't already included as university staff
    const uniqueCoaches = formattedCoaches.filter(
      (coach) => !staffNames.has((coach.name || "").toLowerCase())
    );

    // Merge the two arrays, putting university staff first
    formattedCoaches = [...universityStaff, ...uniqueCoaches];

    // Fetch videos related to this university
    console.log("University ID:", university._id);
    const videos = await Video.find(
      {
        selectedUniversities: { $in: [university._id.toString()] },
      },
      {
        title: 1,
        description: 1,
        type: 1,
        video: 1,
        views: 1,
        createdAt: 1,
        _id: 1,
      }
    )
      .sort({ createdAt: -1 })
      .limit(6);

    // Format videos data
    const formattedVideos = videos.map((video) => ({
      id: video._id,
      title: video.title,
      description: video.description,
      thumbnail: video.video.replace(/\.(mp4|avi|mov|wmv)$/i, ".jpg"), // Assuming thumbnail has same name but jpg extension
      videoUrl: video.video,
      type: video.type,
      views: `${video.views || 0}`,
      date: getTimeAgo(video.createdAt),
    }));

    // Fetch news related to this university
    const news = await NewsFeed.find(
      {
        selectedUniversities: university._id,
      },
      {
        title: 1,
        description: 1,
        banner: 1,
        date: 1,
        slug: 1,
        _id: 1,
      }
    )
      .sort({ date: -1 })
      .limit(5);

    // Format news data
    const formattedNews = news.map((item) => ({
      id: item._id,
      title: item.title,
      description: item.description.substring(0, 100) + "...",
      image: item.banner,
      date: formatDate(item.date),
      slug: item.slug,
    }));

    // Fetch players for this university
    const players = await Player.find({
      $or: [{ university: universityName }, { universityName: universityName }],
    })
      .populate("auth")
      .sort({ lastName: 1 });

    console.log(
      `Found ${players.length} players for university ${universityName}`
    );

    // Fetch all profiles and map them by player ID
    const profiles = await Profile.find({}).populate("coach");

    const profilesMap = profiles.reduce((map, profile) => {
      if (profile.player) {
        map[profile.player.toString()] = profile;
      }
      return map;
    }, {});

    // Format player data for roster with profiles
    const roster = players.map((player) => {
      const playerObj = player.toObject();
      const profile = profilesMap[player._id.toString()];

      return {
        id: player._id,
        name:
          `${player.firstName || ""} ${player.lastName || ""}`.trim() ||
          (player.auth ? `${player.auth.name || ""}` : "Unknown"),
        class: player.classYear || player.class || "N/A",
        position: player.position || "N/A",
        height: player.height || "N/A",
        hometown: player.birthPlace || player.hometown || "N/A",
        jerseyNumber: player.jerseyNumber || "",
        profileImage:
          player.picture || (profile ? profile.profilePicture : null),
        profile: profile || null,
      };
    });

    // Get scheduled games for this university
    const scheduledGames = universityObj.scheduledGames || [];

    // Sort scheduled games by date and time
    const sortedGames = [...scheduledGames].sort((a, b) => {
      // First compare by date
      const dateComparison = new Date(a.date) - new Date(b.date);
      if (dateComparison !== 0) return dateComparison;

      // If dates are the same, compare by time
      return a.time.localeCompare(b.time);
    });

    // Format scheduled games
    const formattedGames = sortedGames.map((game) => ({
      id: game._id,
      homeUniversity: {
        id: game.homeUniversity.id,
        name: game.homeUniversity.name,
      },
      opponentUniversity: {
        id: game.opponentUniversity.id,
        name: game.opponentUniversity.name,
      },
      date: game.date,
      time: game.time,
      formattedDate: formatDate(game.date),
    }));

    // Construct response object with all data
    const universityDetails = {
      ...universityObj,
      coaches: formattedCoaches,
      videos: formattedVideos,
      news: formattedNews,
      roster: roster,
      scheduledGames: formattedGames,
      coachBio: universityObj.coachBio,
    };

    res.status(200).json(universityDetails);
  } catch (error) {
    console.error("Error fetching university details:", error);
    res.status(500).json({
      error: "Failed to fetch university details",
      message: error.message,
    });
  }
};

// Helper function to format date as "DD Month, YYYY"
function formatDate(dateString) {
  const date = new Date(dateString);
  const options = { year: "numeric", month: "long", day: "numeric" };
  return date.toLocaleDateString("en-US", options);
}

// Helper function to get time ago (e.g., "2 weeks ago")
function getTimeAgo(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  const intervals = {
    year: 31536000,
    month: 2592000,
    week: 604800,
    day: 86400,
    hour: 3600,
    minute: 60,
  };

  for (const [unit, seconds] of Object.entries(intervals)) {
    const interval = Math.floor(diffInSeconds / seconds);
    if (interval >= 1) {
      return interval === 1 ? `1 ${unit} ago` : `${interval} ${unit}s ago`;
    }
  }

  return "Just now";
}

exports.getUniversityDetailsById = async (req, res) => {
  try {
    const id = req.params.id;
    const university = await University.findById(id);

    if (!university) {
      return res.status(404).json({ error: "University not found" });
    }

    const universityObj = university.toObject();
    console.log("University object2:", universityObj);

    // Fetch videos related to this university
    const videos = await Video.find(
      {
        selectedUniversities: university._id, // Just use the university's ID
      },
      {
        title: 1,
        description: 1,
        video: 1,
        type: 1,
        views: 1,
        createdAt: 1,
        _id: 1,
      }
    )
      .sort({ createdAt: -1 })
      .limit(6);

    // Format videos data
    const formattedVideos = videos.map((video) => ({
      id: video._id,
      title: video.title,
      description: video.description,
      thumbnail: video.video.replace(/\.(mp4|avi|mov|wmv)$/i, ".jpg"),
      videoUrl: video.video,
      type: video.type,
      views: `${video.views || 0}`,
      date: getTimeAgo(video.createdAt),
    }));

    // Fetch news related to this university
    const news = await NewsFeed.find(
      {
        selectedUniversities: university._id, // Just use the university's ID
      },
      {
        title: 1,
        description: 1,
        banner: 1,
        date: 1,
        slug: 1,
        _id: 1,
      }
    )
      .sort({ date: -1 })
      .limit(5);

    // Format news data
    const formattedNews = news.map((item) => ({
      id: item._id,
      title: item.title,
      description: item.description.substring(0, 100) + "...",
      image: item.banner,
      date: formatDate(item.date),
      slug: item.slug,
    }));

    // Get scheduled games for this university
    const scheduledGames = universityObj.scheduledGames || [];

    // Sort scheduled games by date and time
    const sortedGames = [...scheduledGames].sort((a, b) => {
      // First compare by date
      const dateComparison = new Date(a.date) - new Date(b.date);
      if (dateComparison !== 0) return dateComparison;

      // If dates are the same, compare by time
      return a.time.localeCompare(b.time);
    });

    // Format scheduled games
    const formattedGames = sortedGames.map((game) => ({
      id: game._id,
      homeUniversity: {
        id: game.homeUniversity.id,
        name: game.homeUniversity.name,
      },
      opponentUniversity: {
        id: game.opponentUniversity.id,
        name: game.opponentUniversity.name,
      },
      date: game.date,
      time: game.time,
      formattedDate: formatDate(game.date),
    }));

    // Combine all data
    const universityDetails = {
      ...universityObj,
      videos: formattedVideos,
      news: formattedNews,
      scheduledGames: formattedGames,
    };

    res.status(200).json(universityDetails);
  } catch (error) {
    console.error("Error fetching university details by ID:", error);
    res.status(500).json({
      error: "Failed to fetch university details",
      message: error.message,
    });
  }
};

// Add a new game to the schedule of both universities
exports.addScheduledGame = async (req, res) => {
  try {
    const { homeUniversityId, opponentUniversityId, date, time } = req.body;

    // Validate required fields
    if (!homeUniversityId || !opponentUniversityId || !date || !time) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    // Fetch both universities
    const [homeUniversity, opponentUniversity] = await Promise.all([
      University.findById(homeUniversityId),
      University.findById(opponentUniversityId),
    ]);

    if (!homeUniversity || !opponentUniversity) {
      return res.status(404).json({
        success: false,
        message: "One or both universities not found",
      });
    }

    // Create the game object
    const newGame = {
      homeUniversity: {
        id: homeUniversity._id,
        name: homeUniversity.universityName,
      },
      opponentUniversity: {
        id: opponentUniversity._id,
        name: opponentUniversity.universityName,
      },
      date,
      time,
      createdAt: new Date(),
    };

    // Check for duplicate games or time conflicts in home university
    if (homeUniversity.scheduledGames) {
      const duplicateHomeGame = homeUniversity.scheduledGames.find(
        (game) =>
          ((game.homeUniversity.id.toString() === homeUniversityId &&
            game.opponentUniversity.id.toString() === opponentUniversityId) ||
            (game.homeUniversity.id.toString() === opponentUniversityId &&
              game.opponentUniversity.id.toString() === homeUniversityId)) &&
          game.date === date
      );

      if (duplicateHomeGame) {
        return res.status(400).json({
          success: false,
          message: "These teams already have a scheduled game on this date",
        });
      }

      const timeClashHome = homeUniversity.scheduledGames.find(
        (game) =>
          game.homeUniversity.id.toString() === homeUniversityId &&
          game.date === date &&
          game.time === time
      );

      if (timeClashHome) {
        return res.status(400).json({
          success: false,
          message:
            "The home university already has a game scheduled at this time",
        });
      }
    }

    // Check for time conflicts in opponent university
    if (opponentUniversity.scheduledGames) {
      const timeClashOpponent = opponentUniversity.scheduledGames.find(
        (game) =>
          game.homeUniversity.id.toString() === opponentUniversityId &&
          game.date === date &&
          game.time === time
      );

      if (timeClashOpponent) {
        return res.status(400).json({
          success: false,
          message:
            "The opponent university already has a game scheduled at this time",
        });
      }
    }

    // Add the game to both universities
    if (!homeUniversity.scheduledGames) {
      homeUniversity.scheduledGames = [];
    }
    if (!opponentUniversity.scheduledGames) {
      opponentUniversity.scheduledGames = [];
    }

    homeUniversity.scheduledGames.push(newGame);

    // Create a reversed version of the game for the opponent
    const reversedGame = {
      homeUniversity: {
        id: opponentUniversity._id,
        name: opponentUniversity.universityName,
      },
      opponentUniversity: {
        id: homeUniversity._id,
        name: homeUniversity.universityName,
      },
      date,
      time,
      createdAt: new Date(),
    };

    opponentUniversity.scheduledGames.push(reversedGame);

    // Save both universities
    await Promise.all([homeUniversity.save(), opponentUniversity.save()]);

    res.status(201).json({
      success: true,
      message: "Game scheduled successfully",
      game: newGame,
    });
  } catch (error) {
    console.error("Error adding scheduled game:", error);
    res.status(500).json({
      success: false,
      message: "Failed to schedule game",
      error: error.message,
    });
  }
};

// Remove a game from the schedule of both universities
exports.removeScheduledGame = async (req, res) => {
  try {
    const { homeUniversityId, opponentUniversityId, gameId } = req.body;

    // Validate required fields
    if (!homeUniversityId || !opponentUniversityId) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    // Fetch both universities
    const [homeUniversity, opponentUniversity] = await Promise.all([
      University.findById(homeUniversityId),
      University.findById(opponentUniversityId),
    ]);

    if (!homeUniversity || !opponentUniversity) {
      return res.status(404).json({
        success: false,
        message: "One or both universities not found",
      });
    }

    // Find and remove the game from the home university
    if (
      homeUniversity.scheduledGames &&
      homeUniversity.scheduledGames.length > 0
    ) {
      if (gameId) {
        // Remove by ID if provided
        homeUniversity.scheduledGames = homeUniversity.scheduledGames.filter(
          (game) => game._id.toString() !== gameId
        );
      } else {
        // Remove by matching universities
        homeUniversity.scheduledGames = homeUniversity.scheduledGames.filter(
          (game) =>
            !(
              game.homeUniversity.id.toString() === homeUniversityId &&
              game.opponentUniversity.id.toString() === opponentUniversityId
            )
        );
      }
    }

    // Find and remove the game from the opponent university
    if (
      opponentUniversity.scheduledGames &&
      opponentUniversity.scheduledGames.length > 0
    ) {
      if (gameId) {
        // We can't use the same gameId for the opponent's version of the game
        // Instead, filter by matching the universities in reverse
        opponentUniversity.scheduledGames =
          opponentUniversity.scheduledGames.filter(
            (game) =>
              !(
                game.homeUniversity.id.toString() === opponentUniversityId &&
                game.opponentUniversity.id.toString() === homeUniversityId
              )
          );
      } else {
        opponentUniversity.scheduledGames =
          opponentUniversity.scheduledGames.filter(
            (game) =>
              !(
                game.homeUniversity.id.toString() === opponentUniversityId &&
                game.opponentUniversity.id.toString() === homeUniversityId
              )
          );
      }
    }

    // Save both universities
    await Promise.all([homeUniversity.save(), opponentUniversity.save()]);

    res.status(200).json({
      success: true,
      message: "Game removed from schedule successfully",
    });
  } catch (error) {
    console.error("Error removing scheduled game:", error);
    res.status(500).json({
      success: false,
      message: "Failed to remove game from schedule",
      error: error.message,
    });
  }
};

// Get all scheduled games for a university
exports.getScheduledGames = async (req, res) => {
  try {
    const { universityId } = req.params;

    const university = await University.findById(universityId);
    if (!university) {
      return res.status(404).json({
        success: false,
        message: "University not found",
      });
    }

    // Return the scheduled games
    res.status(200).json({
      success: true,
      scheduledGames: university.scheduledGames || [],
    });
  } catch (error) {
    console.error("Error getting scheduled games:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get scheduled games",
      error: error.message,
    });
  }
};
