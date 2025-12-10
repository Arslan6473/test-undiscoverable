const PopupEmails = require("../../models/popup emails/popupEmails");

module.exports.addEmail = async (req, res) => {
  const { email } = req.body;
  try {
    const newEmail = await PopupEmails.create({ email });
    if (!newEmail) {
      return res.status(500).json({
        error: "Server error, please try again",
      });
    }
    return res.status(200).json({ message: "Email added successfully." });
  } catch (error) {
    console.log(e.message);
    return res.status(500).json({
      error: "Server error, please try again",
    });
  }
};

module.exports.getAllEmail = async (req, res) => {
  try {
    const emails = await PopupEmails.find({});
    if (!emails) {
      return res.status(404).json({
        error: "No email found",
      });
    }
    return res
      .status(200)
      .json({ message: "Email foundsuccessfully.", emails });
  } catch (error) {
    console.log(e.message);
    return res.status(500).json({
      error: "Server error, please try again",
    });
  }
};
