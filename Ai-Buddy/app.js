require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");

const { startSocketServer } = require("./sockets/socket.server");
const httpServer = require("http").createServer(express());
const app = express();

app.use(cookieParser());
app.use(express.json());

startSocketServer(httpServer);


const port = process.env.PORT || 4003;
app.listen(port, () => {
  console.log(`Cart service is running on port ${port}`);
});

if (process.env.MONGO_DB) {
  mongoose
    .connect(process.env.MONGO_DB, {})
    .then(() => console.log("MongoDB connected successfully"))
    .catch((err) => console.error("MongoDB connection error:", err));
} else {
  console.warn("MONGO_DB is not set. Cart service started without DB connection.");
}
