const express = require('express');
const router = express.Router();
const adminCheck = require("../middleware/AdminAuthMiddleWare");
const upload = require("../middleware/Multer");
const uploadImage = require("../controllers/ImageController");

const {
    IsLogin,
    FindAllUser,
    UpdateOrder,
    DeleteOrder,
    services,
    UpdateServices,
    DeleteService
}= require("../controllers/Admin-Panel-Controller")


/**
 * - IS LOGIN CHECK 
 * - GET /adminPanel/check
*/

router.get("/check", adminCheck, IsLogin);

/**
 * - IS LOGIN CHECK 
 * - GET /adminPanel
*/

router.get("/", adminCheck, FindAllUser);

/**
 * - Update order 
 * - patch /adminPanel/order/:id
*/

router.patch("/orders/:id", adminCheck, UpdateOrder);

/**
 * - Delete order 
 * - delete /adminPanel/order/:id
*/

router.delete("/orders/:id", adminCheck, DeleteOrder);

/**
 * - POST /adminPanel/services
*/
router.post("/services", adminCheck, services);

/**
 * - Update Services 
 * - patch /adminPanel/services/:slug
*/

router.patch("/services/:slug", adminCheck, UpdateServices);

/**
 * - delete Services 
 * - delete /adminPanel/services/:slug
*/

router.delete("/services/:slug", adminCheck, DeleteService);

/**
 * - Upload a service image to ImageKit
 * - POST /adminPanel/upload   (form-data field: image)
 */
const readImage = (req, res, next) =>
    upload.single("image")(req, res, (error) =>
        error ? res.status(400).json({ message: error.message }) : next()
    );

router.post("/upload", adminCheck, readImage, uploadImage);



/**
 * - Callback requests
 * - /adminPanel/callbacks
 */
const { ListCallbacks, UpdateCallback, DeleteCallback } = require("../controllers/Callback-Controller");

router.get("/callbacks", adminCheck, ListCallbacks);
router.patch("/callbacks/:id", adminCheck, UpdateCallback);
router.delete("/callbacks/:id", adminCheck, DeleteCallback);

/**
 * - PATCH /adminPanel/settings
 */
const { UpdateSettings } = require("../controllers/Settings-Controller");
router.patch("/settings", adminCheck, UpdateSettings);

module.exports = router;
