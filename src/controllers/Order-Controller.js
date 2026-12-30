const { MAX_QUANTITY } = require("../config/pricing");
const getServices = require("../utils/getServices");
const { checkOrderLimit } = require("../utils/orderLimit");
const { AREAS, SLOTS, MAX_DAYS, checkBooking } = require("../config/booking");

const Order = require("../models/order.schema");

const { generateOTP } = require("../utils/generateOTP")
const { saveOTP, deleteOTP } = require("../utils/otpService");
const { sendOrderOtpEmail } = require("../utils/orderEmail");

const {
    verifyOTP
} = require("../utils/otpService");

const {
    sendOrderConfirmationEmail
} = require("../utils/orderEmail");


/** 
 * - GET /order/services
 */

const GetServices = async (req, res) => {
    try {
        res.json({ services: await getServices() });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

/** 
 * - Create order
 * - GET /order/create
 */

const Createorder = async (req, res) => {
    try {

        const {
            firstName,
            lastName,
            email,
            phone,
            address,
            service,
            quantity,
            additionalNote,
            area,
            bookingDate,
            timeSlot
        } = req.body;

        const qty = Number(quantity);

        const selected = (await getServices()).find((s) => s.name === service);

        if (!selected || !Number.isInteger(qty) || qty < 1 || qty > MAX_QUANTITY) {
            return res.status(400).json({ message: `Select a valid service and quantity (1-${MAX_QUANTITY})` });
        }

        const problem = checkBooking({ area, bookingDate, timeSlot });
        if (problem) {
            return res.status(400).json(problem);
        }

        const limit = await checkOrderLimit({ email, phone });
        if (limit) {
            return res.status(429).json(limit);
        }

        const otp = generateOTP();

        const order = await Order.create({
            firstName,
            lastName,
            email,
            phone,
            address,
            service,
            serviceDetails: { quantity: qty },
            price: selected.price * qty,
            additionalNote,
            area,
            bookingDate,
            timeSlot
        });

        const isSaved = await saveOTP(email, otp);

        if (!isSaved) {

            await Order.findByIdAndDelete(order._id);

            return res.status(429).json({
                message: "Please wait before requesting another OTP"
            });
        }

        try {
            await sendOrderOtpEmail(email, firstName, otp);
        } catch (emailError) {
            await deleteOTP(email);
            await Order.findByIdAndDelete(order._id);
            throw emailError;
        }

        return res.status(201).json({
            message: "OTP sent to your email",
            orderId: order._id
        });

    } catch (error) {
        console.error("Order create error:", error);

        return res.status(500).json({
            message: "Something went wrong",
            error: error.message
        });
    }
}

/**
 * - Verify OTP 
 * - POST /order/verify/otp
 */

const VerifyOtp = async (req, res) => {
    try {

        const { orderId, email, otp } = req.body;

        if (!orderId || !email || !otp) {
            return res.status(400).json({
                message: "Order ID, email and OTP are required"
            });
        }

        // Find matching pending order
        const order = await Order.findOne({
            _id: orderId,
            email: email.trim().toLowerCase(),
            status: "Pending"
        });

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        // Verify OTP through Redis
        const result = await verifyOTP(email, otp);

        if (!result.success) {
            return res.status(400).json({
                message: result.message
            });
        }

        // Stops several unverified orders from all being confirmed
        const limit = await checkOrderLimit(order, { countAttempts: false });
        if (limit) {
            return res.status(429).json({ message: limit.message });
        }

        // Confirm order
        order.status = "Confirmed";
        await order.save();

        // Send confirmation email
        try {

            await sendOrderConfirmationEmail(
                order.email,
                order.firstName,
                order
            );

        } catch (emailError) {

            console.error("Confirmation Email Error:", emailError.message);

            return res.status(200).json({
                message: "Order confirmed, but confirmation email could not be sent",
                order,
                emailSent: false
            });
        }

        return res.status(200).json({
            message: "Order confirmed successfully",
            order,
            emailSent: true
        });

    } catch (error) {

        return res.status(500).json({
            message: "Something went wrong",
            error: error.message
        });
    }
}

/**
 * - Areas and time slots for the booking form
 * - GET /order/options
 */
const GetOptions = (req, res) => {
    res.json({ areas: AREAS, slots: SLOTS, maxDays: MAX_DAYS });
}

module.exports = {GetServices,GetOptions,Createorder,VerifyOtp}