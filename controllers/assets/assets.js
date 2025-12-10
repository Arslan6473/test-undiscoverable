const NewsFeed = require("../../models/news feed/newsFeed");
const Player = require("../../models/player/player");
const Profile = require("../../models/profile/profile");
const Event = require("../../models/events/event");
const Video = require("../../models/video/video");
const Auth = require("../../models/auth/auth");

module.exports.getAssets = async (req, res) => {
  try {
    const newsFeed = await NewsFeed.find({})
      .select("_id image_of_author banner title createdAt")
      .lean();

    const players = await Player.find({})
      .select("_id picture video1 video2 video3 video4 createdAt")
      .populate("auth", "name")
      .lean();

    const profiles = await Profile.find({})
      .select("_id photos createdAt")
      .populate("auth", "name")
      .lean();

    const events = await Event.find({}).select("_id image eventName createdAt").lean();

    const videos = await Video.find({}).select("_id video title createdAt").lean();

    const allAssets = {
      newsFeed: newsFeed
        .map((item) => ({
          id: item._id,
          image_of_author: item.image_of_author,
          banner: item.banner,
          title: item.title,
          createdAt: item.createdAt,
        }))
        .filter((item) => item.image_of_author || item.banner),

      players: players
        .map((player) => {
          const nonNullVideos = [
            player.video1,
            player.video2,
            player.video3,
            player.video4,
          ].filter((video) => video);
          return {
            id: player._id,
            picture: player.picture || null,
            videos: nonNullVideos,
            name: player.auth?.name || "Unknown Player",
            createdAt: player.createdAt,
          };
        })
        .filter((player) => player.picture || player.videos.length > 0),

      profiles: profiles
        .map((profile) => ({
          id: profile._id,
          photos: Array.isArray(profile.photos)
            ? profile.photos.filter((photo) => photo)
            : [],
          name: profile.auth?.name || "Unknown Profile",
          createdAt: profile.createdAt,
        }))
        .filter((profile) => profile.photos.length > 0),

      events: events
        .map((event) => ({
          id: event._id,
          image: event.image,
          title: event.eventName,
          createdAt: event.createdAt,
        }))
        .filter((event) => event.image),

      videos: videos
        .map((video) => ({
          id: video._id,
          video: video.video,
          title: video.title,
          createdAt: video.createdAt,
        }))
        .filter((video) => video.video),
    };

    const stats = {
      newsFeed: {
        total: allAssets.newsFeed.length,
        withAuthorImage: allAssets.newsFeed.filter(
          (item) => item.image_of_author
        ).length,
        withBanner: allAssets.newsFeed.filter((item) => item.banner).length,
      },
      players: {
        total: allAssets.players.length,
        withPicture: allAssets.players.filter((player) => player.picture)
          .length,
        withVideos: allAssets.players.filter(
          (player) => player.videos.length > 0
        ).length,
      },
      profiles: {
        total: allAssets.profiles.length,
        totalPhotos: allAssets.profiles.reduce(
          (sum, profile) => sum + profile.photos.length,
          0
        ),
      },
      events: {
        total: allAssets.events.length,
      },
      videos: {
        total: allAssets.videos.length,
      },
    };

    res.status(200).json({
      success: true,
      message: "All assets fetched successfully",
      stats,
      data: allAssets,
    });
  } catch (error) {
    console.error("Error in getAssets:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch assets",
      error: error.message,
    });
  }
};

module.exports.updateAsset = async (req, res) => {
  try {
    const { id, type, assetType, assetUrl } = req.body;

    console.log("Update Asset Request:", { id, type, assetType, assetUrl });

    if (type === "newsFeed") {
      const asset = await NewsFeed.findByIdAndUpdate(id, {
        [assetType]: assetUrl,
      });
    } else if (type === "players") {
      console.log("Updating player with data:", { [assetType]: assetUrl });

      const result = await Player.updateOne(
        { _id: id },
        { [assetType]: assetUrl }
      );

      if (result.matchedCount === 0) {
        return res.status(404).json({
          success: false,
          message: "Player not found",
        });
      }

      if (result.modifiedCount === 0) {
        return res.status(400).json({
          success: false,
          message: "No changes made to the player",
        });
      }

      console.log(
        "Player updated successfully. Modified count:",
        result.modifiedCount
      );
    } else if (type === "profiles") {
      const asset = await Profile.findByIdAndUpdate(id, {
        [assetType]: assetUrl,
      });
    } else if (type === "events") {
      const asset = await Event.findByIdAndUpdate(id, {
        [assetType]: assetUrl,
      });
    } else if (type === "videos") {
      const asset = await Video.findByIdAndUpdate(id, {
        [assetType]: assetUrl,
      });
    }

    res.status(200).json({
      success: true,
      message: "Asset updated successfully",
    });
  } catch (error) {
    console.error("Error in updateAsset:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update asset",
      error: error.message,
    });
  }
};

module.exports.deleteAsset = async (req, res) => {
  try {
    const { id, type, assetType } = req.body;
    if (type === "newsFeed") {
      await NewsFeed.findByIdAndUpdate(id, { $unset: { [assetType]: "" } });
    } else if (type === "players") {
      await Player.findByIdAndUpdate(id, { $unset: { [assetType]: "" } });
    } else if (type === "profiles") {
      await Profile.findByIdAndUpdate(id, { $unset: { [assetType]: "" } });
    } else if (type === "events") {
      await Event.findByIdAndUpdate(id, { $unset: { [assetType]: "" } });
    } else if (type === "videos") {
      await Video.findByIdAndDelete(id);
    }

    res.status(200).json({
      success: true,
      message: "Asset deleted successfully",
    });
  } catch (error) {
    console.error("Error in deleteAsset:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete asset",
      error: error.message,
    });
  }
};
