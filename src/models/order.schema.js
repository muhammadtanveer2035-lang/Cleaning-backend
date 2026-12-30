
const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({

    firstName: {
        type: String,
        required: true
    },

    lastName: {
        type: String,
        required: true
    },

    email: {
        type: String,
        lowercase: true,
        trim: true,
        required: true
    },

    phone: {
        type: String,
        required: true
    },

    address: {
        type:String,
        required:true,
    },

    service: {
    type: String,
    required: true
    },

    serviceDetails: {
        solarPanels: Number,
        kw: Number,
        quantity: Number
    },

    price: {
        type: Number,
        required: true
    },

    area: { type: String, default: "" },
    bookingDate: { type: String, default: "" },
    timeSlot: { type: String, default: "" },

    additionalNote: {
        type: String,
        default: ""
    },

    status: {
        type: String,
        enum: ["Pending", "Confirmed", "In Progress", "Completed", "Cancelled"],
        default: "Pending"
    }

}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);
