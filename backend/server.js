const express = require("express");
const cors = require("cors");
const crypto = require("crypto");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3000;

// Temporary in-memory store
let challenges = {};

// ========================
// 1. Generate Challenge
// ========================
app.get("/challenge/:deviceId", (req, res) => {
    const { deviceId } = req.params;

    const challenge = crypto.randomBytes(16).toString("hex");

    // store challenge for that device
    challenges[deviceId] = challenge;

    res.json({ challenge });
});

// ========================
// 2. Verify Device
// ========================
app.post("/verify", (req, res) => {
    const { deviceId, signature } = req.body;

    const challenge = challenges[deviceId];

    if (!challenge) {
        return res.status(400).json({ message: "No challenge found" });
    }

    // Simulated key (same logic as ESP32 must use)
    const key = crypto
        .createHash("sha256")
        .update(deviceId + "PUF_SECRET")
        .digest("hex");

    const expectedSignature = crypto
        .createHmac("sha256", key)
        .update(challenge)
        .digest("hex");

    if (signature === expectedSignature) {
        return res.json({ success: true, message: "Authenticated" });
    } else {
        return res.status(401).json({ success: false, message: "Invalid device" });
    }
});

// ========================
// 3. Receive Data
// ========================
app.post("/data", (req, res) => {
    const { deviceId, data } = req.body;

    console.log("📡 Data received from:", deviceId);
    console.log("📊 Encrypted Data:", data);

    // For now just print (we decrypt later)
    res.json({ message: "Data received" });
});

// ========================
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});