import amqp from "amqplib";

const RABBITMQ_URL = "amqp://guest:guest@rabbitmq-trade-app:5672";

let channel;

export const startRabbit = async () => {
  try {
    const connection = await amqp.connect(RABBITMQ_URL);
    channel = await connection.createChannel();
    
    await channel.assertQueue("trades_results", {durable: true});
    
    console.log("RabbitMQ connected and 'trades_results' queue declared");
    return channel
  } catch (error) {
    console.error("Error connecting to RabbitMQ:", error);
    throw error;
  }
}

export const getChannel = async () => {
  if (!channel) {
    throw new Error("Channel not connected");
  }
  return channel;
}