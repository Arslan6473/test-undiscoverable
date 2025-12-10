const express = require("express");
const {
  searchUniandSchool,
  searchUniversityByName,
  getFullRecordByName,
  getRandomUniversities,
  createUniversity,
  updateUniversity,
  deleteUniversity,
  getUniversityDetails,
  getUniversityDetailsById,
  addScheduledGame,
  removeScheduledGame,
  getScheduledGames,
} = require("../../controllers/university/university");

const router = express.Router();

router.get("/UniSchool/:name", searchUniandSchool);
router.get("/search/:name", searchUniversityByName);
router.get("/details/full/:name", getFullRecordByName);
router.get("/random", getRandomUniversities);
router.post("/create", createUniversity);
router.put("/update/:id", updateUniversity);
router.delete("/delete/:id", deleteUniversity);
router.get("/school/:universityName", getUniversityDetails);
router.get("/university/:id", getUniversityDetailsById);

// Schedule management routes
router.post("/university/schedule", addScheduledGame);
router.delete("/university/schedule", removeScheduledGame);
router.get("/university/schedule/:universityId", getScheduledGames);

module.exports = router;
