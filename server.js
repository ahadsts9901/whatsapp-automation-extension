const express = require("express");
const cors = require("cors");
const { Client, LocalAuth } = require("whatsapp-web.js");
const QRCode = require("qrcode");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

let qrCode = "";
let isConnected = false;

const client = new Client({
    authStrategy: new LocalAuth()
});

client.on("qr", async (qr) => {
    qrCode = await QRCode.toDataURL(qr);
    isConnected = false;
});

client.on("ready", () => {
    isConnected = true;
    qrCode = "";
    console.log("WhatsApp Connected");
});

client.initialize();

app.get("/status", (req, res) => {
    res.json({
        connected: isConnected,
        qr: qrCode
    });
});

app.post("/send-message", async (req, res) => {
    try {
        const { number, message } = req.body;

        await client.sendMessage(
            `${number}@c.us`,
            message
        );

        res.json({
            success: true
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

app.listen(3000, () => console.log("Server running on port 3000"));