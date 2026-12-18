// Vercel serverless endpoint for REMIETECH AI Calculator.
// Set GEMINI_API_KEY in Vercel Project Settings > Environment Variables.
module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: "GEMINI_API_KEY is missing. Add your Google Gemini API key in Vercel Environment Variables, then redeploy."
    });
  }

  try {
    const { question = "", image = null } = req.body || {};
    const prompt = String(question).trim();

    if (!prompt && !image) {
      return res.status(400).json({ error: "Please enter a question or capture a photo." });
    }

    const parts = [{
      text: prompt || "Read the question in this image carefully, transcribe it, solve it step by step, and clearly state the final answer. If any part is unclear, say so instead of guessing."
    }];

    if (image) {
      if (typeof image !== "string") {
        return res.status(400).json({ error: "Invalid image data." });
      }
      const match = image.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/i);
      if (!match) {
        return res.status(400).json({ error: "Unsupported image. Please use JPEG, PNG or WebP." });
      }
      if (image.length > 5_500_000) {
        return res.status(413).json({ error: "Image is too large. Please capture a smaller or closer photo." });
      }
      parts.push({
        inlineData: {
          mimeType: match[1].toLowerCase().replace("image/jpg", "image/jpeg"),
          data: match[2]
        }
      });
    }

    const upstream = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "x-goog-api-key": apiKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: "You are REMIETECH AI, a precise educational assistant inside a scientific calculator. For photographed questions, read and transcribe the question accurately before solving. Never invent unreadable symbols; explain what is unclear. Give concise step-by-step working and clearly label the final answer. Use plain text and readable mathematical notation."
            }]
          },
          contents: [{ role: "user", parts }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 2048 }
        })
      }
    );

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const message = data?.error?.message || "Gemini rejected the request (HTTP " + upstream.status + ").";
      return res.status(502).json({ error: message });
    }

    const answer = (data.candidates?.[0]?.content?.parts || [])
      .map(part => part.text || "")
      .join("\n")
      .trim();

    if (!answer) {
      const reason = data.promptFeedback?.blockReason;
      return res.status(502).json({
        error: reason
          ? "Gemini could not process this request: " + reason
          : "Gemini returned no text. Please try another photo or question."
      });
    }

    return res.status(200).json({ answer });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Unexpected server error." });
  }
};
