const {
  addEmail,
  getAllEmail,
} = require("../../controllers/popup emails/popupemails");

const router = require("express").Router();

router.post("/add-popup-email", addEmail);

router.get("/get-popup-emails", getAllEmail);

module.exports = router;
