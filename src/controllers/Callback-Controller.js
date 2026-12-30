const CallBack = require("../models/Contact.Schema");

const fail = (res, error) => {
    console.log(error.message);
    const bad = error.name === "ValidationError" || error.name === "CastError";
    res.status(bad ? 400 : 500).json({ message: bad ? "Please check the details" : "Something went wrong" });
};

// POST /callback/Send
const CreateCallback = async (req, res) => {
    try {
        const { name, email, phone, message } = req.body;
        await CallBack.create({ name, email, phone, message });
        res.status(201).json({ message: "Thank you! We will call you soon." });
    } catch (error) {
        fail(res, error);
    }
};

// GET /adminPanel/callbacks
const ListCallbacks = async (req, res) => {
    try {
        res.json({ callbacks: await CallBack.find().sort({ createdAt: -1 }) });
    } catch (error) {
        fail(res, error);
    }
};

// PATCH /adminPanel/callbacks/:id
const UpdateCallback = async (req, res) => {
    try {
        const callback = await CallBack.findByIdAndUpdate(
            req.params.id, { status: req.body.status }, { returnDocument: "after", runValidators: true }
        );
        if (!callback) return res.status(404).json({ message: "Request not found" });
        res.json({ callback });
    } catch (error) {
        fail(res, error);
    }
};

// DELETE /adminPanel/callbacks/:id
const DeleteCallback = async (req, res) => {
    try {
        const callback = await CallBack.findByIdAndDelete(req.params.id);
        if (!callback) return res.status(404).json({ message: "Request not found" });
        res.json({ message: "Request deleted" });
    } catch (error) {
        fail(res, error);
    }
};

module.exports = { CreateCallback, ListCallbacks, UpdateCallback, DeleteCallback };
