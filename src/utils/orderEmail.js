const { sendEmail } = require("../services/email");
const { getSettings, DEFAULTS } = require("./getSettings");

// Shown in every email
const BUSINESS = {
    name: "Wipe & Wash",
    address: "1/1-P, Pechs-06, Shara-E-Faisal, Karachi"
};

// Numbers come from Admin > Settings. An email still goes if they cannot be read.
const numbers = () => getSettings().catch(() => DEFAULTS);

// Customer input must never be read as HTML
const safe = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const money = (value) => `Rs. ${Number(value).toLocaleString("en-PK")}`;

const niceDate = (value) =>
    new Date(`${value}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const orderRows = (order) => [
    ["Order ID", order._id],
    ["Service", order.service],
    ["Quantity", order.serviceDetails?.quantity ?? 1],
    ...(order.bookingDate ? [["Date", niceDate(order.bookingDate)], ["Time", order.timeSlot], ["Area", order.area]] : []),
    ["Address", order.address],
    ["Total", money(order.price)]
];

// Email apps ignore most <style> rules, so the CSS is written inline on tables
const layout = ({ phone, color = "#ffcc00", badge, title, name, message, body = "", button }) => `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f2f5f9;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f5f9;padding:28px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:14px;overflow:hidden;">
    <tr><td style="background:#061d35;padding:22px 28px;color:#ffffff;font-size:20px;font-weight:bold;">
        ${safe(BUSINESS.name)}
    </td></tr>
    <tr><td style="height:5px;background:${color};font-size:0;line-height:0;">&nbsp;</td></tr>
    <tr><td style="padding:28px;">
        <span style="display:inline-block;background:${color};color:${color === "#ffcc00" ? "#061d35" : "#ffffff"};border-radius:20px;padding:5px 14px;font-size:12px;font-weight:bold;">${badge}</span>
        <h1 style="margin:16px 0 10px;font-size:22px;color:#061d35;">${title}</h1>
        <p style="margin:0 0 6px;font-size:15px;line-height:1.6;">Hello ${safe(name)},</p>
        <p style="margin:0;font-size:15px;line-height:1.6;color:#475569;">${message}</p>
        ${body}
        ${button ? `<p style="margin:26px 0 0;text-align:center;"><a href="${button.url}" style="display:inline-block;background:#16a34a;color:#ffffff;text-decoration:none;font-weight:bold;font-size:14px;padding:13px 26px;border-radius:30px;">${button.label}</a></p>` : ""}
    </td></tr>
    <tr><td style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:18px 28px;text-align:center;font-size:12px;line-height:1.7;color:#64748b;">
        ${safe(phone)}<br>${safe(BUSINESS.address)}
    </td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

const orderTable = (order) => `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:22px;border:1px solid #e2e8f0;border-radius:10px;font-size:14px;">
    ${orderRows(order).map(([label, value]) => `
    <tr>
        <td style="padding:11px 14px;border-bottom:1px solid #eef2f6;color:#64748b;width:34%;">${label}</td>
        <td style="padding:11px 14px;border-bottom:1px solid #eef2f6;font-weight:bold;text-align:right;">${safe(value)}</td>
    </tr>`).join("")}
</table>`;

const whatsappButton = (order, number) => ({
    label: "Chat with us on WhatsApp",
    url: `https://wa.me/92${number.replace(/\D/g, "").replace(/^(92|0)/, "")}?text=${encodeURIComponent(`Hello, I have a question about my order ${order._id}`)}`
});

const plainText = (name, message, order) =>
    `Hello ${name},\n\n${message}\n\n${orderRows(order).map(([label, value]) => `${label}: ${value}`).join("\n")}\n\n${BUSINESS.name}`;

const sendOrderOtpEmail = async (to, name, otp) => {
    const subject = "Verify Your Cleaning Service Order";
    const text = `Hello ${name},\n\nYour order verification code is: ${otp}\n\nIt is valid for 2 minutes. Please do not share it.`;
    const { phone } = await numbers();
    const html = layout({
        phone,
        badge: "VERIFY EMAIL",
        title: "Your verification code",
        name,
        message: "Enter this code on the website to confirm your order.",
        body: `
        <div style="margin:22px 0 14px;background:#f1f5f9;border:2px dashed #061d35;border-radius:12px;padding:18px;text-align:center;font-size:34px;font-weight:bold;letter-spacing:10px;color:#061d35;">${safe(otp)}</div>
        <p style="margin:0;font-size:13px;color:#64748b;text-align:center;">Valid for 2 minutes. Please do not share this code.</p>`
    });

    return await sendEmail(to, subject, text, html);
};

const sendOrderConfirmationEmail = async (to, name, order) => {
    const message = "Your order has been confirmed. Here are your booking details.";
    const { phone, whatsapp } = await numbers();
    const html = layout({
        phone,
        color: "#16a34a",
        badge: "CONFIRMED",
        title: "Your booking is confirmed",
        name,
        message,
        body: orderTable(order),
        button: whatsappButton(order, whatsapp)
    });

    return await sendEmail(to, "Your Cleaning Service Order is Confirmed", plainText(name, message, order), html);
};

// status: [subject, message, colour]
const STATUS_EMAILS = {
    "Confirmed": ["Your order is confirmed", "Your booking has been confirmed.", "#16a34a"],
    "In Progress": ["Your order is in progress", "Our team has started working on your order.", "#2563eb"],
    "Completed": ["Work completed", "Your cleaning work is complete. Thank you for choosing us!", "#16a34a"],
    "Cancelled": ["Your order has been cancelled", "Your order has been cancelled. Please contact us if this is a mistake.", "#dc2626"]
};

const sendOrderStatusEmail = async (order) => {
    const [subject, message, color] = STATUS_EMAILS[order.status];
    const { phone, whatsapp } = await numbers();
    const html = layout({
        phone,
        color,
        badge: order.status.toUpperCase(),
        title: subject,
        name: order.firstName,
        message,
        body: orderTable(order),
        button: whatsappButton(order, whatsapp)
    });

    return await sendEmail(order.email, subject, plainText(order.firstName, message, order), html);
};

module.exports = {
    sendOrderOtpEmail,
    sendOrderConfirmationEmail,
    sendOrderStatusEmail
};
