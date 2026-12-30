const express = require("express")
const router = express.Router()
const { CreateCallback } = require("../controllers/Callback-Controller")

/**
 * - Callback send
 * - POST /callback/Send
 */
router.post("/Send", CreateCallback)

module.exports = router
