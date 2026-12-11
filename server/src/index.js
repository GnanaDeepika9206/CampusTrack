
require("dotenv").config();

const app = require("./server");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 5000;

// Start Server
const startServer = async () => {
  try {
    // Connect to MongoDB first
    await connectDB();

    // Start Express server after database connection
    app.listen(PORT, () => {
      console.log(`CampusTrack server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
