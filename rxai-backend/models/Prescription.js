const mongoose = require("mongoose");

const MedicineSchema = new mongoose.Schema({
  name: String,
  dosage: String,
  frequency: String,
  duration: String,
  type: String,
  purpose: String,
});

const OtcLinkSchema = new mongoose.Schema({
  name: String,
  generic: String,
  price: String,
  dosage: String,
  form: String,
  url: String,
});

const ChatMessageSchema = new mongoose.Schema({
  role: String,
  text: String,
  time: String,
});

const PrescriptionSchema = new mongoose.Schema({
  fileName: String,
  rawText: String,
  analysis: {
    doctor: { name: String, hospital: String },
    patient: {
      name: String,
      age: String,
      gender: String,
      bloodGroup: String,
    },
    date: String,
    medicines: [MedicineSchema],
    doctorNotes: String,
    summary: String,
  },
  otcLinks: [OtcLinkSchema],
  chatHistory: [ChatMessageSchema],
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Prescription", PrescriptionSchema);
