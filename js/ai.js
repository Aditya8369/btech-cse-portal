import { showToast, renderMarkdown } from "./storage.js";


    // Gemini API helper (uses Vercel serverless /api/ai endpoint with optional SSE streaming)
    export async function callGemini(promptText, onChunk) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 25000);
      try {
        const res = await fetch("/api/ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: promptText, stream: Boolean(onChunk) }),
          signal: controller.signal
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          let fallback = "AI assistant is temporarily unavailable. Please try again in a moment.";
          if (res.status === 429 || res.status === 503) {
            fallback = "AI assistant is busy right now. Please try again in a moment.";
          } else if (res.status === 504) {
            fallback = "AI request timed out. Please try again in a moment.";
          }
          throw new Error(data.error || fallback);
        }
        const contentType = res.headers.get("content-type") || "";
        if (onChunk && contentType.includes("text/event-stream") && res.body) {
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let buffer = "";
          let fullText = "";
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
                if (parsed.text) {
                  fullText += parsed.text;
                  onChunk(fullText, parsed.text);
                }
              } catch {}
            }
          }
          if (!fullText) throw new Error("AI assistant returned an empty response. Please try again.");
          return fullText;
        }
        const data = await res.json().catch(() => ({}));
        if (!data.text) {
          throw new Error("AI assistant returned an empty response. Please try again.");
        }
        if (onChunk) onChunk(data.text, data.text);
        return data.text;
      } catch (err) {
        if (err && err.name === "AbortError") {
          throw new Error("AI request timed out. Please try again in a moment.");
        }
        if (err && err.name === "TypeError") {
          throw new Error("Could not reach the AI assistant. Check your connection and try again.");
        }
        throw err;
      } finally {
        clearTimeout(timeoutId);
      }
    }


export function initAiTutor(getActiveUnitMeta) {
    let drawerAiBusy = false;
    async function runDrawerAi(kind) {
      if (drawerAiBusy) return;
      drawerAiBusy = true;
      const spinner = document.getElementById("aiSpinner");
      const errBox = document.getElementById("drawerAiError");
      const ta = document.getElementById("noteTextarea");
      const aiBtns = ["btnAiNotes", "btnAiExplain", "btnAiQuiz"].map(id => document.getElementById(id));

      errBox.textContent = "";
      errBox.classList.add("hidden");
      spinner.classList.remove("hidden");
      spinner.classList.add("inline-flex");
      aiBtns.forEach(btn => {
        btn.disabled = true;
        btn.classList.add("opacity-60", "cursor-not-allowed");
      });

      try {
        let prompt = "";
        if (kind === "notes") {
          prompt = `Generate 7-mark exam-oriented study notes in Markdown for Subject: ${getActiveUnitMeta().code}, Unit: ${getActiveUnitMeta().title}. Syllabus topics: ${getActiveUnitMeta().topics}. Include: Definition, Key Points, Formula/Syntax, Example, and Exam Tip.`;
        } else if (kind === "explain") {
          prompt = `Explain simply (ELI5 with a visual analogy) for a 1st-year B.Tech CSE student: ${getActiveUnitMeta().code} - ${getActiveUnitMeta().title}. Topics: ${getActiveUnitMeta().topics}`;
        } else if (kind === "quiz") {
          prompt = `Create 5 quick MCQs or Viva questions with answers for ${getActiveUnitMeta().code} - ${getActiveUnitMeta().title}. Topics: ${getActiveUnitMeta().topics}`;
        }
        const prefix = ta.value ? `${ta.value}\n\n---\n\n` : "";
        const reply = await callGemini(prompt, (fullText) => {
          ta.value = prefix + fullText;
          ta.scrollTop = ta.scrollHeight;
        });
        ta.value = prefix + reply;
        showToast("AI content added to note! Click Save Note.");
      } catch (err) {
        const msg = (err && err.message) ? err.message : "AI assistant is busy right now. Please try again in a moment.";
        errBox.textContent = msg;
        errBox.classList.remove("hidden");
        showToast(msg);
      } finally {
        spinner.classList.add("hidden");
        spinner.classList.remove("inline-flex");
        aiBtns.forEach(btn => {
          btn.disabled = false;
          btn.classList.remove("opacity-60", "cursor-not-allowed");
        });
        drawerAiBusy = false;
      }
    }

    document.getElementById("btnAiNotes").addEventListener("click", () => runDrawerAi("notes"));
    document.getElementById("btnAiExplain").addEventListener("click", () => runDrawerAi("explain"));
    document.getElementById("btnAiQuiz").addEventListener("click", () => runDrawerAi("quiz"));


    // Floating Ask AI Tutor Panel
    const aiPanel = document.getElementById("aiTutorPanel");
    document.getElementById("fabAiTutor").addEventListener("click", () => aiPanel.classList.toggle("hidden"));
    document.getElementById("closeAiTutorBtn").addEventListener("click", () => aiPanel.classList.add("hidden"));

    let aiTutorBusy = false;
    document.getElementById("aiTutorForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (aiTutorBusy) return;
      const input = document.getElementById("aiTutorInput");
      const submitBtn = document.getElementById("aiTutorSubmit");
      const box = document.getElementById("aiTutorMessages");
      const q = input.value.trim();
      if (!q) return;

      aiTutorBusy = true;
      input.value = "";
      input.disabled = true;
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
      submitBtn.classList.add("opacity-60", "cursor-not-allowed");

      box.innerHTML += `<div class="p-2.5 rounded-xl bg-charcoal text-white ml-6">${q.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</div>`;
      const loadingId = "ai-load-" + Date.now();
      box.innerHTML += `<div id="${loadingId}" class="p-2.5 rounded-xl bg-cream border border-warmBorder text-stoneMuted mr-6 flex items-center gap-2"><svg class="w-3.5 h-3.5 animate-spin text-amberDeep shrink-0" viewBox="0 0 24 24" fill="none"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z"></path></svg><span>Thinking...</span></div>`;
      box.scrollTop = box.scrollHeight;

      try {
        let streamEl = null;
        const reply = await callGemini(`Student doubt (B.Tech CSE Sem 1/2): ${q}`, (fullText) => {
          if (!streamEl) {
            const loader = document.getElementById(loadingId);
            streamEl = document.createElement("div");
            streamEl.className = "p-3 rounded-xl bg-amberSoft/50 border border-amberLight text-charcoal mr-4 leading-relaxed";
            if (loader) loader.replaceWith(streamEl);
            else box.appendChild(streamEl);
          }
          streamEl.innerHTML = renderMarkdown(fullText);
          box.scrollTop = box.scrollHeight;
        });
        if (!streamEl) {
          document.getElementById(loadingId).outerHTML = `<div class="p-3 rounded-xl bg-amberSoft/50 border border-amberLight text-charcoal mr-4 leading-relaxed">${renderMarkdown(reply)}</div>`;
        }
      } catch (err) {
        const msg = (err && err.message) ? err.message : "AI assistant is busy right now. Please try again in a moment.";
        const safeMsg = msg.replace(/&/g, "&amp;").replace(/</g, "&lt;");
        document.getElementById(loadingId).outerHTML = `<div class="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 mr-4">${safeMsg}</div>`;
      } finally {
        input.disabled = false;
        submitBtn.disabled = false;
        submitBtn.textContent = "Send";
        submitBtn.classList.remove("opacity-60", "cursor-not-allowed");
        aiTutorBusy = false;
        input.focus();
      }
      box.scrollTop = box.scrollHeight;
    });

}
