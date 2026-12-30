const Order = require("../models/order.schema");
const { sendOrderStatusEmail } = require("../utils/orderEmail");
const getServices = require("../utils/getServices");
const Service = require("../models/service.schema");
const { MAX_QUANTITY } = require("../config/pricing");

// Order pipeline: which status can come after which
const NEXT_STATUS = {
    "Pending": ["Confirmed", "Cancelled"],
    "Confirmed": ["In Progress", "Completed", "Cancelled"],
    "In Progress": ["Completed", "Cancelled"],
    "Completed": [],
    "Cancelled": []
};

const fail = (res, error) =>
    res.status(error.name === "ValidationError" || error.name === "CastError" ? 400 : 500)
        .json({ message: error.message });

const readService = (body) => {
    const price = Number(body.price);
    const unit = body.unit?.trim();
    const description = body.description?.trim();
    if (!(price > 0) || !unit || !description) return null;
    const steps = (body.steps ?? []).map((step) => String(step).trim()).filter(Boolean);
    const image = String(body.image ?? "").trim();
    return { price, unit, description, steps, image };
};

/**
 * - METHOD GET IS LOGIN ROUTE 
 * - END POINT /adminPanel/check
 */

const IsLogin = (req, res) => {
    res.json({ authenticated: true });
}

/**
 * - FindAllUser from Database
 * - GET /adminPanel
*/

const FindAllUser= async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });
        res.json({ totalOrders: orders.length, orders });
    } catch (error) {
        fail(res, error);
    }
}

/**
 * - Update order 
 * - patch /adminPanel/order/:id
*/

const UpdateOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ message: "Order not found" });

        for (const field of ["firstName", "lastName", "phone", "address", "additionalNote", "area", "bookingDate", "timeSlot"]) {
            if (req.body[field] !== undefined) order[field] = req.body[field];
        }

        const oldStatus = order.status;
        const status = req.body.status ?? oldStatus;

        if (status !== oldStatus && !NEXT_STATUS[oldStatus]?.includes(status)) {
            return res.status(400).json({ message: `${oldStatus} order cannot become ${status}` });
        }
        order.status = status;

        // Price changes only when service or quantity changes
        const oldQuantity = order.serviceDetails?.quantity ?? 1;
        const service = req.body.service ?? order.service;
        const quantity = Number(req.body.quantity ?? oldQuantity);

        if (service !== order.service || quantity !== oldQuantity) {
            const selected = (await getServices()).find((s) => s.name === service);
            if (!selected || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
                return res.status(400).json({ message: "Invalid service or quantity" });
            }
            // Same service keeps the price the customer agreed to
            const unitPrice = service === order.service ? order.price / oldQuantity : selected.price;
            order.service = service;
            order.serviceDetails = { quantity };
            order.price = unitPrice * quantity;
        }

        await order.save();

        // Email goes only when the status actually changes
        let emailSent = null;
        if (status !== oldStatus) {
            try {
                await sendOrderStatusEmail(order);
                emailSent = true;
            } catch (emailError) {
                console.error("Status email error:", emailError.message);
                emailSent = false;
            }
        }

        res.json({ message: "Order updated", order, emailSent });
    } catch (error) {
        fail(res, error);
    }
}

/**
 * - Delete order 
 * - delete /adminPanel/order/:id
*/

const DeleteOrder = async (req, res) => {
    try {
        const order = await Order.findByIdAndDelete(req.params.id);
        if (!order) return res.status(404).json({ message: "Order not found" });
        res.json({ message: "Order deleted" });
    } catch (error) {
        fail(res, error);
    }
}


/**
 * - POST /adminPanel/services
*/

const services = async (req, res) => {
    try {
        const data = readService(req.body);
        const name = req.body.name?.trim();
        const slug = name?.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        if (!data || !slug) return res.status(400).json({ message: "Fill all fields (name in English)" });

        const services = await getServices();
        if (services.some((s) => s.slug === slug)) {
            return res.status(400).json({ message: "This service already exists" });
        }

        const order = (services.at(-1)?.order ?? -1) + 1;
        const service = await Service.create({ ...data, name, slug, order });
        res.status(201).json({ service });
    } catch (error) {
        fail(res, error);
    }
}

/**
 * - Update Services 
 * - patch /adminPanel/services/:slug
*/

const UpdateServices =async (req, res) => {
    try {
        const data = readService(req.body);
        if (!data) return res.status(400).json({ message: "Price, unit and description are required" });

        const service = await Service.findOneAndUpdate(
            { slug: req.params.slug }, data, { returnDocument: "after", runValidators: true }
        );
        if (!service) return res.status(404).json({ message: "Service not found" });
        res.json({ service });
    } catch (error) {
        fail(res, error);
    }
}

/**
 * - Delete Services 
 * - Delete /adminPanel/services/:slug
*/

const DeleteService = async (req, res) => {
    try {
        if ((await Service.countDocuments()) <= 1) {
            return res.status(400).json({ message: "At least one service is required" });
        }
        const service = await Service.findOneAndDelete({ slug: req.params.slug });
        if (!service) return res.status(404).json({ message: "Service not found" });
        res.json({ message: "Service deleted" });
    } catch (error) {
        fail(res, error);
    }
}

module.exports = 
{
IsLogin,
FindAllUser,
UpdateOrder,
DeleteOrder,
services,
UpdateServices,
DeleteService
}