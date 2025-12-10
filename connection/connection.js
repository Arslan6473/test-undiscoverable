const mongoose = require("mongoose");

// MongoDB Atlas connection string
const uri = process.env.MONGODB_URI;

// Connect to MongoDB Atlas
mongoose 
  .connect(uri)
  .then(() => console.log("MongoDB connected successfully"))
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1); // Exit the process on connection error
  });

// Export the connection for reuse in other parts of the app
module.exports = mongoose.connection;
