require('dns').setServers(['1.1.1.1', '8.8.8.8']);
require("dotenv").config();

// Refuse to start with missing settings. A weak login secret only stops a live site (in development it just warns).
const missing = ["MONGO_URI", "JWT_SECRET"].filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`Missing required settings in backend/.env: ${missing.join(", ")}`);
  process.exit(1);
}
if (process.env.JWT_SECRET.length < 32) {
  const message = "JWT_SECRET should be a random string of at least 32 characters.";
  if (process.env.NODE_ENV === "production") {
    console.error(message);
    process.exit(1);
  }
  console.warn(`Warning: ${message}`);
}
const app = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT} [${process.env.NODE_ENV || "development"}]`);
  });
});
