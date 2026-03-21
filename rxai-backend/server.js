require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const os = require("os");

const Prescription = require("./models/Prescription");
const uploadRoute = require("./routes/upload");
const chatRoute = require("./routes/chat");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// Routes
app.use("/api", uploadRoute);
app.use("/api", chatRoute);

// Get prescription by ID
app.get("/api/prescription/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, error: "Invalid ID" });
    }
    const doc = await Prescription.findById(req.params.id);
    if (!doc) return res.status(404).json({ success: false, error: "Not found" });
    return res.json({ success: true, prescription: doc });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// Health check
app.get("/health", (req, res) =>
  res.json({ status: "ok", time: new Date().toISOString() })
);

// Listen on all interfaces so phones on the same Wi-Fi can reach this server
app.listen(PORT, "0.0.0.0", () => {
  console.log("\n🚀 RxAI backend is running!\n");

  // Print every IPv4 LAN address so the user knows exactly what to put in config.ts
  const nets = os.networkInterfaces();
  const found = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === "IPv4" && !net.internal) {
        found.push(`   http://${net.address}:${PORT}`);
      }
    }
  }

  if (found.length > 0) {
    console.log("📱 Copy one of these into  src/config.ts  →  API_URL:");
    found.forEach((url) => console.log(url));
  } else {
    console.log(`📱 Use your machine's local IP: http://<your-ip>:${PORT}`);
  }

  console.log(
    `\n   (also reachable at http://localhost:${PORT} from this machine)\n`
  );
});
