function getFriendlyError(status) {
  if (status === 429 || status === 503) {
    return "AI assistant is busy right now. Please try again in a moment.";
  }
  if (status === 504) {
    return "AI request timed out. Please try again in a moment.";
  }
  return "AI assistant is temporarily unavailable. Please try again in a moment.";
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "AI assistant is not configured on the server yet." });
  }

  try {
    const { prompt, stream = false, language } = req.body || {};
    let explanationLanguage = "English";
    if (language === "hi") explanationLanguage = "Hindi in Devanagari script";
    if (language === "hinglish") explanationLanguage = "Hinglish (a natural mix of Hindi and English in Latin script)";
    if (typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({ error: "Please enter a question or prompt." });
    }

    const models = [
      "gemini-3.5-flash-lite",
      "gemini-3.5-flash",
      "gemini-flash-latest"
    ];
    let lastError = "";
    let lastStatus = 500;

    for (const model of models) {
      const endpoint = stream ? "streamGenerateContent?alt=sse&" : "generateContent?";
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:${endpoint}key=${apiKey}`;

      // Retry up to 2 times on temporary 503/429 spikes
      for (let attempt = 1; attempt <= 2; attempt++) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000);

        try {
          const response = await fetch(apiUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: controller.signal,
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt.trim() }] }],
              systemInstruction: {
                parts: [
                  {
                    text: `You are an expert B.Tech CSE professor. Give clear, concise, exam-oriented answers formatted with clean Markdown (bold headings, bullets, code/formulas where helpful). Write explanations in ${explanationLanguage}. Keep all technical terms and code in English.`
                  }
                ]
              }
            })
          });

          if (response.ok) {
            if (stream && response.body) {
              res.writeHead(200, {
                "Content-Type": "text/event-stream; charset=utf-8",
                "Cache-Control": "no-cache, no-transform",
                "Connection": "keep-alive"
              });
              const reader = response.body.getReader();
              const decoder = new TextDecoder();
              let buffer = "";
              while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split("\n");
                buffer = lines.pop() || "";
                for (const line of lines) {
                  const trimmed = line.trim();
                  if (!trimmed.startsWith("data:")) continue;
                  const payload = trimmed.slice(5).trim();
                  if (!payload || payload === "[DONE]") continue;
                  try {
                    const parsed = JSON.parse(payload);
                    const chunkText = parsed?.candidates?.[0]?.content?.parts?.[0]?.text;
                    if (chunkText) {
                      res.write(`data: ${JSON.stringify({ text: chunkText, model })}\n\n`);
                    }
                  } catch {
                    // Ignore partial or malformed SSE frames
                  }
                }
              }
              res.write("data: [DONE]\n\n");
              return res.end();
            }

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
        } catch (fetchErr) {
          if (fetchErr?.name === "AbortError") {
            lastStatus = 504;
            lastError = "Upstream request timed out";
          } else {
            lastStatus = 502;
            lastError = fetchErr?.message || "Network error";
          }
          console.error(`[AI] ${model} (attempt ${attempt}) error:`, lastError);
          break;
        } finally {
          clearTimeout(timeoutId);
        }
      }
    }

    return res.status(lastStatus).json({ error: getFriendlyError(lastStatus) });
  } catch (err) {
    console.error("[AI] Handler error:", err);
    return res.status(500).json({ error: getFriendlyError(500) });
  }
}
