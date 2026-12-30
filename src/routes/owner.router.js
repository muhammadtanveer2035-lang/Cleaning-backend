const express = require('express');
const router = express.Router();
const {createAdmin,LoginAmdin,Logout} = require("../controllers/Admin-auth-controller.js")
const AdminCheck = require("../middleware/AdminAuthMiddleWare.js")

/**
 * - POST /owner/create
*/

if (process.env.NODE_ENV === "development"){
    router.post("/create",createAdmin)
}
 
/**
 * - POST /owner/auth-login
*/

router.post("/auth-login", LoginAmdin)

/**
 * - POST /owner/logout/Admin
*/

router.post("/logout/Admin", AdminCheck, Logout)

module.exports = router;