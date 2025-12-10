const router = require("express").Router();
const {
  createNewsFeed,
  getPlayers,
  getPrograms,
  editNewsFeed,
  getSingleNewsFeed,
  checkSlugAvailability,
  getNewsFeed,
  getAllNewsFeed,
  getSingleNewsFeedBySlug,
  deleteNewsFeed,
  uploadSingleImageToCloudinary,
  deletesingleImagefromCloudinary,
} = require("../../controllers/news feed/newsFeed");
const { multerStorage } = require("../../utils/multer");
// router.post('/editNewsFeed', multerStorage.single('banner'), editNewsFeed);
// router.post('/create-newsFeed', multerStorage.single('banner'), createNewsFeed);

router.post("/editNewsFeed", multerStorage.any(), editNewsFeed);

router.post(
  "/uplaodNewsImage",
  multerStorage.fields([{ name: "image", maxCount: 1 }]),
  uploadSingleImageToCloudinary
);

router.post("/deleteNewsImage", deletesingleImagefromCloudinary);

router.post(
  "/create-newsFeed",
  multerStorage.any(), // Accepts all files dynamically
  createNewsFeed
);

router.get("/checkSlug/:slug", checkSlugAvailability);
router.get("/getSingleNewsFeed/:id", getSingleNewsFeed);
router.get("/getSingleNewsFeedBySlug/:slug", getSingleNewsFeedBySlug);
router.get("/getNewsFeed", getNewsFeed);
router.get("/news-feed", getAllNewsFeed);
router.delete("/delete-news/:id", deleteNewsFeed);
router.get("/getPlayers", getPlayers);
router.get("/getPrograms", getPrograms);

module.exports = router;
