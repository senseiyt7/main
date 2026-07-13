require("dotenv").config();

const express = require("express");
const nodemailer = require("nodemailer");
const cors = require("cors");

const app = express();

/* =========================
   MIDDLEWARE
========================= */
app.use(cors({
    origin: [
        "https://stackvra.com",
        "https://www.stackvra.com"
    ]
}));
app.use(express.json());

/* =========================
   EMAIL TRANSPORTER
========================= */
const transporter = nodemailer.createTransport({
    host: "smtp.zoho.com",
    port: 465,
    secure: true,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

/* =========================
   ROUTE
========================= */
app.post("/send", async (req, res) => {
    try {
        const { name, email, phone, message, plan } = req.body;

        /* =========================
           VALIDATION
        ========================= */
        if (!name || !email || !message) {
            return res.status(400).json({
                success: false,
                error: "Missing required fields"
            });
        }

        /* =========================
           EMAIL TO YOU
        ========================= */
        const mailToYou = {
            from: `"Stackvra" <${process.env.EMAIL_USER}>`,
            to: process.env.EMAIL_USER,
            replyTo: email,
            subject: `New ${plan || "General"} Inquiry - Stackvra`,
            text: `
New Contact Request:

Name: ${name}
Email: ${email}
Phone: ${phone || "Not provided"}
Plan: ${plan || "N/A"}

Message:
${message}
            `
        };

        /* =========================
           AUTO REPLY TO CLIENT
        ========================= */
        const mailToClient = {
            from: `"Stackvra" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: "We received your request - Stackvra",
            text: `
Hi ${name},

Thank you for contacting Stackvra.

We have received your request for the ${plan || "General"} pack.

Our team will review it and get back to you shortly.

— Stackvra Team
            `
        };

        /* =========================
           SEND EMAILS
        ========================= */
        await transporter.sendMail(mailToYou);
        await transporter.sendMail(mailToClient);

        return res.json({ success: true });

    } catch (err) {
        console.log("EMAIL ERROR:", err);

        return res.status(500).json({
            success: false,
            error: "Failed to send email"
        });
    }
});

/* =========================
   SERVER START
========================= */
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Stackvra backend running on port ${PORT}`);
});