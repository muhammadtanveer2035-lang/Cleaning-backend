const Order = require("../models/order.schema");

// Change these two numbers if you want a different limit
const MAX_ACTIVE = 2; // unfinished orders (Confirmed or In Progress) at one time
const MAX_PER_DAY = 5; // order attempts in 24 hours, including unverified and cancelled

// Matches the same number written as 03xx, +923xx or with spaces and dashes
const phonePattern = (phone) => String(phone).replace(/\D/g, "").slice(-10).split("").join("\\D*") + "\\D*$";

// Returns { field, message } when the limit is reached, otherwise null
const checkOrderLimit = async ({ email, phone }, { countAttempts = true } = {}) => {
    if (String(phone ?? "").replace(/\D/g, "").length < 10) {
        return { field: "phone", message: "Enter a valid phone number" };
    }

    const people = [
        ["email", { email: String(email ?? "").trim().toLowerCase() }],
        ["phone", { phone: { $regex: phonePattern(phone) } }]
    ];
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);

    for (const [field, who] of people) {
        const active = await Order.countDocuments({ ...who, status: { $in: ["Confirmed", "In Progress"] } });
        if (active >= MAX_ACTIVE) {
            return { field, message: `This ${field} already has ${MAX_ACTIVE} active orders. Contact us to book more.` };
        }

        if (countAttempts && (await Order.countDocuments({ ...who, createdAt: { $gte: since } })) >= MAX_PER_DAY) {
            return { field, message: `Too many orders from this ${field} today. Please try again tomorrow.` };
        }
    }

    return null;
};

module.exports = { checkOrderLimit };