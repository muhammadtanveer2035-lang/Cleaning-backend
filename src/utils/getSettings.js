const Settings = require("../models/settings.schema");

// Used only the first time. After that, change the numbers in Admin > Settings.
const DEFAULTS = { whatsapp: "03121246369", phone: "03121246369" };

const getSettings = () =>
    Settings.findOneAndUpdate(
        { key: "main" },
        { $setOnInsert: DEFAULTS },
        { upsert: true, returnDocument: "after" }
    ).lean();

module.exports = { getSettings, DEFAULTS };
