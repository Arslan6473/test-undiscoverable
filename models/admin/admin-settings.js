const mongoose = require("mongoose");

const adminSettingSchema = mongoose.Schema(
  {
    status: { type: String, enum: ["online", "offline"] },
  },
  { timestamps: true }
);

const AdminSettings = mongoose.model("admin-settings", adminSettingSchema);

module.exports = AdminSettings;
