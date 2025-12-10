const mongoose = require("mongoose");

const popUpEmailsSchema = mongoose.Schema({
  email: {
    type: String,
    require: true,
  },
});

const PopupEmails = mongoose.model("PopupEmails", popUpEmailsSchema);
module.exports = PopupEmails;
