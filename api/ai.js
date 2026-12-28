export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "GEMINI_API_KEY is not set in Vercel environment variables." });
  }

  try {
    const { prompt } = req.body || {};
    if (!prompt) {
      return res.status(400).json({ error: "Missing prompt in request body." });
    }

    const models = [
      "gemini-3.5-flash-lite",
      "gemini-3.5-flash",
      "gemini-flash-latest"
    ];
    let lastError = "";
    let lastStatus = 500;

    for (const model of models) {
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

      // Retry up to 2 times on temporary 503/429 spikes
      for (let attempt = 1; attempt <= 2; attempt++) {
        const response = await fetch(apiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            systemInstruction: {
              parts: [
                {
                  text: "You are an expert B.Tech CSE professor. Give clear, concise, exam-oriented answers formatted with clean Markdown (bold headings, bullets, code/formulas where helpful)."
                }
              ]
            }
          })
        });

        if (response.ok) {
          const data = await response.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "No response generated.";
          return res.status(200).json({ text, model });
        }

        lastStatus = response.status;
        lastError = await response.text();
        console.error(`[AI] ${model} (attempt ${attempt}) failed (${lastStatus}):`, lastError);

        if ((lastStatus === 503 || lastStatus === 429) && attempt < 2) {
          await new Promise((r) => setTimeout(r, 800));
          continue;
        }
        break;
      }
    }

    return res.status(lastStatus).json({ error: lastError });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Internal server error" });
  }
}
