const mongoose = require("mongoose");

const settingsSchema = new mongoose.Schema({
    key: { type: String, default: "main", unique: true },
    whatsapp: { type: String, required: true },
    phone: { type: String, required: true }
});

module.exports = mongoose.model("Settings", settingsSchema);
