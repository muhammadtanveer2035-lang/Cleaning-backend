
const nodemailer = require("nodemailer");
console.log("USER:", process.env.EMAIL_USER);
console.log("PASS length:", process.env.EMAIL_APP_PASSWORD?.length);
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD
    }
});

transporter.verify((error) => {
    if (error) {
        console.log("Email Error:", error.message);
    } else {
        console.log("Email Server Ready");
    }
});

const sendEmail = async (to, subject, text, html) => {
    const info = await transporter.sendMail({
        from: `"Cleaning Services" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        text,
        html
    });

    return info;
};

module.exports = { transporter, sendEmail };
