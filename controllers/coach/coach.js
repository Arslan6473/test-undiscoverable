const coachModel = require("../../models/coach/coach");
const newsfeed = require("../../models/news feed/newsFeed");
const mongoose = require("mongoose");
const path = require("path");
const fs = require("fs");
const { cloudinaryUpload } = require("../../utils/cloudinary");
const mailmodel = require("../../models/mail/mail");
const contactusmodel = require("../../models/contactus/contactus");
const authmodel = require("../../models/auth/auth");
const testimonialmodel = require("../../models/testimonial/testimonial");
const profileModel = require("../../models/profile/profile");
const universityModel = require("../../models/university/university");
const playerModel = require("../../models/player/player");
const videoModel = require("../../models/video/video");
const newsFeedModel = require("../../models/news feed/newsFeed");
const { cloudinaryUpload2 } = require("../../utils/Cloudinary2");
const csv = require("csv-parser");
const stream = require("stream");

const uploadVideos = async (
  videos,
  titles,
  descriptions,
  featuredPlayer,
  retrievedVideos
) => {
  const videoDir = "/tmp/public/files/videos";
  if (!fs.existsSync(videoDir)) {
    fs.mkdirSync(videoDir, { recursive: true });
  }

  const results = [];
  // console.log(videos, "videosvideos1");
  // console.log(titles, "titlestitles1");
  // console.log(descriptions, "descriptionsdescriptions1");
  // console.log(featuredPlayer, "featuredPlayer31231323");
  // console.log(retrievedVideos, "olalalalalalallalalalalal")

  // 🔹 Handle New Video Uploads
  if (videos && videos.length > 0) {
    for (let i = 0; i < videos?.length; i++) {
      const video = videos[i];
      const title = titles[i] || "Default Title";
      const description = descriptions[i] || "Default Description";

      try {
        let filename = `${Date.now()}-${video.originalname}`;
        let finalname = path.join(videoDir, filename);

        fs.writeFileSync(finalname, video.buffer);

        let videoUrl = await cloudinaryUpload2(finalname);

        console.log("Uploaded video URL:", videoUrl.url);

        fs.unlinkSync(finalname);
        console.log("Create", {
          title,
          description,
          featuredPlayer,
          video: videoUrl.url,
        });
        let videoEntry = await videoModel.create({
          title,
          description,
          featuredPlayer,
          video: videoUrl.url,
        });

        results.push(videoEntry);
      } catch (error) {
        console.error(`Failed to upload video ${video.originalname}`, error);
        results.push({
          error: `Failed to upload video ${video.originalname}`,
        });
      }
    }
  }

  if (!Array.isArray(retrievedVideos)) {
    try {
      retrievedVideos = JSON.parse(retrievedVideos); // Convert JSON string to array
      // console.log(retrievedVideos, 'proeprok')
    } catch (error) {
      console.error("Error parsing retrievedVideos:", error);
      retrievedVideos = []; // Default to empty array if parsing fails
    }
  }

  // 🔹 Handle Retrieved Videos (Update Existing Records)
  if (retrievedVideos.length > 0) {
    // console.log('itss working wits workingg', retrievedVideos)
    for (const retrieved of retrievedVideos) {
      // console.log(retrieved)
      try {
        // 🔹 Find the existing video by _id
        let existingVideo = await videoModel.findById(retrieved._id);
        if (!existingVideo) {
          console.warn(`Video with ID ${retrieved._id} not found.`);
          continue;
        }

        let updateFields = {};

        // 🔹 Update only changed fields
        if (retrieved.title && retrieved.title !== existingVideo.title) {
          updateFields.title = retrieved.title;
        }
        if (
          retrieved.description &&
          retrieved.description !== existingVideo.description
        ) {
          updateFields.description = retrieved.description;
        }

        if (Object.keys(updateFields).length > 0) {
          await videoModel.findByIdAndUpdate(retrieved._id, updateFields);
          console.log(`Updated video ${retrieved._id}`);
        }

        results.push({ _id: retrieved._id, ...updateFields });
      } catch (error) {
        console.error(`Failed to update video ${retrieved._id}`, error);
        results.push({
          error: `Failed to update video ${retrieved._id}`,
        });
      }
    }
  }

  console.log(`Upload complete. ${results.length} videos processed.`);
  return results;
};

