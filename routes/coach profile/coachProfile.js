const express = require("express");
const {
  createCoachProfile,
  getCoachProfile,
  updateCoachProfile,
} = require("../../controllers/coach profile/coachProfile"); // Update with the correct path to your controller
const router = express.Router();

router.post("/coach-profile", createCoachProfile);
router.get("/get-coach-profile/:id", getCoachProfile);
router.put("/coach-profile/:id", updateCoachProfile);

module.exports = router;
