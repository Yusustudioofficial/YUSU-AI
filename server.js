import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(express.static("public"));

let ai = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, chatReady: Boolean(ai) });
});

app.post("/api/chat", async (req, res) => {
  try {
    if (!ai) return res.status(503).json({ error: "Chat AI is not connected yet. Add GEMINI_API_KEY on the hosting service." });
    const message = String(req.body?.message || "").trim();
    if (!message) return res.status(400).json({ error: "Please enter a message." });
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      contents: message,
      config: { systemInstruction: "You are YUSU AI by Yusu Studio Official. Be concise, creative, and helpful." }
    });
    res.json({ answer: response.text }); "I couldn't produce a response. Please try again." });
  } catch (err) {
    console.error("Chat error:", err);
    res.status(500).json({ error: "Chat request failed. Check the server logs and API configuration." });
  }
});

// These four tools are intentionally marked as not connected.
// They must not claim that real media has been generated.
app.post("/api/generate", (req, res) => {
  const tool = String(req.body?.tool || "");
  const labels = { music: "Music AI", voice: "Voice AI", video: "Video AI", design: "Design AI" };
  if (!labels[tool]) return res.status(400).json({ error: "Unknown tool." });
  res.status(501).json({
    message: `${labels[tool]} is shown in the YUSU AI interface, but its generation provider has not been connected yet.`
  });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`YUSU AI running on port ${port}`));
