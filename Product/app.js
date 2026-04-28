require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const app = express();
const cookieParser = require('cookie-parser');
const productRoutes = require("./routes/product.routes.js");
const { connect } = require("./brokers/broker.js");

connect().catch((error) => {
    console.error("Failed to connect to RabbitMQ:", error);
    process.exit(1); // Exit the application if RabbitMQ connection fails
});
app.use(cookieParser());
app.use(express.json());
app.use("/api/product" , productRoutes);


const port = process.env.PORT || 4002;
app.listen(port,()=>{
    console.log(`Product service is running on port ${port}`);
})

if (process.env.MONGO_DB) {
  mongoose
    .connect(process.env.MONGO_DB, {})
    .then(() => console.log("MongoDB connected successfully"))
    .catch((err) => console.error("MongoDB connection error:", err));
} else {
  console.warn("MONGO_DB is not set. Product service started without DB connection.");
}