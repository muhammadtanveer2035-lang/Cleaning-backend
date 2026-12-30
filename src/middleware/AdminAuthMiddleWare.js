const jwt = require("jsonwebtoken");
const OwnersSchema = require("../models/owner-schema");
const TokenBlacklist = require("../models/BlackList.schema");

const adminCheck = async (req, res, next) => {
    try {
        const token = req.cookies.Admin;

        if (!token) {
            return res.status(401).json({
                message: "Admin login required"
            });
        }

        const isBlacklisted = await TokenBlacklist.findOne({
            token: token
        });

        if (isBlacklisted) {
            return res.status(401).json({
                message: "Token Blacklisted"
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.ADMIN_SEC_KEY
        );

        const admin = await OwnersSchema.findById(decoded.id);

        if (!admin) {
            return res.status(403).json({
                message: "Admin not found"
            });
        }

        req.admin = admin;
        next();

    } catch (error) {
        console.log(error.message);

        return res.status(401).json({
            message: "Unauthorized"
        });
    }
};

module.exports = adminCheck;
