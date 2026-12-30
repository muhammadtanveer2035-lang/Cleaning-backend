const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema({
    order: Number,
    steps: [String],
    image: { type: String, default: "" },
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 1 },
    unit: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true }
});

module.exports = mongoose.model("Service", serviceSchema);
