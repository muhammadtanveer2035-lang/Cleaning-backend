const Settings = require("../models/settings.schema");
const { getSettings } = require("../utils/getSettings");

const MOBILE = /^(\+?92|0)3\d{9}$/;

// GET /order/settings
const ReadSettings = async (req, res) => {
    try {
        const { whatsapp, phone } = await getSettings();
        res.json({ whatsapp, phone });
    } catch (error) {
        res.status(500).json({ message: "Something went wrong" });
    }
};

// PATCH /adminPanel/settings
const UpdateSettings = async (req, res) => {
    try {
        const data = {};

        for (const field of ["whatsapp", "phone"]) {
            data[field] = String(req.body[field] ?? "").replace(/[\s-]/g, "");

            if (!MOBILE.test(data[field])) {
                return res.status(400).json({ field, message: "Enter a mobile number such as 03001234567" });
            }
        }

        await getSettings();
        await Settings.updateOne({ key: "main" }, data);
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: "Something went wrong" });
    }
};

module.exports = { ReadSettings, UpdateSettings };
