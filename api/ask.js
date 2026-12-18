// Vercel serverless endpoint for REMIETECH AI Calculator.
// Set OPENAI_API_KEY in Vercel Project Settings > Environment Variables.
module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: "OPENAI_API_KEY is missing. Add it in Vercel Environment Variables and redeploy."
    });
  }

  try {
    const { question = "", image = null } = req.body || {};
    const prompt = String(question).trim();

    if (!prompt && !image) {
      return res.status(400).json({ error: "Please enter a question or capture a photo." });
    }
    if (image && (typeof image !== "string" || !/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(image))) {
      return res.status(400).json({ error: "The uploaded image format is not supported. Use JPEG, PNG or WebP." });
    }
    if (image && image.length > 5_500_000) {
      return res.status(413).json({ error: "Image is too large. Please capture a smaller or closer photo." });
    }

    const userContent = [];
    userContent.push({
      type: "text",
      text: prompt || "Read the question in this image carefully, then solve it. Show the key working and give the final answer clearly."
    });
    if (image) {
      userContent.push({ type: "image_url", image_url: { url: image, detail: "high" } });
    }

    const upstream = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + apiKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content: "You are REMIETECH AI, a precise educational mathematics assistant built into a scientific calculator. For photographed questions, first transcribe what is visible. If any part is unclear, say exactly what is unclear instead of guessing. Solve step by step in concise, readable plain text, preserve mathematical notation, and clearly label the final answer. For non-mathematical questions, answer helpfully and accurately."
          },
          { role: "user", content: userContent }
        ]
      })
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const message = data && data.error && data.error.message
        ? data.error.message
        : "The AI provider rejected the request (HTTP " + upstream.status + ").";
      return res.status(upstream.status === 401 ? 502 : 502).json({ error: message });
    }

    const answer = data.choices && data.choices[0] && data.choices[0].message
      ? data.choices[0].message.content
      : "";
    if (!answer) {
      return res.status(502).json({ error: "The AI provider returned an empty answer. Please try again." });
    }

    return res.status(200).json({ answer });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Unexpected server error." });
  }
};
