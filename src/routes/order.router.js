const express = require("express");
const router = express.Router();

const {GetServices,GetOptions,Createorder,VerifyOtp} = require("../controllers/Order-Controller")

/** 
 * - GET /order/services
 */

router.get("/services", GetServices);

/**
 * - GET /order/options
 */

router.get("/options", GetOptions);

/** 
 * - Create order
 * - GET /order/create
 */

router.post("/create", Createorder);

/**
 * - Verify OTP 
 * - POST /order/verify/otp
 */


router.post("/verify-otp", VerifyOtp);


/**
 * - Business numbers shown on the website
 * - GET /order/settings
 */
const { ReadSettings } = require("../controllers/Settings-Controller");
router.get("/settings", ReadSettings);

module.exports = router;
