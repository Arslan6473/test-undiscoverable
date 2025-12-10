const mongoose = require("mongoose");

const adminSchema = mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: mongoose.Schema.Types.ObjectId, ref: "Role" },
    status: {
      type: String,
      enum: ["invited", "active", "inactive"],
      default: "invited",
    },
    ip: { type: String },
  },
  { timestamps: true }
);

const adminmodel = mongoose.model("admin", adminSchema);

module.exports = adminmodel;
