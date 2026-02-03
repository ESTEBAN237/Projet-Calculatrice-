const express = require("express");
const bodyParser = require("body-parser");
const redis = require("redis");
const amqp = require("amqplib");
const cors = require("cors");

const app = express();
app.use(bodyParser.json());
app.use(cors());

const PORT = 3000;

// Redis
const redisClient = redis.createClient();
redisClient.connect().catch(console.error);

// RabbitMQ
let channel;
async function connectRabbit() {
    const connection = await amqp.connect("amqp://localhost");
    channel = await connection.createChannel();
    await channel.assertQueue("calc_queue", { durable: true });
}
connectRabbit().catch(console.error);

// POST /calculate
app.post("/calculate", async (req, res) => {
    const { a, b, operator, taskId } = req.body;
    if (a === undefined || b === undefined || !operator || !taskId)
        return res.status(400).json({ error: "Données manquantes" });

    channel.sendToQueue(
        "calc_queue",
        Buffer.from(JSON.stringify({ a, b, operator, taskId })),
        { persistent: true }
    );

    res.json({ id: taskId });
});

// GET /result/:id
app.get("/result/:id", async (req, res) => {
    const id = req.params.id;
    const result = await redisClient.get(id);
    if (result !== null) res.json({ result });
    else res.json({ result: undefined });
});

app.listen(PORT, () => console.log(`API Node.js sur http://localhost:${PORT}`));
