const cloudinary2 = require("cloudinary").v2;

cloudinary2.config({
  cloud_name: "dhufrca9a",
  api_key: "683258963625994",
  api_secret: "qHTfCdwGhU5Z6CV8HgO0xKyD_OA",
});

module.exports = cloudinary2;

module.exports.cloudinaryUpload2 = async (fileToUpload) => {
  try {
    console.log(fileToUpload);

    // Check file size before upload (10MB limit for fast uploads)
    const fs = require("fs");
    const stats = fs.statSync(fileToUpload);
    const fileSizeInBytes = stats.size;
    const fileSizeInMB = fileSizeInBytes / (1024 * 1024);

    if (fileSizeInMB > 10) {
      throw new Error(
        `File size (${fileSizeInMB.toFixed(2)}MB) exceeds upload limit of 10MB`
      );
    }

    const data = await cloudinary2.uploader.upload(fileToUpload, {
      resource_type: "auto",
      access_mode: "public",
      type: "upload",
      timeout: 120000, // 2 minutes timeout for 10MB files
    });
    return {
      url: data.secure_url, // Secure URL (HTTPS) for public access
    };
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    return { error: error.message || "Failed to upload to Cloudinary" };
  }
};
