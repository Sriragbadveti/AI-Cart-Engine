const amqplib = require("amqplib");

let channel , connection;

async function connect(){
    try {
        connection = await amqplib.connect(process.env.RABBITMQ_URL);
        channel = await connection.createChannel();
        console.log("Connected to RabbitMQ successfully");
    } catch (error) {
        console.error("Failed to connect to RabbitMQ:", error);
        throw error; // Rethrow the error to be handled by the caller
    }
}

async function publishToQueue(queue, data) {
    try {
        if (!channel) {
            throw new Error("RabbitMQ channel is not initialized");
        }
        await channel.assertQueue(queue, { durable: true });
        channel.sendToQueue(queue, Buffer.from(JSON.stringify(data)), { persistent: true });
        console.log(`Message published to queue ${queue}:`, data);
    } catch (error) {
        console.error(`Failed to publish message to queue ${queue}:`, error);
    }
}

async function subscribeToQueue(queue, callback) {
    try {
        if (!channel) {
            throw new Error("RabbitMQ channel is not initialized");
        }
        await channel.assertQueue(queue, { durable: true });
        channel.consume(queue, (msg) => {
            if (msg !== null) {
                const data = JSON.parse(msg.content.toString());
                callback(data);
                channel.ack(msg);
            }
        });
        console.log(`Subscribed to queue ${queue} successfully`);
    } catch (error) {
        console.error(`Failed to subscribe to queue ${queue}:`, error);
    }
}

module.exports = { connect, publishToQueue, subscribeToQueue };


