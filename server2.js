import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fetch from "node-fetch";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

// 🔒 Safety check
if (!OPENAI_API_KEY) {
  console.error("❌ OPENAI_API_KEY missing");
}

// ✅ CORS (Netlify frontend allowed)
app.use(cors({
  origin: "https://ts-eagleai.netlify.app",
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type"]
}));

app.use(express.json());
app.options("*", cors());

// ================= ROOT =================
app.get("/", (req, res) => {
  res.send("✅ EagleAI server is running");
});

// ================= CHAT =================
app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ reply: "Message missing" });
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "system", content: "You are EagleAI, a helpful AI assistant." },
          { role: "user", content: message }
        ],
        temperature: 0.7
      })
    });

    const data = await response.json();

    if (!data.choices) {
      console.error("❌ OpenAI error:", data);
      return res.status(500).json({ reply: "AI failed to respond" });
    }

    const reply = data.choices[0].message.content;
    res.json({ reply });

  } catch (err) {
    console.error("❌ CHAT ERROR:", err);
    res.status(500).json({ reply: "Server error" });
  }
});

// ================= IMAGE =================
app.post("/api/image", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt missing" });
    }

    const response = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-image-1",
        prompt,
        size: "512x512"
      })
    });

    const data = await response.json();

    if (!data.data) {
      console.error("❌ Image error:", data);
      return res.status(500).json({ error: "Image generation failed" });
    }

    res.json({ url: data.data[0].url });

  } catch (err) {
    console.error("❌ IMAGE ERROR:", err);
    res.status(500).json({ error: "Image generation failed" });
  }
});

// ================= START =================
app.listen(PORT, () => {
  console.log(`✅ EagleAI server running on port ${PORT}`);
});