module.exports.createCoach = async (req, res) => {
  let { name, coachProgram, phone, email } = req.body;
  try {
    await coachModel.create({
      name,
      coachProgram,
      phone,
      email,
    });
    return res.status(200).json({
      message: "Coach created sucessfully",
    });
  } catch (e) {
    console.log(e.message);
    return res.status(400).json({
      error: "Server error please retry",
    });
  }
};

module.exports.getNews = async (req, res) => {
  try {
    let news = await newsfeed.find({});
    return res.status(200).json({
      news,
    });
  } catch (error) {
    return res.status(400).json({
      error: "Server error please retry",
    });
  }
};

module.exports.importPlayersFromCSV = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "CSV file is required." });
  }

  const bufferStream = new stream.PassThrough();
  bufferStream.end(req.file.buffer);

  console.log("came here");

  const results = [];
  const failed = [];
  const success = [];

  bufferStream
    .pipe(csv())
    .on("data", (row) => {
      const {
        playername,
        lastName,
        email,
        phoneNumber,
        password,
        // optional fields
        location,
        position,
        height,
        weight,
        birthPlace,
        jerseyNumber,
        universityName,
        playerClass,
        pictureUrl,
        starRating,
      } = row;

      console.log("row", row);

      if (playername && lastName && email && phoneNumber && password) {
        results.push({
          name: `${playername} ${lastName}`,
          email,
          phoneNumber,
          password,
          location,
          position,
          height,
          weight,
          birthPlace,
          jerseyNumber,
          universityName,
          playerClass,
          pictureUrl,
          starRating,
        });
      } else {
        failed.push(row);
      }
    })
    .on("end", async () => {
      for (const entry of results) {
        try {
          const user = await authmodel.create({
            name: entry.name,
            email: entry.email,
            phoneNumber: entry.phoneNumber,
            password: entry.password,
            role: "player",
          });

          const player = await playerModel.create({
            auth: user._id,
            name: entry.name,
            location: entry.location || "",
            position: entry.position || "",
            height: entry.height || "",
            weight: entry.weight || "",
            birthPlace: entry.birthPlace || "",
            jerseyNumber: entry.jerseyNumber || "",
            universityName: entry.universityName || "",
            class: entry.playerClass || "",
            picture: entry.pictureUrl || "",
          });

          await profileModel.create({
            auth: user._id,
            player: player._id,
            phoneNumber: entry.phoneNumber,
            starRating: entry.starRating || "",
          });

          success.push(entry);
        } catch (err) {
          console.error("Failed:", entry.email, err.message);
          failed.push(entry);
        }
      }

      res.status(200).json({
        message: "Import completed",
        success: success.length,
        failed: failed.length,
        failedEntries: failed,
      });
    });
};

