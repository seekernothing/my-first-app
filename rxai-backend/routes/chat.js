const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Prescription = require("../models/Prescription");
const { chatWithDocument } = require("../services/gemini");

router.post("/chat", async (req, res) => {
  try {
    const { prescriptionId, message } = req.body;

    if (!prescriptionId || !message) {
      return res.status(400).json({
        success: false,
        error: "prescriptionId and message are required",
      });
    }

    // Validate ObjectId before querying to avoid a mongoose cast error
    if (!mongoose.Types.ObjectId.isValid(prescriptionId)) {
      return res
        .status(400)
        .json({ success: false, error: "Invalid prescriptionId" });
    }

    const prescription = await Prescription.findById(prescriptionId);
    if (!prescription) {
      return res
        .status(404)
        .json({ success: false, error: "Prescription not found" });
    }

    const reply = await chatWithDocument(
      prescription.rawText,
      prescription.chatHistory,
      message
    );

    const timeStr = new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });

    prescription.chatHistory.push({ role: "u", text: message, time: timeStr });
    prescription.chatHistory.push({ role: "ai", text: reply, time: timeStr });
    await prescription.save();

    return res.json({ success: true, reply, time: timeStr });
  } catch (error) {
    console.error("Chat error:", error);
    return res
      .status(500)
      .json({ success: false, error: error.message || "Internal server error" });
  }
});

module.exports = router;
