const multer = require("multer");
const memoryStorage = multer.memoryStorage();
const filefilter = (req, file, cb) => {
  if (
    file.mimetype.startsWith("image") ||
    file.mimetype.startsWith("video") ||
    file.mimetype === "text/csv" ||
    file.mimetype === "application/vnd.ms-excel" || // common csv MIME
    file.originalname.endsWith(".csv")
  ) {
    return cb(null, true);
  } else {
    return cb(
      {
        message: "Please upload image",
      },
      false
    );
  }
};
// Multer configuration for videos (10MB limit)
const multerStorage = multer({
  storage: memoryStorage,
  fileFilter: filefilter,
  limits: {
    fieldSize: 25 * 1024 * 1024, // 25MB for text fields (adjust as needed)
    fileSize: 10 * 1024 * 1024, // 10MB max file size for videos
  },
});

// Multer configuration for images (5MB limit)
const multerStorageImages = multer({
  storage: memoryStorage,
  fileFilter: (req, file, cb) => {
    if (
      file.mimetype.startsWith("image") ||
      file.mimetype === "text/csv" ||
      file.mimetype === "application/vnd.ms-excel" ||
      file.originalname.endsWith(".csv")
    ) {
      return cb(null, true);
    } else {
      return cb(
        {
          message: "Please upload image or CSV file",
        },
        false
      );
    }
  },
  limits: {
    fieldSize: 25 * 1024 * 1024, // 25MB for text fields
    fileSize: 2 * 1024 * 1024, // 2MB max file size for images
  },
});

module.exports = { multerStorage, multerStorageImages };
