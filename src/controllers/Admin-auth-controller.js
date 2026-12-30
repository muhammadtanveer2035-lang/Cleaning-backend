const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const OwnersSchema = require("../models/owner-schema.js")
const cookieOptions = require("../utils/cookiOption.js")
const TokenBlacklist = require("../models/BlackList.schema.js");

/**
 * - Create Admin
 * - POST /owner/create
*/

const createAdmin = async (req, res) => {
        try {
        const { fullName, email, password, contact } = req.body;
        let dbl_Check = await OwnersSchema.find({email:email})
       if(dbl_Check.length > 0) return res.status(409).send("you have already owner")
        else{

            const salt = await bcrypt.genSalt(10);
            const hash = await bcrypt.hash(password, salt);

            const admin = await OwnersSchema.create({
                fullName,
                email,
                password: hash,
                contact
            });

            res.status(201).json(admin);
        
        }
        } catch (err) {
            console.log(err.message);
            res.status(500).json({ message: "Failed to create admin" });
        }
    
}

/**
 * - LoginAmdin
 * - POST /owner/auth-login
*/

const LoginAmdin = async(req,res)=>{
    try {
        const { email, password } = req.body;

        const admin = await OwnersSchema.findOne({ email }).select("+password");

        if (!admin) {
            return res.status(404).json({
                message: "Admin not found 2"
            });
        }

        const isMatch = await bcrypt.compare(password, admin.password);

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid password"
            });
        }

        const AdminToken = jwt.sign(
            { id: admin._id },
            process.env.ADMIN_SEC_KEY,
            { expiresIn: "2d" }
        );

        res.cookie("Admin", AdminToken, cookieOptions);

        res.json({
            message: "Admin Login Successful"
        });

    } catch (err) {
        console.log(err.message);
        res.status(500).json({ message: "Admin login failed" });
    }
}

/**
 * - Logout Admin
 * - POST /owner/logout/Admin
*/

const Logout =async (req, res) => {
    try {
        const getToken = req.cookies.Admin;

        if (!getToken) {
            return res.status(401).json({
                message: "Admin Already Logged Out"
            });
        }

        await TokenBlacklist.create({
            token: getToken
        });

        res.clearCookie("Admin", cookieOptions);

        return res.status(200).json({
            message: "Admin Logout Successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
}

module.exports = {createAdmin,LoginAmdin,Logout}