// controllers/rankedPlayerController.js

const RankedPlayer = require("../../models/rankings/rankings");

// Get all ranked players with optional class and university filters
exports.getAllRankedPlayers = async (req, res) => {
  try {
    const { class: playerClass, university, page = 1, limit = 10 } = req.query;
    const query = {};

    // Apply filters if provided
    if (playerClass) query.class = playerClass;
    if (university) query.universityName = university;

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Get total count for pagination
    const total = await RankedPlayer.countDocuments(query);

    // Get filtered and paginated players
    const rankedPlayers = await RankedPlayer.find(query)
      .sort({ ranking: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    return res.status(200).json({
      success: true,
      rankedPlayers,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit)),
      },
      message: "Ranked players fetched successfully",
    });
  } catch (error) {
    console.error("Error fetching ranked players:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch ranked players",
      error: error.message,
    });
  }
};

// Get unique class-university combinations that have rankings
exports.getClassUniversityCombinations = async (req, res) => {
  try {
    // Get distinct combinations of class and university where rankings exist
    const combinations = await RankedPlayer.aggregate([
      {
        $group: {
          _id: { class: "$class", university: "$universityName" },
          count: { $sum: 1 },
        },
      },
      {
        $match: {
          "_id.class": { $ne: null },
          "_id.university": { $ne: null, $ne: "" },
        },
      },
      {
        $project: {
          _id: 0,
          class: "$_id.class",
          university: "$_id.university",
          count: 1,
        },
      },
      { $sort: { class: 1, university: 1 } },
    ]);

    return res.status(200).json({
      success: true,
      combinations,
      message: "Class-university combinations fetched successfully",
    });
  } catch (error) {
    console.error("Error fetching class-university combinations:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch class-university combinations",
      error: error.message,
    });
  }
};

// Get a single ranked player
exports.getRankedPlayer = async (req, res) => {
  try {
    const { id } = req.params;

    const rankedPlayer = await RankedPlayer.findById(id);
    if (!rankedPlayer) {
      return res.status(404).json({
        success: false,
        message: "Ranked player not found",
      });
    }

    return res.status(200).json({
      success: true,
      rankedPlayer,
      message: "Ranked player fetched successfully",
    });
  } catch (error) {
    console.error("Error fetching ranked player:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch ranked player",
      error: error.message,
    });
  }
};

// Create a new ranked player
exports.createRankedPlayer = async (req, res) => {
  try {
    const {
      name,
      position,
      height,
      weight,
      class: playerClass,
      location,
      universityName,
      ranking,
      img,
      auth,
    } = req.body;

    // Validate required fields
    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Name is required",
      });
    }

    if (!ranking) {
      return res.status(400).json({
        success: false,
        message: "Ranking is required",
      });
    }

    if (!playerClass) {
      return res.status(400).json({
        success: false,
        message: "Class year is required",
      });
    }

    // Check if the player already exists in this class and university
    const existingPlayer = await RankedPlayer.findOne({
      name: name,
      class: playerClass,
      universityName: universityName,
    });

    if (existingPlayer) {
      return res.status(400).json({
        success: false,
        message: `Player '${name}' already exists in ${universityName} Class of ${playerClass}`,
      });
    }

    // Create the ranked player - no need to check for duplicate rankings
    // as multiple players can have the same ranking within a class
    const rankedPlayer = await new RankedPlayer({
      name,
      position,
      height,
      weight,
      class: playerClass,
      location,
      universityName,
      ranking: parseInt(ranking),
      img,
      auth,
    }).save();

    return res.status(201).json({
      success: true,
      rankedPlayer,
      message: "Ranked player created successfully",
    });
  } catch (error) {
    console.error("Error creating ranked player:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create ranked player",
      error: error.message,
    });
  }
};