module.exports.createPlayer = async (req, res) => {
  try {
    console.log("🚀 Starting createPlayer function");
    console.log("Received body:", req.body);
    console.log("Received files:", req.files);

    let {
      about,
      phoneNumber,
      jerseyNumber,
      birthPlace,
      starRating,
      athleticaccomplishments,
      writtenEvaluation,
      name,
      location,
      position,
      height,
      weight,
      previousCoachName,
      offers,
      coach,
      socialLinks,
      stats,
      academics,
      playerClass,
      universityName,
      id,
      email,
      article,
      embedLinks,
      titles,
      descriptions,
      isDraft,
      photos,
    } = req.body;

    const videoFiles = req.files?.videos;
    let status = isDraft == true ? "draft" : "active";
    const is_shown = req.body.is_shown;

    console.log("🔍 Key parameters extracted:");
    console.log("  - ID:", id);
    console.log("  - Name:", name);
    console.log("  - is_shown:", is_shown);
    console.log("  - isDraft:", isDraft);

    // Remove the initial offers parse since it's causing issues
    let offerid = [];
    if (typeof offers === "string" && offers.trim()) {
      try {
        offers = JSON.parse(offers);
        offers?.map((val, i) => {
          if (val?.logoid !== undefined) {
            offerid.push(val?.logoid);
          }
        });
      } catch (err) {
        console.error("Error parsing offers:", err);
        offers = [];
      }
    } else {
      offers = [];
    }

    // Handle embedLinks
    try {
      embedLinks =
        embedLinks && typeof embedLinks === "string"
          ? JSON.parse(embedLinks)
          : [];
    } catch (err) {
      console.error("Error parsing embedLinks:", err);
      embedLinks = [];
    }

    // Handle photos
    try {
      photos = photos && typeof photos === "string" ? JSON.parse(photos) : [];
    } catch (err) {
      console.error("Error parsing photos:", err);
      photos = [];
    }

    // Handle coach data
    try {
      coach = coach && typeof coach === "string" ? JSON.parse(coach) : "";
    } catch (err) {
      console.error("Error parsing coach:", err);
      coach = "";
    }

    // Handle image upload
    let pictureUrl = null;
    if (req.files?.picture?.[0]) {
      try {
        const picture = req.files.picture[0];
        const photosDir = "/tmp/public/files/photos";
        const photofileName = `${Date.now()}-${picture.originalname}`;
        const photofile = path.join(photosDir, photofileName);

        if (!fs.existsSync(photosDir)) {
          fs.mkdirSync(photosDir, { recursive: true });
        }

        fs.writeFileSync(photofile, picture.buffer);
        const photoUpload = await cloudinaryUpload(photofile);
        pictureUrl = photoUpload.url;

        try {
          fs.unlinkSync(photofile);
        } catch (err) {
          console.error("Error deleting temp file:", err);
        }
      } catch (error) {
        console.error("Error processing image:", error);
        return res.status(500).json({ error: "Failed to process image" });
      }
    }

    // Ensure that titles and descriptions are arrays
    const videoTitles = Array.isArray(titles) ? titles : [titles];
    const videoDescriptions = Array.isArray(descriptions)
      ? descriptions
      : [descriptions];
    const retrievedVideos = req.body.retrievedVideos || [];

    console.log(
      videoTitles,
      videoDescriptions,
      videoFiles,
      retrievedVideos,
      "editable"
    );

    // Ensure embed_links is correctly structured
    const processedEmbedLinks = embedLinks.map((item) => ({
      type: item.type, // "youtube", "vimeo", "hudl"
      link: {
        embedLink: item.link?.embedLink || "", // Actual link
        title: item.link?.title || "", // Video title
        description: item.link?.description || "", // Video description
      },
    }));

    if (offerid && req?.files?.logo?.length > 0) {
      const logosPath = "/tmp/public/files/logos";
      const logoFiles = [...req.files.logo];

      let logosPaths = logoFiles.map((val) =>
        path.join(logosPath, val.originalname)
      );

      if (!fs.existsSync(logosPath)) {
        fs.mkdirSync(logosPath, { recursive: true });
      }

      logoFiles.forEach((val, i) => {
        fs.writeFileSync(logosPaths[i], val.buffer);
      });

      const logoUploadPromises = logoFiles.map((file) =>
        cloudinaryUpload(path.join(logosPath, file.originalname))
      );

      const logoUploads = await Promise.all(logoUploadPromises);

      const logoUrls = logoUploads.map((upload) => upload.url);

      if (typeof offerid === "string") {
        const offerIndex = parseInt(offerid);
        if (offers[offerIndex]) {
          offers[offerIndex].logo = logoUrls[0] || null; // Assuming only one logo is uploaded for a single offerid
        }
      } else if (Array.isArray(offerid)) {
        offerid.forEach((id, index) => {
          const offerIndex = parseInt(id);
          if (offers[offerIndex]) {
            offers[offerIndex].logo = logoUrls[index] || null;
          }
        });
      }
    }

    try {
      // Ensure academics, offers, socialLinks, and stats are objects

      academics = academics
        ? typeof academics === "string"
          ? JSON.parse(academics)
          : academics
        : {};
      offers = offers
        ? typeof offers === "string"
          ? JSON.parse(offers)
          : offers
        : [];
      socialLinks = socialLinks
        ? typeof socialLinks === "string"
          ? JSON.parse(socialLinks)
          : socialLinks
        : [];

      stats =
        stats.length > 0
          ? stats !== undefined
            ? JSON.parse(stats)
            : stats
          : {};

      if (!id || id === null) id = new mongoose.Types.ObjectId();

      // Check if profile exists

      if (!id) {
        return res.send({ status: 0, message: "Id id required." });
      }
      let profile = await profileModel.findOne({ auth: id }).populate("player");
      console.log("🔍 Profile found:", profile ? "Yes" : "No");
      console.log("🔍 Profile ID:", profile ? profile._id : "N/A");
      console.log(
        "🔍 Profile player:",
        profile ? (profile.player ? "Yes" : "No") : "N/A"
      );

      if (profile) {
        // Check if profile has an associated player
        if (!profile.player) {
          console.log("❌ No player associated with profile");
          return res.send({
            status: 0,
            message:
              "No player associated with this profile. Please create a player first.",
          });
        }

        // Update existing player
        const playerUpdateFields = {};

        if (name) playerUpdateFields.name = name;
        if (previousCoachName)
          playerUpdateFields.previousCoachName = previousCoachName;
        if (location) playerUpdateFields.location = location;
        if (position) playerUpdateFields.position = position;
        if (height) playerUpdateFields.height = height;
        if (weight) playerUpdateFields.weight = weight;
        if (playerClass) playerUpdateFields.class = playerClass;
        if (jerseyNumber) playerUpdateFields.jerseyNumber = jerseyNumber;
        if (birthPlace) playerUpdateFields.birthPlace = birthPlace;
        if (pictureUrl) playerUpdateFields.picture = pictureUrl;
        if (article) playerUpdateFields.article = article;
        if (starRating) playerUpdateFields.starRating = starRating;
        if (is_shown) playerUpdateFields.is_shown = is_shown;
        if (universityName) playerUpdateFields.universityName = universityName;

        playerUpdateFields.is_accept_reject = 3;

        console.log("🔍 Player update fields:", playerUpdateFields);
        console.log("🔍 Player ID to update:", profile.player._id);

        // Use the current player fields if the new fields are not provided
        const currentPlayer = await playerModel.findById(profile.player._id);
        console.log("🔍 Current player found:", currentPlayer ? "Yes" : "No");

        if (currentPlayer) {
          Object.keys(playerUpdateFields).forEach((key) => {
            if (!playerUpdateFields[key]) {
              playerUpdateFields[key] = currentPlayer[key];
            }
          });
        }

        console.log("🔍 Final player update fields:", playerUpdateFields);

        const updateResult = await playerModel.updateOne(
          { _id: profile.player._id },
          { $set: playerUpdateFields }
        );

        console.log("🔍 Player update result:", updateResult);

        // Update existing profile
        const profileUpdateFields = {};
        if (about) profileUpdateFields.about = about;
        if (phoneNumber) profileUpdateFields.phoneNumber = phoneNumber;
        if (starRating) profileUpdateFields.starRating = starRating;
        if (athleticaccomplishments) {
          profileUpdateFields.athleticaccomplishments = athleticaccomplishments;
        }
        if (writtenEvaluation)
          profileUpdateFields.writtenEvaluation = writtenEvaluation;
        if (stats) profileUpdateFields.stats = stats;
        if (offers.length > 0 && offers !== undefined)
          profileUpdateFields.offers = offers;
        if (processedEmbedLinks)
          profileUpdateFields.embed_links = processedEmbedLinks;

        if (academics.length > 0 && academics !== undefined)
          profileUpdateFields.academics = academics;

        if (photos && photos.length > 0) profileUpdateFields.photos = photos;

        // Handle coach update

        if (coach) {
          const existingCoaches = await coachModel.find({ auth: id });
          let coachData = []; // Initialize coachData as an array

          let data = {};
          if (coach.name) data.name = coach.name;
          if (coach.phone) data.phone = coach.phone; // Corrected to use phoneNumber
          if (coach.email) data.email = coach.email;
          if (coach.role) data.coachProgram = coach.role;
          if (coach.type) data.type = coach.type;

          let findcoach = await coachModel.findOne({ auth: id });

          let updatedCoach = await coachModel.updateOne(
            { auth: id },
            { $set: data }
          );

          // Update each existing coach with respective data
          // for (let i = 0; i < existingCoaches.length; i++) {
          //   await coachModel.updateOne({ _id: existingCoaches[i]._id }, { $set: coachData[i] });
          // }
        }

        // Update socialLinks

        let number = socialLinks?.find((u) => u?.social_type == "phoneNumber");
        socialLinks = socialLinks?.filter(
          (u) => u?.social_type != "phoneNumber"
        );
        let authdata = {};
        if (number) authdata.phoneNumber = number.link;
        if (name) authdata.name = name;

        await authmodel.updateOne({ _id: id }, { $set: authdata });

        if (socialLinks && socialLinks.length > 0) {
          if (profile.socialLinks) {
            let newsocialLinks = [];
            let facebooklink;
            let socialfacebooklink = socialLinks?.find(
              (u) => u?.social_type == "facebook"
            );
            if (socialfacebooklink && socialfacebooklink?.link) {
              facebooklink = {
                link: socialfacebooklink?.link,
                social_type: "facebook",
              };
            }

            let instagramlink;
            let socialinstagramlink = socialLinks?.find(
              (u) => u?.social_type == "instagram"
            );

            if (socialinstagramlink && socialinstagramlink?.link) {
              instagramlink = {
                link: socialinstagramlink?.link,
                social_type: "instagram",
              };
            }

            let twitterlink;
            let socialtwitterlink = socialLinks?.find(
              (u) => u?.social_type == "twitter"
            );
            if (socialtwitterlink && socialtwitterlink?.link) {
              twitterlink = {
                link: socialtwitterlink?.link,
                social_type: "twitter",
              };
            }

            let tiktoklink;
            let socialtiktoklink = socialLinks?.find(
              (u) => u?.social_type == "tiktok"
            );

            if (socialtiktoklink && socialtiktoklink?.link) {
              tiktoklink = {
                link: socialtiktoklink?.link,
                social_type: "tiktok",
              };
            }

            newsocialLinks?.push(
              facebooklink,
              twitterlink,
              instagramlink,
              tiktoklink
            );
            profileUpdateFields.socialLinks = newsocialLinks;
          } else {
            const currentSocialLinks = profile.socialLinks || [];
            const updatedSocialLinks = currentSocialLinks.map((currentLink) => {
              const newLink = socialLinks.find(
                (link) => link.social_type === currentLink.social_type
              );
              return newLink
                ? {
                    ...currentLink,
                    link: newLink.link || currentLink.link,
                  }
                : currentLink;
            });

            socialLinks.forEach((newLink) => {
              if (
                !updatedSocialLinks.some(
                  (link) => link.social_type === newLink.social_type
                )
              ) {
                updatedSocialLinks.push(newLink);
              }
            });
            profileUpdateFields.socialLinks = updatedSocialLinks;
          }
        } else {
          profileUpdateFields.socialLinks = [];
        }

        // Handle uploaded videos
        if (videoFiles || retrievedVideos.length > 0) {
          await uploadVideos(
            videoFiles,
            videoTitles,
            videoDescriptions,
            id,
            retrievedVideos
          );

          // // Add new video _ids to existing videoData
          // profileUpdateFields.videoData = [
          //   ...(profile.videoData || []),  // Keep existing videoData
          //   ...uploadedVideos.map(video => video._id)  // Add new videos
          // ];
        }

        console.log("🔍 Profile update fields:", profileUpdateFields);

        const profileUpdateResult = await profileModel.updateOne(
          { auth: id },
          { $set: profileUpdateFields }
        );

        console.log("🔍 Profile update result:", profileUpdateResult);
        console.log("✅ Profile update completed successfully");

        return res.status(200).json({
          message: "Profile updated successfully",
        });
      } else {
        // Assuming universityName is used to create a university first

        // const university = await universityModel.create({ universityName });
        let authData = await authmodel.create({
          email: email,
          name: name,
          phoneNumber: phoneNumber,
          role: "player",
          password: "random",
        });
        try {
          function isValid(value) {
            return (
              value !== null &&
              value !== undefined &&
              value !== "" &&
              value !== "null" &&
              value !== "undefined"
            );
          }
          // Create player using the created university's _id
          const playerData = {
            auth: authData._id,
            ...(isValid(pictureUrl) && { picture: pictureUrl }),
            ...(isValid(name) && { name }),
            ...(isValid(location) && { location }),
            ...(isValid(position) && { position }),
            ...(isValid(height) && { height }),
            ...(isValid(weight) && { weight }),
            ...(isValid(universityName) && { universityName }),
            ...(isValid(playerClass) && { class: playerClass }),
            ...(isValid(is_shown) && { is_shown }),
            ...(isValid(jerseyNumber) && { jerseyNumber }),
            ...(isValid(birthPlace) && { birthPlace }),
            ...(isValid(starRating) && { starRating }),
            ...(isValid(previousCoachName) && { previousCoachName }),
            ...(isValid(article) && { article }),
            ...(isValid(status) && { status }),
            // ...(university?._id && { institute: university._id }),
            is_accept_reject: 3,
          };

          // Conditionally add properties
          // if (university?._id) {
          //   playerData.institute = university._id;
          // }

          const player = await playerModel.create(playerData);
          try {
            // let coachData=await coach.map(async (data, index) => {
            //     await coachModel.create({
            //       name: data.name,
            //       phone: data.phoneNumber,
            //       email: data.email,
            //       coachProgram: data.role,
            //       auth: req.user._id
            //     });
            //   });

            let coachfinal = await coachModel.create({
              coachProgram: coach.role,
              name: coach.name,
              phone: coach.phone,
              email: coach.email,
              auth: authData._id,
              type: coach?.type,
            });

            // Handle uploaded videos
            if (videoFiles || retrievedVideos.length > 0) {
              const featuredPlayer = authData._id;
              await uploadVideos(
                videoFiles,
                videoTitles,
                videoDescriptions,
                featuredPlayer,
                retrievedVideos
              );

              // // Add new video _ids to existing videoData
              // profileUpdateFields.videoData = [
              //   ...(profile.videoData || []),  // Keep existing videoData
              //   ...uploadedVideos.map(video => video._id)  // Add new videos
              // ];
            }

            // Create profile linked to the created player
            const profile = await profileModel.create({
              auth: authData._id,
              about,
              player: player._id,
              phoneNumber,
              starRating,
              athleticaccomplishments,
              writtenEvaluation,
              socialLinks,
              stats,
              coach: coachfinal._id,
              offers,
              academics,
              is_shown,
              embed_links: processedEmbedLinks,
              photos,
            });

            // console.log("PROFILE created is", profile);

            // Create coaches

            return res.status(200).json({
              message: "Profile created successfully",
            });
          } catch (profileError) {
            // Delete player and university if creating profile fails
            await playerModel.findByIdAndDelete(player._id);
            // await universityModel.findByIdAndDelete(university._id);
            console.error("hehe:  ", profileError.message);
            return res.status(500).json({
              error: "Server error. Please retry.",
            });
          }
        } catch (playerError) {
          // Delete university if creating player fails
          // await universityModel.findByIdAndDelete(university._id);
          console.error("haha:  ", playerError.message);
          return res.status(500).json({
            error: "Server error. Please retry.",
          });
        }
      }
    } catch (universityError) {
      console.log("error", universityError);
      return res.status(500).json({
        error: "Server error. Please retry.",
      });
    }
  } catch (error) {
    console.error("Error in createPlayer:", error);
    return res.status(500).json({
      error: "Server error. Please retry.",
    });
  }
};

