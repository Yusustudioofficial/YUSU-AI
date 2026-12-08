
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
  res.json({
    ok: true,
    chatReady: Boolean(ai),
    imageReady: Boolean(process.env.FAL_KEY)
  });
});

app.post("/api/chat", async (req, res) => {
  try {
    if (!ai) return res.status(503).json({ error: "Chat AI is not connected yet. Add GEMINI_API_KEY on the hosting service." });

    const message = String(req.body?.message || "").trim();
    if (!message) return res.status(400).json({ error: "Please enter a message." });

    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      contents: message,
      config: {
        systemInstruction: "You are YUSU AI by Yusu Studio Official. Be concise, creative, and helpful."
      }
    });

    res.json({ answer: response.text });
  } catch (err) {
    console.error("Chat error:", err);
    res.status(500).json({ error: "Chat request failed. Check the server logs and API configuration." });
  }
});

app.post("/api/image-generate", async (req, res) => {
  try {
    if (!process.env.FAL_KEY) {
      return res.status(503).json({ error: "Image generation is not connected yet. Add FAL_KEY in Render environment settings." });
    }

    const prompt = String(req.body?.prompt || "").trim();
    if (!prompt) return res.status(400).json({ error: "Please describe your image." });
    if (prompt.length > 2000) return res.status(400).json({ error: "Image description is too long." });

    const sizes = ["square", "square_hd", "portrait_4_3", "portrait_16_9", "landscape_4_3", "landscape_16_9"];
    const requestedSize = String(req.body?.image_size || "square");
    const imageSize = sizes.includes(requestedSize) ? requestedSize : "square";

    const response = await fetch("https://fal.run/fal-ai/flux/schnell", {
      method: "POST",
      headers: {
        "Authorization": `Key ${process.env.FAL_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        prompt,
        image_size: imageSize,
        num_images: 1,
        output_format: "jpeg",
        enable_safety_checker: true
      })
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error("fal.ai error:", response.status, data);
      return res.status(502).json({ error: "Image provider failed. Check your fal.ai account and credits." });
    }

    const generatedImage = data.images?.[0];

    if (!generatedImage?.url) {
      return res.status(502).json({ error: "No image was returned. Please try again." });
    }

    res.json({
      imageUrl: generatedImage.url,
      width: generatedImage.width,
      height: generatedImage.height,
      prompt
    });
  } catch (err) {
    console.error("Image generation error:", err);
    res.status(500).json({ error: "Image generation failed. Please try again later." });
  }
});

app.post("/api/generate", (req, res) => {
  const tool = String(req.body?.tool || "");
  const labels = {
    music: "Music AI",
    voice: "Voice AI",
    video: "Video AI",
    design: "Design AI"
  };

  if (!labels[tool]) {
    return res.status(400).json({ error: "Unknown tool." });
  }

  if (tool === "design") {
    return res.status(501).json({
      message: "Use the image generation endpoint for Design AI."
    });
  }

  res.status(501).json({
    message: `${labels[tool]} is not connected yet.`
  });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`YUSU AI running on port ${port}`));