// Update a ranked player
exports.updateRankedPlayer = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      position,
      height,
      weight,
      class: playerClass,
      location,
      universityName,
      ranking,
      img,
      auth,
    } = req.body;

    // Find the player
    const rankedPlayer = await RankedPlayer.findById(id);
    if (!rankedPlayer) {
      return res.status(404).json({
        success: false,
        message: "Ranked player not found",
      });
    }

    // If name, class, or university is changing, check for duplicates
    if (
      (name && name !== rankedPlayer.name) ||
      (playerClass && playerClass !== rankedPlayer.class) ||
      (universityName && universityName !== rankedPlayer.universityName)
    ) {
      const existingPlayer = await RankedPlayer.findOne({
        name: name || rankedPlayer.name,
        class: playerClass || rankedPlayer.class,
        universityName: universityName || rankedPlayer.universityName,
        _id: { $ne: id }, // Exclude current player
      });

      if (existingPlayer) {
        const university = universityName || rankedPlayer.universityName;
        const classYear = playerClass || rankedPlayer.class;
        return res.status(400).json({
          success: false,
          message: `Player '${
            name || rankedPlayer.name
          }' already exists in ${university} Class of ${classYear}`,
        });
      }
    }

    // Update the player - no need to adjust other players' rankings
    // since multiple players can have the same ranking within a class
    rankedPlayer.name = name || rankedPlayer.name;
    rankedPlayer.position = position || rankedPlayer.position;
    rankedPlayer.height = height || rankedPlayer.height;
    rankedPlayer.weight = weight || rankedPlayer.weight;
    rankedPlayer.class = playerClass || rankedPlayer.class;
    rankedPlayer.location = location || rankedPlayer.location;
    rankedPlayer.universityName = universityName || rankedPlayer.universityName;
    rankedPlayer.ranking = parseInt(ranking) || rankedPlayer.ranking;
    rankedPlayer.img = img || rankedPlayer.img;
    rankedPlayer.auth = auth || rankedPlayer.auth;
    await rankedPlayer.save();

    return res.status(200).json({
      success: true,
      rankedPlayer,
      message: "Ranked player updated successfully",
    });
  } catch (error) {
    console.error("Error updating ranked player:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update ranked player",
      error: error.message,
    });
  }
};

// Delete a ranked player
exports.deleteRankedPlayer = async (req, res) => {
  try {
    const { id } = req.params;

    // Find the player
    const rankedPlayer = await RankedPlayer.findById(id);
    if (!rankedPlayer) {
      return res.status(404).json({
        success: false,
        message: "Ranked player not found",
      });
    }

    const deletedRanking = rankedPlayer.ranking;

    // Delete the player
    await RankedPlayer.findByIdAndDelete(id);

    // Adjust rankings for remaining players
    await RankedPlayer.updateMany(
      { ranking: { $gt: deletedRanking } },
      { $inc: { ranking: -1 } }
    );

    return res.status(200).json({
      success: true,
      message: "Ranked player deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting ranked player:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete ranked player",
      error: error.message,
    });
  }
};

// Bulk update rankings
exports.bulkUpdateRankings = async (req, res) => {
  try {
    const { updates } = req.body;

    if (!updates || !Array.isArray(updates)) {
      return res.status(400).json({
        success: false,
        message: "Updates array is required",
      });
    }

    // Process each update in sequence
    for (const update of updates) {
      const { id, ranking } = update;

      if (!id || !ranking) {
        continue; // Skip invalid updates
      }

      // Find the player
      const rankedPlayer = await RankedPlayer.findById(id);
      if (!rankedPlayer) {
        continue; // Skip if player not found
      }

      const oldRanking = rankedPlayer.ranking;
      const newRanking = parseInt(ranking);

      // Skip if ranking hasn't changed
      if (newRanking === oldRanking) {
        continue;
      }

      // Update the player's ranking
      rankedPlayer.ranking = newRanking;
      await rankedPlayer.save();
    }

    // Re-fetch all players to get the updated list
    const rankedPlayers = await RankedPlayer.find().sort({ ranking: 1 });

    return res.status(200).json({
      success: true,
      rankedPlayers,
      message: "Rankings updated successfully",
    });
  } catch (error) {
    console.error("Error updating rankings:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update rankings",
      error: error.message,
    });
  }
};

module.exports.getPlayersRanked = async (req, res) => {
  try {
    const playerModel = require("../../models/player/player");
    const profileModel = require("../../models/profile/profile");
    let players = await playerModel
      .find({})
      .sort({ createdAt: -1 })
      .populate("auth")
      .populate("institute");

    // Only include required fields
    let filteredPlayers = players.map((player) => {
      return {
        name: player.auth?.name || "",
        img: player.picture || "",
        location: player.location || "",
        position: player.position || "",
        height: player.height || "",
        weight: player.weight || "",
        class: player.class || "",
        universityName: player.universityName || "",
        auth: player.auth._id || "",
      };
    });

    return res.status(200).json({
      players: filteredPlayers,
    });
  } catch (e) {
    console.log("e", e);
    return res.status(500).json({
      error: "Server error. Please retry.",
    });
  }
};
