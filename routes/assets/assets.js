const express = require("express");
const router = express.Router();
const {
  getAssets,
  updateAsset,
  deleteAsset,
} = require("../../controllers/assets/assets");

// Route to get assets
router.get("/getAssets", getAssets);
router.put("/update-asset", updateAsset);
router.delete("/delete-asset", deleteAsset);

module.exports = router;