// module.exports.getPlayers = async (req, res) => {
//   try {
//     // Fetch all players and populate the auth and institute fields
//     let players = await playerModel
//       .find({ auth: { $exists: true, $ne: null } })
//       .sort({ createdAt: -1 })
//       .populate("auth");

//     // Fetch all profiles, populate coach, and include flaggedBy
//     let profiles = await profileModel
//       .find({})
//       .sort({ createdAt: -1 })
//       .populate("coach")
//       .populate("flaggedBy.userId"); // Populate the userId in flaggedBy to get user details

//     // Map profiles by player ID
//     let profilesMap = profiles.reduce((map, profile) => {
//       map[profile.player.toString()] = profile;
//       return map;
//     }, {});

//     // Get all auth IDs from players to match with featuredPlayer in videos
//     let authIds = players
//       .map((player) => player.auth?._id.toString())
//       .filter((id) => id);

//     // Fetch only videos where featuredPlayer exists and matches a player's auth ID
//     let videos = await videoModel.find({
//       featuredPlayer: { $in: authIds },
//     });

//     // Map videos by auth ID
//     let videosMap = videos.reduce((map, video) => {
//       let authId = video.featuredPlayer.toString();
//       if (!map[authId]) {
//         map[authId] = [];
//       }
//       map[authId].push(video);
//       return map;
//     }, {});

