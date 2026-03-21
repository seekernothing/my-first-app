const Groq = require("groq-sdk");

// Using Groq (free, no billing required) with Llama 3.3 70B
// Sign up at console.groq.com to get a free API key
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

function extractJSON(text) {
  let cleaned = text.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
  }
  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function analyzePrescription(pdfText) {
  const systemPrompt = `You are a medical prescription and medical report analyzer. Analyze the document text and return ONLY a valid JSON object. No markdown, no backticks, no explanation — just raw JSON.

Use this exact structure:
{
  "doctor": { "name": "Dr. Full Name", "hospital": "Hospital Name, City" },
  "patient": { "name": "Patient Name", "age": "age", "gender": "Male/Female", "bloodGroup": "if mentioned or N/A" },
  "date": "prescription date",
  "medicines": [
    {
      "name": "Medicine Name",
      "dosage": "e.g. 500mg",
      "frequency": "e.g. 3x daily",
      "duration": "e.g. 7 days",
      "type": "Rx or OTC",
      "purpose": "brief purpose"
    }
  ],
  "doctorNotes": "any doctor notes or instructions",
  "summary": "2-3 line summary",
  "otcMedicines": [
    {
      "name": "Brand name suggestion",
      "generic": "Generic name + strength + pack info",
      "price": "approximate price in INR with rupee symbol",
      "dosage": "dosage from prescription",
      "form": "Tablet/Capsule/Syrup etc",
      "searchTerm": "search term for pharmeasy"
    }
  ]
}

Rules:
- If it is a medical report (blood test, scan), list findings/abnormal values under "medicines" with type "Finding"
- For reports: if any finding has a commonly available OTC supplement or remedy (e.g. Vitamin D deficiency → Cholecalciferol, B12 deficiency → Methylcobalamin, Iron deficiency → Iron supplements, etc.), include those in otcMedicines with appropriate dosage suggestions
- Only set otcMedicines to [] if there are truly no OTC-treatable findings
- If text is unreadable, return the structure with summary: "Could not fully parse the document."
- Return ONLY valid JSON. Nothing else.`;

  const response = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: `Analyze this medical document:\n\n${pdfText}` },
    ],
    temperature: 0.1,
    max_tokens: 2048,
  });

  const responseText = response.choices[0]?.message?.content || "";
  const parsed = extractJSON(responseText);

  if (!parsed) {
    return {
      doctor: { name: "Unknown", hospital: "Unknown" },
      patient: { name: "Unknown", age: "N/A", gender: "N/A", bloodGroup: "N/A" },
      date: "N/A",
      medicines: [],
      doctorNotes: "",
      summary: "Could not fully parse the document. Please upload a clearer version.",
      otcMedicines: [],
    };
  }

  return parsed;
}

async function chatWithDocument(rawText, chatHistory, userMessage) {
  const historyText = (chatHistory || [])
    .map((msg) => `${msg.role === "u" ? "User" : "Assistant"}: ${msg.text}`)
    .join("\n");

  const systemPrompt = `You are RxAI, a helpful medical document assistant. The user has uploaded a medical document. Here is the extracted text:

--- DOCUMENT TEXT ---
${rawText}
--- END DOCUMENT ---

Rules:
- Only answer questions about THIS document
- If something is not in the document, say so clearly
- Explain medical terms simply
- Always add: "I am an AI assistant, not a doctor. Please consult your doctor for medical advice."
- Keep responses to 2-4 paragraphs
- Do NOT make up information`;

  const messages = [{ role: "system", content: systemPrompt }];

  // Add previous chat history
  for (const msg of (chatHistory || [])) {
    if (msg.role === "u") messages.push({ role: "user", content: msg.text });
    else if (msg.role === "ai") messages.push({ role: "assistant", content: msg.text });
  }

  messages.push({ role: "user", content: userMessage });

  const response = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages,
    temperature: 0.3,
    max_tokens: 1024,
  });

  return response.choices[0]?.message?.content || "I could not generate a response. Please try again.";
}

module.exports = { analyzePrescription, chatWithDocument };
