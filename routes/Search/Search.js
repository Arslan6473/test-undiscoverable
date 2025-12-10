const express = require("express");
const { Search } = require("../../controllers/Search/Search");
const router = express.Router();

router.get('/search', Search);
module.exports = router;