//     // Add profile (including flaggedBy) and videos to each player
//     let playersWithProfiles = players.map((player) => {
//       let playerObj = player.toObject(); // Convert Mongoose document to plain JavaScript object
//       playerObj.profile = profilesMap[player._id.toString()] || null;
//       playerObj.videos = videosMap[player.auth._id.toString()] || [];
//       return playerObj;
//     });

//     return res.status(200).json({
//       players: playersWithProfiles,
//     });
//   } catch (e) {
//     console.log("e", e);
//     return res.status(500).json({
//       error: "Server error. Please retry.",
//     });
//   }
// };

module.exports.getPlayers = async (req, res) => {
  try {
    // Fetch all players and populate the auth and institute fields
    let players = await playerModel
      .find({ auth: { $exists: true, $ne: null } })
      .sort({ createdAt: -1 })
      .populate("auth")
      .populate("institute");

    // Fetch profiles and populate coach and flaggedBy.userId
    let profiles = await profileModel
      .find({})
      .sort({ createdAt: -1 })
      .select("auth flaggedBy") // Select only auth and flaggedBy fields
      .populate("coach")
      .populate({
        path: "flaggedBy.userId",
        model: "auth", // Explicitly specify the model
        select: "name email", // Select only name and email
      });

    // Map profiles by auth ID, storing only flaggedBy
    let profilesMap = profiles.reduce((map, profile) => {
      if (profile.auth) {
        map[profile.auth.toString()] = { flaggedBy: profile.flaggedBy || [] };
      }
      return map;
    }, {});

    // Get all auth IDs from players to match with featuredPlayer in videos
    let authIds = players
      .map((player) => player.auth?._id.toString())
      .filter((id) => id);

    // Fetch only videos where featuredPlayer exists and matches a player's auth ID
    let videos = await videoModel.find({
      featuredPlayer: { $in: authIds },
    });

    // Map videos by auth ID
    let videosMap = videos.reduce((map, video) => {
      let authId = video.featuredPlayer.toString();
      if (!map[authId]) {
        map[authId] = [];
      }
      map[authId].push(video);
      return map;
    }, {});

    // Add profile (only flaggedBy) and videos to each player
    let playersWithProfiles = players.map((player) => {
      let playerObj = player.toObject(); // Convert Mongoose document to plain JavaScript object
      playerObj.profile = profilesMap[player.auth._id.toString()] || {
        flaggedBy: [],
      };
      playerObj.videos = videosMap[player.auth._id.toString()] || [];
      return playerObj;
    });

    return res.status(200).json({
      players: playersWithProfiles,
    });
  } catch (e) {
    console.log("Error in getPlayersAdmin:", e);
    return res.status(500).json({
      error: "Server error. Please retry.",
    });
  }
};

