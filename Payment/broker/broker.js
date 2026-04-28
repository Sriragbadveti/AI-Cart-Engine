const amqplib = require("amqplib");

let connection, channel;

async function connect() {
  if (connection && channel) {
    return { connection, channel };
  }

  try {
    connection = await amqplib.connect(process.env.RABBITMQ_URL);
    channel = await connection.createChannel();
    console.log("Connected to RabbitMQ");
    return { connection, channel };
  } catch (error) {
    console.error("Error connecting to RabbitMQ:", error);
    throw error;
  }
}

async function publish(queueName, message) {
  if (!channel) {
    await connect();
  }

  await channel.assertQueue(queueName, { durable: true });
  channel.sendToQueue(queueName, Buffer.from(JSON.stringify(message)), {
    persistent: true,
  });
  console.log(`Message published to queue ${queueName}:`, message);
}

async function subscribe(queueName, callback) {
  if (!channel) {
    await connect();
  }
  await channel.assertQueue(queueName, { durable: true });
  channel.consume(queueName, async (msg) => {
    if (msg !== null) {
      const messageContent = JSON.parse(msg.content.toString());
      await callback(messageContent);
      channel.ack(msg);
    }
  });
}

module.exports = { connect, publish, subscribe };
