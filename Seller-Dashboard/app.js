require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");
const listeners = require("./brokers/listeners.js");
const { connect } = require("./brokers/broker.js");

const sellerRoutes = require("./routes/seller.routes.js");

connect().catch((err) => {
  console.error("Failed to connect to RabbitMQ:", err);
  listeners(); // Start listening for events even if RabbitMQ connection fails
  process.exit(1); // Exit the application if RabbitMQ connection fails
});

const app = express();

app.use(cookieParser());
app.use(express.json());

app.get('/', (req, res) => {
    res.status(200).json({ message: 'Seller Dashboard Service is running.' });
});

app.use("/api/seller/dashboard", sellerRoutes);




const port = process.env.PORT || 4004;
app.listen(port, () => {
  console.log(`Order service is running on port ${port}`);
});

if (process.env.MONGO_DB) {
  mongoose
    .connect(process.env.MONGO_DB, {})
    .then(() => console.log("MongoDB connected successfully"))
    .catch((err) => console.error("MongoDB connection error:", err));
} else {
  console.warn("MONGO_DB is not set. Order service started without DB connection.");
}
