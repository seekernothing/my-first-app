const express = require("express");
const router = express.Router();
const multer = require("multer");
const pdfParse = require("pdf-parse");
const Prescription = require("../models/Prescription");
const { analyzePrescription } = require("../services/gemini");

const upload = multer({ storage: multer.memoryStorage() });

router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: "No file uploaded" });
    }

    // Extract text from PDF
    let rawText = "";
    try {
      const pdfData = await pdfParse(req.file.buffer);
      rawText = pdfData.text || "";
    } catch (pdfError) {
      console.warn("PDF parse warning:", pdfError.message);
      rawText = "Could not extract text from this PDF. It may be image-based.";
    }

    // Analyze with Gemini AI
    const analysis = await analyzePrescription(rawText);

    // Generate PharmEasy search URLs for OTC medicines
    const otcLinks = (analysis.otcMedicines || []).map((med) => ({
      name: med.name || "Unknown",
      generic: med.generic || "",
      price: med.price || "N/A",
      dosage: med.dosage || "",
      form: med.form || "Tablet",
      url: `https://pharmeasy.in/search/all?name=${encodeURIComponent(
        med.searchTerm || med.name || ""
      )}`,
    }));

    // Build counts for the initial message
    const medicines = analysis.medicines || [];
    const rxCount = medicines.filter((m) => m.type === "Rx").length;
    const otcCount = medicines.filter((m) => m.type === "OTC").length;
    const totalCount = medicines.length;

    let initialMessage;
    if (totalCount > 0) {
      initialMessage = `I've analyzed your document. I found ${totalCount} medicine${
        totalCount !== 1 ? "s" : ""
      } — ${rxCount} prescription-only and ${otcCount} over-the-counter. What would you like to know?`;
    } else {
      initialMessage = `I've analyzed your document. ${
        analysis.summary || "Ask me anything about it."
      } What would you like to know?`;
    }

    const timeStr = new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });

    // Save to MongoDB
    const prescription = new Prescription({
      fileName: req.file.originalname || "document.pdf",
      rawText,
      analysis: {
        doctor: analysis.doctor || { name: "Unknown", hospital: "Unknown" },
        patient: analysis.patient || {
          name: "Unknown",
          age: "N/A",
          gender: "N/A",
          bloodGroup: "N/A",
        },
        date: analysis.date || "N/A",
        medicines,
        doctorNotes: analysis.doctorNotes || "",
        summary: analysis.summary || "",
      },
      otcLinks,
      chatHistory: [{ role: "ai", text: initialMessage, time: timeStr }],
    });

    const saved = await prescription.save();

    return res.json({
      success: true,
      prescriptionId: saved._id,
      analysis: saved.analysis,
      otcLinks: saved.otcLinks,
      initialMessage,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return res
      .status(500)
      .json({ success: false, error: error.message || "Internal server error" });
  }
});

module.exports = router;
