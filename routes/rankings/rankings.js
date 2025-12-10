const express = require("express");
const router = express.Router();
const {
  getAllRankedPlayers,
  getRankedPlayer,
  createRankedPlayer,
  updateRankedPlayer,
  deleteRankedPlayer,
  bulkUpdateRankings,
  getPlayersRanked,
  getClassUniversityCombinations,
} = require("../../controllers/rankings/rankings");

router.get("/rankings", getAllRankedPlayers);
router.get("/rankings/combinations", getClassUniversityCombinations);
router.get("/rankings/:id", getRankedPlayer);
router.get("/playersRanked", getPlayersRanked);
router.post("/rankings", createRankedPlayer);
router.put("/rankings/:id", updateRankedPlayer);
router.delete("/rankings/:id", deleteRankedPlayer);
router.post("/rankings/bulk-update", bulkUpdateRankings);

module.exports = router;
