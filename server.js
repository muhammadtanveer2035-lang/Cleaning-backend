require("dotenv").config();

const app = require("./src/app");
const redis = require("./src/config/redis");

const { ConnectToMongoDB } = require("./src/config/mongo-db");
ConnectToMongoDB();

const PORT = process.env.PORT || 3000;

// Redis Connection Test
const connectRedis = async () => {
    try {
        await redis.set("connection", "success");
        const result = await redis.get("connection");

        if (result === "success") {
            console.log("Redis Connected Successfully");
        }

    } catch (error) {
        console.log("Redis Connection Error:", error.message);
    }
};

// Start Server
app.listen(PORT, () => {
    console.log(`Server Running on Port ${PORT}`);
    connectRedis();
});