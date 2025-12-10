const cloudinary = require("cloudinary").v2;

cloudinary.config({
  cloud_name: "dbjwbveqn",
  api_key: "774241215571685",
  api_secret: "ysIyik3gF03KPDecu-lOHtBYLf8",
});

// Upload function for videos (10MB limit)
module.exports.cloudinaryUpload = async (filetoUpload) => {
  try {
    console.log(filetoUpload);

    // Check file size before upload (10MB limit for videos)
    const fs = require("fs");
    const stats = fs.statSync(filetoUpload);
    const fileSizeInBytes = stats.size;
    const fileSizeInMB = fileSizeInBytes / (1024 * 1024);

    if (fileSizeInMB > 10) {
      throw new Error(
        `File size (${fileSizeInMB.toFixed(
          2
        )}MB) exceeds video upload limit of 10MB`
      );
    }

    const data = await cloudinary.uploader.upload(filetoUpload, {
      resource_type: "auto",
      timeout: 120000, // 2 minutes timeout for 10MB files
    });

    return {
      url: data.secure_url,
      public_id: data.public_id,
    };
  } catch (e) {
    console.error("Cloudinary upload error:", e.message);
    return { error: e.message };
  }
};

// Upload function for images (5MB limit)
module.exports.cloudinaryUploadImage = async (filetoUpload) => {
  try {
    console.log("Uploading image:", filetoUpload);

    // Check file size before upload (2MB limit for images)
    const fs = require("fs");
    const stats = fs.statSync(filetoUpload);
    const fileSizeInBytes = stats.size;
    const fileSizeInMB = fileSizeInBytes / (1024 * 1024);

    if (fileSizeInMB > 2) {
      throw new Error(
        `Image size (${fileSizeInMB.toFixed(
          2
        )}MB) exceeds image upload limit of 2MB`
      );
    }

    const data = await cloudinary.uploader.upload(filetoUpload, {
      resource_type: "image",
      timeout: 60000, // 1 minute timeout for 2MB images
    });

    return {
      url: data.secure_url,
      public_id: data.public_id,
    };
  } catch (e) {
    console.error("Cloudinary image upload error:", e.message);
    return { error: e.message };
  }
};
