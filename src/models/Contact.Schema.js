
const mongoose = require("mongoose");

const CallbackSchema = new mongoose.Schema({
   name:{
    type:String,
    required:true,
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

    message: {
        type: String,
        default: ""
    },

    status: {
        type: String,
        enum: ["New", "Called", "Closed"],
        default: "New"
    },

}, { timestamps: true });

module.exports = mongoose.model("Callback", CallbackSchema);
