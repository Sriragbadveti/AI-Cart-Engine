require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const app = express();
const cookieParser = require("cookie-parser");
const authRoutes = require("./routes/auth.routes.js");
const { connect } = require("./broker/broker.js");
app.use(cookieParser());
app.use(express.json());

app.use("/api/auth", authRoutes);
connect().catch((err) => {
  console.error("Failed to connect to RabbitMQ:", err);
  
  process.exit(1); // Exit the application if RabbitMQ connection fails
});
const port = process.env.PORT || 4001;
app.listen(port, () => {
  console.log(`Auth service is running on port ${port}`);
});

if (process.env.MONGO_DB) {
  mongoose
    .connect(process.env.MONGO_DB, {})
    .then(() => console.log("MongoDB connected successfully"))
    .catch((err) => console.error("MongoDB connection error:", err));
} else {
  console.warn(
    "MONGO_DB is not set. Auth service started without DB connection.",
  );
}
