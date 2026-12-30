const Service = require("../models/service.schema");
const { PRICES } = require("../config/pricing");

// Used only once, to fill an empty collection
const DEFAULTS = [
    ["Solar Panel Cleaning", "per panel / KW", "Removing dust and bird droppings so your panels get their full output back."],
    ["Car Cleaning", "per car", "A complete exterior wash with detailed interior cleaning."],
    ["Sofa Cleaning", "per seat", "Deep cleaning that lifts stains, dust and odours from your sofa."],
    ["Carpet Cleaning", "per 100 sq ft", "Deep carpet cleaning for a fresh, like-new finish."],
    ["Duct Cleaning", "per duct", "Clean ducts for fresher air and better airflow."],
    ["AC Cleaning", "per AC", "Filter and coil cleaning for better cooling and lower power use."],
    ["Qurbani Cleaning", "per package", "Washing and disinfecting your space after Qurbani."]
];

const getServices = async () => {
    if ((await Service.countDocuments()) === 0) {
        const docs = DEFAULTS.map(([name, unit, description], order) => ({
            order, name, unit, description,
            slug: name.toLowerCase().replaceAll(" ", "-"),
            price: PRICES[name]
        }));

        await Service.insertMany(docs, { ordered: false }).catch((error) => {
            if (error.code !== 11000) throw error;
        });
    }

    return Service.find().sort({ order: 1 }).lean();
};

module.exports = getServices;