module.exports.getPlayerById = async (req, res) => {
  try {
    const { id } = req.params;

    // Find the player and populate the auth field
    let player = await playerModel.findOne({ _id: id }).populate("auth");
    if (!player) {
      return res.status(404).json({ error: "Player not found" });
    }

    // Find the profile for this player
    let profile = await profileModel.findOne({ player: id }).populate("coach");

    // Find videos where the player's auth is featured
    let videos = [];
    if (player.auth?._id) {
      videos = await videoModel.find({
        featuredPlayer: player.auth._id,
      });
    }

    // Combine all data
    let playerObj = player.toObject();
    playerObj.profile = profile || null;
    playerObj.videos = videos;

    return res.status(200).json({ player: playerObj });
  } catch (e) {
    console.log("e", e);
    return res.status(500).json({
      error: "Server error. Please retry.",
    });
  }
};

module.exports.updateStatus = async (req, res) => {
  let { id, status } = req.body;
  try {
    await playerModel.updateOne({ _id: id }, { $set: { status } });
    return res.status(200).json({
      message: "SUCESS",
    });
  } catch (error) {
    return res.status(500).json({
      error: "Server error. Please retry.",
    });
  }
};

module.exports.removePlayer = async (req, res) => {
  let { id } = req.params;
  try {
    await playerModel.deleteOne({ _id: id });
    return res.status(200).json({
      message: "SUCESS",
    });
  } catch (error) {
    return res.status(500).json({
      error: "Server error. Please retry.",
    });
  }
};

