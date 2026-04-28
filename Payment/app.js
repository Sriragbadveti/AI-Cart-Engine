require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");
const paymentRoutes = require("./routes/payment.routes.js");

const app = express();

app.use(cookieParser());
app.use(express.json());
app.use("/api/payment", paymentRoutes);

const port = process.env.PORT || 4005;
app.listen(port, () => {
  console.log(`Payment service is running on port ${port}`);
});

if (process.env.MONGO_DB) {
  mongoose
    .connect(process.env.MONGO_DB, {})
    .then(() => console.log("MongoDB connected successfully"))
    .catch((err) => console.error("MongoDB connection error:", err));
} else {
  console.warn("MONGO_DB is not set. Payment service started without DB connection.");
}
