const Program = require("../../models/program/Program");
const NewsFeed = require("../../models/news feed/newsFeed");
const Video = require("../../models/video/video");

// Create a new program
const createProgram = async (req, res) => {
  try {
    const {
      name,
      programImage,
      about,
      location,
      timingStart,
      timingEnd,
      phoneNumber,
      socialMedia,
      coaches,
      teams,
      gameSchedule,
      status,
    } = req.body;
    // Get program director from authenticated user
    const programDirector = req.user._id; // Assuming user is authenticated

    const newProgram = new Program({
      name,
      programImage,
      about,
      location,
      timingStart,
      timingEnd,
      phoneNumber,
      socialMedia,
      coaches,
      teams,
      gameSchedule,
      status,
      programDirector,
    });

    const savedProgram = await newProgram.save();

    res.status(201).json({
      success: true,
      message: "Program created successfully",
      data: savedProgram,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Error creating program",
      error: error.message,
    });
  }
};

const getProgramByName = async (req, res) => {
  try {
    const { name } = req.params;
    const program = await Program.findOne({ name });
    const newsFeed = await NewsFeed.find({ featuredPrograms: program._id });
    const videos = await Video.find({ featuredPrograms: program._id });
    const newsFeedData = newsFeed.map((item) => {
      return {
        _id: item._id,
        title: item.title,
        description: item.description,
        banner: item.banner,
        slug: item.slug,
        createdAt: item.createdAt,
        authorName: item.name_of_author,
        authorTitle: item.title_of_author,
        authorImage: item.image_of_author,
      };
    });
    const videosData = videos.map((item) => {
      return {
        _id: item._id,
        title: item.title,
        description: item.description,
        video: item.video,
        type: item.type,
        createdAt: item.createdAt,
        views: item.views,
      };
    });
    const programsData = {
      ...program.toObject(),
      newsFeed: newsFeedData,
      videos: videosData,
    };
    res.status(200).json({ success: true, data: programsData });
  } catch (error) {
    res
      .status(500)
      .json({
        success: false,
        message: "Error fetching program",
        error: error.message,
      });
  }
};

// Get all programs for a program director
const getPrograms = async (req, res) => {
  try {
    const programDirector = req.user._id;
    const programs = await Program.findByDirector(programDirector);

    const newsFeed = await NewsFeed.find({
      featuredPrograms: { $in: programs.map((program) => program._id) },
    });

    const videos = await Video.find({
      featuredPrograms: { $in: programs.map((program) => program._id) },
    });

    const videosMap = videos.reduce((acc, item) => {
      item.featuredPrograms.forEach((programId) => {
        if (!acc[programId]) {
          acc[programId] = [];
        }
        acc[programId].push({
          _id: item._id,
          title: item.title,
          description: item.description,
          video: item.video,
          type: item.type,
        });
      });
      return acc;
    }, {});

    const newsFeedMap = newsFeed.reduce((acc, item) => {
      item.featuredPrograms.forEach((programId) => {
        if (!acc[programId]) {
          acc[programId] = [];
        }
        acc[programId].push({
          _id: item._id,
          title: item.title,
          description: item.description,
          banner: item.banner,
          slug: item.slug,
        });
      });
      return acc;
    }, {});

    const programsData = programs.map((program) => {
      return {
        ...program.toObject(),
        newsFeed: newsFeedMap[program._id] || [],
        videos: videosMap[program._id] || [],
      };
    });

    res.status(200).json({
      success: true,
      data: programsData,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching programs",
      error: error.message,
    });
  }
};

// Get a single program by ID
const getProgram = async (req, res) => {
  try {
    const { id } = req.params;
    const program = await Program.findById(id);
    const newsFeed = await NewsFeed.find({ featuredPrograms: id });
    const newsFeedData = newsFeed.map((item) => {
      return {
        _id: item._id,
        title: item.title,
        description: item.description,
        banner: item.banner,
        slug: item.slug,
      };
    });

    if (!program) {
      return res.status(404).json({
        success: false,
        message: "Program not found",
      });
    }

    // Check if user owns this program
    if (program.programDirector.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    res.status(200).json({
      success: true,
      data: {
        program,
        newsFeed: newsFeedData,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching program",
      error: error.message,
    });
  }
};

// Update a program
const updateProgram = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const program = await Program.findById(id);

    if (!program) {
      return res.status(404).json({
        success: false,
        message: "Program not found",
      });
    }

    // Check if user owns this program
    if (program.programDirector.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const updatedProgram = await Program.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: "Program updated successfully",
      data: updatedProgram,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Error updating program",
      error: error.message,
    });
  }
};

// Admin update a program

const adminUpdateProgram = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const program = await Program.findById(id);

    if (!program) {
      return res.status(404).json({
        success: false,
        message: "Program not found",
      });
    }

    const updatedProgram = await Program.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: "Program updated successfully",
      data: updatedProgram,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Error updating program",
      error: error.message,
    });
  }
};

const adminDeleteProgram = async (req, res) => {
  try {
    const { id } = req.params;

    const program = await Program.findById(id);

    if (!program) {
      return res.status(404).json({
        success: false,
        message: "Program not found",
      });
    }

    await Program.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Program deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error deleting program",
      error: error.message,
    });
  }
};

// Delete a program
const deleteProgram = async (req, res) => {
  try {
    const { id } = req.params;

    const program = await Program.findById(id);

    if (!program) {
      return res.status(404).json({
        success: false,
        message: "Program not found",
      });
    }

    // Check if user owns this program
    if (program.programDirector.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    await Program.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Program deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error deleting program",
      error: error.message,
    });
  }
};

// Get all active programs (public endpoint)
const getActivePrograms = async (req, res) => {
  try {
    const programs = await Program.findActivePrograms()
      .populate("programDirector", "name email")
      .select("-__v");

    res.status(200).json({
      success: true,
      data: programs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching active programs",
      error: error.message,
    });
  }
};

// Search programs by location
const searchProgramsByLocation = async (req, res) => {
  try {
    const { location } = req.query;

    if (!location) {
      return res.status(400).json({
        success: false,
        message: "Location parameter is required",
      });
    }

    const programs = await Program.findByLocation(location)
      .populate("programDirector", "name email")
      .select("-__v");

    res.status(200).json({
      success: true,
      data: programs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error searching programs",
      error: error.message,
    });
  }
};

const adminCreateProgram = async (req, res) => {
  try {
    const {
      name,
      programImage,
      about,
      location,
      timingStart,
      timingEnd,
      phoneNumber,
      socialMedia,
      coaches,
      teams,
      gameSchedule,
      status,
      createdBy,
    } = req.body;
    // Get program director from authenticated user

    const newProgram = new Program({
      name,
      programImage,
      about,
      location,
      timingStart,
      timingEnd,
      phoneNumber,
      socialMedia,
      coaches,
      teams,
      gameSchedule,
      status,
      createdBy,
    });

    const savedProgram = await newProgram.save();

    res.status(201).json({
      success: true,
      message: "Program created successfully",
      data: savedProgram,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Error creating program",
      error: error.message,
    });
  }
};

module.exports = {
  createProgram,
  getPrograms,
  getProgram,
  updateProgram,
  deleteProgram,
  getActivePrograms,
  getProgramByName,
  searchProgramsByLocation,
  adminUpdateProgram,
  adminDeleteProgram,
  adminCreateProgram,
};
