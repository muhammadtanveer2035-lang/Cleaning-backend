const mongoose = require("mongoose")

const ownerSchema = mongoose.Schema({
    fullName: {
        type: String,
        required: true,
        minLength: 3,
        trim: true,
    },
    email: String,
    password: {
    type: String,
    required: true,
    select: false
}

})

module.exports = mongoose.model("owner", ownerSchema)
