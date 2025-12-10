const videoModel = require("../../models/video/video");
const playersModel = require("../../models/player/player");
const coachModel = require("../../models/coach/coach");
let authModel = require("../../models/auth/auth");
const subscriptionmodel = require("../../models/subscription/subscription");
const Role = require("../../models/admin/roles");
const adminmodel = require("../../models/admin/admin");
module.exports.dashboard = async (req, res) => {
  try {
    let totalCoaches = await coachModel.find({}).count();
    let totalPlayers = await playersModel.find({}).count();
    let totalusers = await authModel.find({}).count();

    const videos = await videoModel.aggregate([
      {
        $match: {
          createdAt: { $exists: true, $ne: null, $type: "date" },
        },
      },
      {
        $group: {
          _id: {
            month: { $month: "$createdAt" },
            year: { $year: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1 },
      },
    ]);

    // Prepare response data
    const monthlyCounts = videos.map((item) => ({
      month: item._id.month,
      year: item._id.year,
      count: item.count,
    }));
    const users = await authModel.aggregate([
      {
        $match: {
          createdAt: { $exists: true, $ne: null, $type: "date" },
        },
      },
      {
        $group: {
          _id: {
            month: { $month: "$createdAt" },
            year: { $year: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1 },
      },
    ]);

    const userMonthlyCounts = users.map((item) => ({
      month: item._id.month,
      year: item._id.year,
      count: item.count,
    }));
    let subscribers = await subscriptionmodel.find({}).count();

    res.status(200).json({
      monthlyCounts,
      totalCoaches,
      totalPlayers,
      totalusers,
      subscribers,
      userMonthlyCounts,
    });
  } catch (e) {
    console.error(e.message);
    res.status(500).json({ error: e.message });
  }
};

module.exports.createRole = async (req, res) => {
  try {
    const { roleName, tabsAssigned, access, allSystemAccess } = req.body;

    if (!roleName) {
      return res.status(400).json({ error: "Role name is required" });
    }
    if (!tabsAssigned) {
      return res.status(400).json({ error: "Tabs assigned is required" });
    }
    if (!access) {
      return res.status(400).json({ error: "Access is required" });
    }
    const existingRole = await Role.findOne({ roleName });

    if (existingRole) {
      return res.status(400).json({ error: "Role already exists" });
    }

    const newRole = new Role({
      roleName,
      tabsAssigned,
      access,
      allSystemAccess,
    });
    await newRole.save();

    res.status(201).json({ message: "Role created successfully" });
  } catch (error) {
    console.error("Error creating role:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

module.exports.getAllRoles = async (req, res) => {
  try {
    const roles = await Role.find();
    res.status(200).json(roles);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch roles" });
  }
};

module.exports.getRoleById = async (req, res) => {
  try {
    const role = await Role.findById(req.params.id);
    if (!role) return res.status(404).json({ error: "Role not found" });
    res.status(200).json(role);
  } catch (error) {
    res.status(500).json({ error: "Error fetching role" });
  }
};

module.exports.updateRole = async (req, res) => {
  try {
    const updatedRole = await Role.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!updatedRole) return res.status(404).json({ error: "Role not found" });
    res.status(200).json({ message: "Role updated", role: updatedRole });
  } catch (error) {
    res.status(500).json({ error: "Failed to update role" });
  }
};

module.exports.deleteRole = async (req, res) => {
  try {
    const deleted = await Role.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Role not found" });
    res.status(200).json({ message: "Role deleted" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete role" });
  }
};

module.exports.createAdmin = async (req, res) => {
  try {
    const { name, email, password, role, status, ip } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        error: "Name, email, password and role are required",
      });
    }

    const existing = await adminmodel.findOne({ email });
    if (existing) {
      return res.status(400).json({ error: "Admin already exists" });
    }

    const roleExists = await Role.findById(role);
    if (!roleExists) {
      return res.status(404).json({ error: "Role not found" });
    }

    const newAdmin = new adminmodel({
      name,
      email,
      password,
      role,
      status,
      ip,
    });
    await newAdmin.save();
    res.status(201).json({
      message: "Admin created successfully",
      admin: newAdmin,
    });
  } catch (error) {
    console.error("Create admin error:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// Get All Admins
module.exports.getAllAdmins = async (req, res) => {
  try {
    const admins = await adminmodel.find().populate("role");
    res.status(200).json(admins);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch admins" });
  }
};

// Get Admin by ID
module.exports.getAdminById = async (req, res) => {
  try {
    const admin = await adminmodel.findById(req.params.id).populate("role");
    if (!admin) return res.status(404).json({ error: "Admin not found" });
    res.status(200).json(admin);
  } catch (error) {
    res.status(500).json({ error: "Error fetching admin" });
  }
};

// Update Admin
module.exports.updateAdmin = async (req, res) => {
  try {
    const updated = await adminmodel.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: "Admin not found" });
    res.status(200).json({ message: "Admin updated", admin: updated });
  } catch (error) {
    res.status(500).json({ error: "Failed to update admin" });
  }
};

// Delete Admin
module.exports.deleteAdmin = async (req, res) => {
  try {
    const deleted = await adminmodel.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Admin not found" });
    res.status(200).json({ message: "Admin deleted" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete admin" });
  }
};
