const {subscribeToQueue} = require("./broker.js");
const userModel = require("../models/user.model.js");
module.exports = async function listeners() {
        
   subscribeToQueue("seller-dashboard-user-created", async (message) => {
    const data = JSON.parse(message.content.toString());
    console.log("Received message in seller-dashboard-user-created queue:", data);
    try {
      const { id, username, email, role, fullname, addresses } = data;
      const existingUser = await userModel.findOne({ _id: id });
      if (existingUser) {
        console.log(`User with ID ${id} already exists in seller-dashboard database.`);
        return;
      }
      await userModel.create({
        _id: id,
        username,
        email,
        role,
        fullname,
        addresses
      });
      console.log(`User with ID ${id} created in seller-dashboard database.`);
    } catch (error) {
      console.error("Error processing message from seller-dashboard-user-created queue:", error);
    }
  });

  subscribeToQueue("seller-dashboard-order-created", async (message) => {
    const data = JSON.parse(message.content.toString());
    console.log("Received message in seller-dashboard-order-created queue:", data);
    // Process the order created message as needed
  });

  subscribeToQueue("seller-dashboard-product-created", async (message) => {
    const data = JSON.parse(message.content.toString());
    console.log("Received message in seller-dashboard-product-created queue:", data);
    // Process the product created message as needed
  });

  
}