module.exports.updateRanking = async (req, res) => {
  try {
    // Handle batch updates
    if (req.body.updates && Array.isArray(req.body.updates)) {
      const updates = req.body.updates;

      // Process each update in the array
      for (const update of updates) {
        const { id, ranking } = update;
        if (!id || ranking === undefined) {
          continue;
        }

        await playerModel.updateOne(
          { _id: id },
          { $set: { ranking: Number(ranking) } }
        );
      }

      return res.status(200).json({
        message: "Rankings updated successfully",
      });
    }
    // Handle single update
    else {
      const { id, ranking } = req.body;

      if (!id || ranking === undefined) {
        return res.status(400).json({
          error: "Missing required fields: id and ranking",
        });
      }

      await playerModel.updateOne(
        { _id: id },
        { $set: { ranking: Number(ranking) } }
      );

      return res.status(200).json({
        message: "Ranking updated successfully",
      });
    }
  } catch (error) {
    console.error("Error updating ranking:", error);
    return res.status(500).json({
      error: "Server error. Please retry.",
    });
  }
};

module.exports.getPlayersRanking = async (req, res) => {
  try {
    // Parse pagination parameters
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const query = {
      auth: { $exists: true, $ne: null },
      status: "active",
      ranking: { $nin: [0, "0"] },
    };

    // Count total active players for pagination info
    const totalCount = await playerModel.countDocuments(query);

    // Fetch only active players and populate the auth field
    let players = await playerModel
      .find(query)
      .populate("auth")
      .sort({ ranking: 1 })
      .skip(skip)
      .limit(limit);

    // Fetch all profiles and map them by player ID
    let profiles = await profileModel.find({}).populate("coach");

    let profilesMap = profiles.reduce((map, profile) => {
      map[profile.player?.toString()] = profile;
      return map;
    }, {});

    // Add profile to each player and prepare for frontend display
    let playersWithProfiles = players.map((player) => {
      let playerObj = player.toObject();
      playerObj.profile = profilesMap[player._id.toString()] || null;
      return playerObj;
    });
    // .filter(
    //   (player) => typeof player.ranking === "number" && player.ranking !== 0
    // )
    // .sort((a, b) => a.ranking - b.ranking);

    // Apply pagination
    // const paginatedPlayers = playersWithProfiles.slice(skip, skip + limit);

    // Return paginated data with metadata
    return res.status(200).json({
      players: playersWithProfiles,
      pagination: {
        total: totalCount,
        page,
        limit,
        pages: Math.ceil(totalCount / limit),
      },
    });
  } catch (e) {
    console.log("Error fetching player rankings:", e);
    return res.status(500).json({
      error: "Server error. Please retry.",
    });
  }
};
