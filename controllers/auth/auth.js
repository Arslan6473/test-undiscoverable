//imports
const authModel = require("../../models/auth/auth");
const jwt = require("jsonwebtoken");
// const bcrypt=require('bcrypt')
const nodemailer = require("nodemailer");
const adminmodel = require("../../models/admin/admin");
const playerModel = require("../../models/player/player");
const AppUrl = require("../../utils/base-url");
const Notification = require("../../models/notifications/notifications");
const AdminSettings = require("../../models/admin/admin-settings");
const emailService = require("../../utils/emailService");
require("dotenv").config();

module.exports.register = async (req, res) => {
  let { email, password, firstName, lastName, phoneNumber, role } = req.body;
  console.log(req.body, "BODY");
  try {
    let alreadyExists = await authModel.findOne({ email });
    if (alreadyExists) {
      return res.status(400).json({
        error: "Email already exists",
      });
    }
    if (
      email.length == 0 ||
      password.length == 0 ||
      firstName.length == 0 ||
      role.length == 0 ||
      phoneNumber.length == 0 ||
      lastName.length == 0
    ) {
      return res.status(400).json({
        message:
          "Please provide email,password,firstName,lastName,phoneNumber,role",
      });
    }

    const notification = await Notification.create({
      title: "New User Registered",
      description: `A new user '${firstName} ${lastName}' has registered with email ${email}`,
      type: "user",
      read: false,
    });

    await notification.save();

    // let hashedPassword=await bcrypt.hash(password,10)

    let jwtToken = await jwt.sign(
      { email, password, firstName, lastName, phoneNumber, role },
      process.env.JWT_TOKEN,
      { expiresIn: "15m" }
    );

    try {
      // Use the email service to send the welcome email
      await emailService.sendWelcomeEmail(email, {
        userName: firstName,
        verificationLink: `${process.env.BaseURL}/verify/${jwtToken}`,
      });

      return res.status(200).json({
        message: "Email verification sent successfully",
      });
    } catch (emailError) {
      console.error("Error sending email:", emailError);
      return res.status(500).json({
        error: "Failed to send verification email",
      });
    }
  } catch (e) {
    console.log(e.message);
    return res.status(500).json({
      error: "Server error. Please retry.",
    });
  }
};

module.exports.emailVerification = async (req, res) => {
  let { token } = req.params;
  try {
    let userData = await jwt.verify(token, process.env.JWT_TOKEN);

    await authModel.create({
      email: userData.email,
      name: userData.firstName + " " + userData.lastName,
      phoneNumber: userData.phoneNumber,
      role: userData.role,
      password: userData.password,
    });
    return res.redirect(`${AppUrl}/login`);
  } catch (e) {
    console.log(e.message);
    return res.status(400).json({
      error: "Server error please retry",
    });
  }
};

module.exports.login = async (req, res) => {
  let { email, password } = req.body;
  try {
    let emailFound = await authModel.findOne({ email });

    if (!emailFound) {
      return res.status(400).json({
        error: "Email not found",
      });
    }
    emailFound = emailFound.toObject();
    // let passwordMatch=await bcrypt.compare(password,emailFound.password)
    let passwordMatch = emailFound.password == password ? true : false;
    if (passwordMatch) {
      let token = await jwt.sign(emailFound, process.env.JWT_TOKEN);
      let userData = {
        ...emailFound,
        token,
      };
      return res.status(200).json({
        message: "User logged in successfully",
        userData,
      });
    }
    return res.status(400).json({
      error: "Incorrect password",
    });
  } catch (e) {
    console.log(e.message);
    return res.status(400).json({
      error: "Server error please retry",
    });
  }
};
module.exports.forgetPassword = async (req, res) => {
  const { email } = req.body;

  try {
    const userExists = await authModel.findOne({ email });
    if (!userExists) {
      return res.status(400).json({ error: "User does not exist" });
    }

    const token = jwt.sign({ id: userExists._id }, process.env.JWT_TOKEN, {
      expiresIn: "1h",
    });

    try {
      // Use the email service to send the password reset email
      await emailService.sendPasswordResetEmail(email, {
        firstName:
          userExists.firstName || userExists.name?.split(" ")[0] || "there",
        resetLink: `${AppUrl}/change-password/${token}`,
      });

      return res.status(200).json({ message: "Email sent successfully" });
    } catch (emailError) {
      console.error("Error sending email:", emailError);
      return res.status(500).json({
        error: "Failed to send password reset email",
      });
    }
  } catch (e) {
    console.log(e.message);
    return res.status(500).json({
      error: "Server error. Please retry.",
    });
  }
};

module.exports.changePassword = async (req, res) => {
  let { password, token } = req.body;

  try {
    let userData = await jwt.verify(token, process.env.JWT_TOKEN);

    await authModel.findByIdAndUpdate(userData.id, {
      password: password,
    });
    return res.status(200).json({
      message: "Password changed sucessfully",
    });
  } catch (e) {
    console.error("Error:", e.message);
    return res.status(500).json({ error: "Server error. Please retry." });
  }
};

module.exports.adminRegister = async (req, res) => {
  let { email, password } = req.body;
  try {
    await adminmodel.create({
      email,
      password,
    });
    return res.status(200).json({
      message: "Admin registered successfully",
    });
  } catch (e) {
    console.error("Error:", e.message);
    return res.status(500).json({ error: "Server error. Please retry." });
  }
};

module.exports.adminLogin = async (req, res) => {
  let { email, password } = req.body;
  try {
    let emailmatch = await adminmodel.findOne({ email }).populate("role");
    if (!emailmatch) {
      return res.status(400).json({
        error: "Invalid email",
      });
    }
    let passwordMatch = await adminmodel.findOne({ password }).populate("role");
    if (!passwordMatch) {
      return res.status(400).json({
        error: "Invalid password",
      });
    }
    return res.status(200).json({
      message: "Successfully logged in",
      data: emailmatch,
    });
  } catch (e) {
    console.error("Error:", e.message);
    return res.status(500).json({ error: "Server error. Please retry." });
  }
};

module.exports.getAdminStatus = async (req, res) => {
  try {
    const admin = await AdminSettings.findOne().select("status");

    return res.status(200).json({
      status: admin?.status,
    });
  } catch (e) {
    console.error("Error:", e.message);
    return res.status(500).json({ error: "Server error. Please retry." });
  }
};

module.exports.addRemoveFavourites = async (req, res) => {
  let { id } = req.params;

  try {
    let player = await playerModel.findOne({ _id: id });

    if (!player) {
      return res.status(404).json({ message: "Player not found" });
    }

    let alreadyFavourite = player.favouriteBy.includes(req.user._id);

    if (alreadyFavourite) {
      await playerModel.updateOne(
        { _id: id },
        { $pull: { favouriteBy: req.user._id } }
      );
      return res.status(200).json({
        message: "Favourite player removed",
      });
    } else {
      await playerModel.updateOne(
        { _id: id },
        { $push: { favouriteBy: req.user._id } }
      );
      return res.status(200).json({
        message: "Favourite player added",
      });
    }
  } catch (e) {
    console.error("Error:", e.message);
    return res.status(500).json({ error: "Server error. Please retry." });
  }
};
