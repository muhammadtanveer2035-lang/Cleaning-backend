const mongoose = require("mongoose");
const dns = require("node:dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);

function ConnectToMongoDB() {
    mongoose.connect(process.env.MONGO_URI)
        .then(() => {
            console.log("Server is connected TO DB");
        })
        .catch((err) => {
            console.log("Error in connecting to DB:", err.message);
        });
}

module.exports = { ConnectToMongoDB };