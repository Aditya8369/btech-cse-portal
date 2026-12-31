    // --- SIM 13: Recursion & Call Stack ---
    let recSteps = [];
    let recStepIdx = 0;
    let recTimer = null;

    function buildRecursionSteps(fn, n) {
      const val = Math.max(1, Math.min(6, Number(n) || 4));
      const steps = [];
      const stack = [];

      if (fn === "factorial") {
        steps.push({ stack: [], line: -1, phase: "Ready", msg: `Ready to trace factorial(${val}). Click Play or Step to start.`, result: "--" });
        for (let k = val; k >= 1; k--) {
          if (k === 1) {
            stack.push({ label: "factorial(1)", status: "base case → 1", tone: "base" });
            steps.push({
              stack: stack.map(f => ({ ...f })),
              line: 1,
              phase: "Base Case",
              msg: "Reached base case factorial(1) = 1. Now unwinding the stack.",
              result: "--"
            });
          } else {
            stack.push({ label: `factorial(${k})`, status: `waiting for ${k} * factorial(${k - 1})`, tone: "push" });
            steps.push({
              stack: stack.map(f => ({ ...f })),
              line: 2,
              phase: "Push Frame",
              msg: `Pushed factorial(${k}); pausing to evaluate factorial(${k - 1}).`,
              result: "--"
            });
          }
        }
        let acc = 1;
        stack.pop();
        for (let k = 2; k <= val; k++) {
          const prev = acc;
          acc = k * prev;
          stack[stack.length - 1] = { label: `factorial(${k})`, status: `returns ${k} × ${prev} = ${acc}`, tone: "ret" };
          steps.push({
            stack: stack.map(f => ({ ...f })),
            line: 2,
            phase: "Unwind / Return",
            msg: `factorial(${k - 1}) returned ${prev}, so factorial(${k}) returns ${k} × ${prev} = ${acc}.`,
            result: k === val ? String(acc) : "--"
          });
          stack.pop();
        }
        if (val === 1) {
          steps[steps.length - 1].result = "1";
        } else {
          steps.push({
            stack: [],
            line: -1,
            phase: "Done",
            msg: `Call stack empty. Final result: factorial(${val}) = ${acc}.`,
            result: String(acc)
          });
        }
      } else {
        steps.push({ stack: [], line: -1, phase: "Ready", msg: `Ready to trace power(2, ${val}). Click Play or Step to start.`, result: "--" });
        for (let k = val; k >= 0; k--) {
          if (k === 0) {
            stack.push({ label: "power(2, 0)", status: "base case → 1", tone: "base" });
            steps.push({
              stack: stack.map(f => ({ ...f })),
              line: 1,
              phase: "Base Case",
              msg: "Reached base case power(2, 0) = 1. Now unwinding the stack.",
              result: "--"
            });
          } else {
            stack.push({ label: `power(2, ${k})`, status: `waiting for 2 * power(2, ${k - 1})`, tone: "push" });
            steps.push({
              stack: stack.map(f => ({ ...f })),
              line: 2,
              phase: "Push Frame",
              msg: `Pushed power(2, ${k}); pausing to evaluate power(2, ${k - 1}).`,
              result: "--"
            });
          }
        }
        let acc = 1;
        stack.pop();
        for (let k = 1; k <= val; k++) {
          const prev = acc;
          acc = 2 * prev;
          stack[stack.length - 1] = { label: `power(2, ${k})`, status: `returns 2 × ${prev} = ${acc}`, tone: "ret" };
          steps.push({
            stack: stack.map(f => ({ ...f })),
            line: 2,
            phase: "Unwind / Return",
            msg: `power(2, ${k - 1}) returned ${prev}, so power(2, ${k}) returns 2 × ${prev} = ${acc}.`,
            result: k === val ? String(acc) : "--"
          });
          stack.pop();
        }
        steps.push({
          stack: [],
          line: -1,
          phase: "Done",
          msg: `Call stack empty. Final result: power(2, ${val}) = ${acc}.`,
          result: String(acc)
        });
      }
      return steps;
    }

    function getRecCodeLines(fn) {
      if (fn === "factorial") {
        return [
          "int factorial(int n) {",
          "  if (n <= 1) return 1;",
          "  return n * factorial(n - 1);",
          "}"
        ];
      }
      return [
        "int power(int base, int n) {",
        "  if (n == 0) return 1;",
        "  return base * power(base, n - 1);",
        "}"
      ];
    }

    function stopRecPlay() {
      if (recTimer) {
        clearInterval(recTimer);
        recTimer = null;
      }
      const playBtn = document.getElementById("btnRecPlay");
      if (playBtn) playBtn.textContent = "Play";
    }

    function resetRecursion() {
      stopRecPlay();
      const fn = document.getElementById("recFnSelect").value;
      const nInput = document.getElementById("recNInput");
      const clamped = Math.max(1, Math.min(6, Number(nInput.value) || 4));
      nInput.value = clamped;
      recSteps = buildRecursionSteps(fn, clamped);
      recStepIdx = 0;
      drawRecursion();
    }

    export function drawRecursion() {
      const fn = document.getElementById("recFnSelect").value;
      if (!recSteps.length) {
        recSteps = buildRecursionSteps(fn, document.getElementById("recNInput").value);
      }
      const st = recSteps[Math.min(recStepIdx, recSteps.length - 1)];
      const lines = getRecCodeLines(fn);
      document.getElementById("recCodeBox").innerHTML = lines.map((line, i) => `
        <div class="px-2 py-0.5 rounded ${st.line === i ? 'bg-amberDeep/40 text-amberLight font-semibold' : ''}">${line.replace(/</g, "&lt;")}</div>
      `).join("");

      document.getElementById("recStatus").textContent = `Step ${recStepIdx}/${recSteps.length - 1}: ${st.msg}`;
      document.getElementById("recDepth").textContent = st.stack.length;
      document.getElementById("recPhase").textContent = st.phase;
      document.getElementById("recResult").textContent = st.result;

      const cv = document.getElementById("canvasRecursion");
      if (!cv) return;
      const ctx = cv.getContext("2d");
      ctx.clearRect(0, 0, cv.width, cv.height);

      ctx.strokeStyle = "#E7E5E4";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(40, cv.height - 26);
      ctx.lineTo(cv.width - 40, cv.height - 26);
      ctx.stroke();

      ctx.fillStyle = "#57534E";
      ctx.font = "11px JetBrains Mono";
      ctx.textAlign = "center";
      ctx.fillText("Call Stack (bottom → top)", cv.width / 2, cv.height - 9);

      if (!st.stack.length) {
        ctx.fillStyle = "#A8A29E";
        ctx.font = "13px Inter";
        ctx.fillText("Stack is empty", cv.width / 2, cv.height / 2);
        return;
      }

      const frameH = 34;
      const gap = 6;
      const frameW = cv.width - 140;
      const startX = 70;
      st.stack.forEach((frame, idx) => {
        const y = cv.height - 34 - (idx + 1) * frameH - idx * gap;
        const isTop = idx === st.stack.length - 1;
        if (frame.tone === "base") {
          ctx.fillStyle = "#ECFDF5";
          ctx.strokeStyle = "#10B981";
        } else if (frame.tone === "ret") {
          ctx.fillStyle = "#FEF3C7";
          ctx.strokeStyle = "#D97706";
        } else {
          ctx.fillStyle = isTop ? "#FEF3C7" : "#FFFFFF";
          ctx.strokeStyle = isTop ? "#D97706" : "#D6D3D1";
        }
        ctx.lineWidth = isTop ? 2 : 1.5;
        ctx.beginPath();
        ctx.roundRect(startX, y, frameW, frameH, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#1C1917";
        ctx.font = "600 12px JetBrains Mono";
        ctx.textAlign = "left";
        ctx.fillText(frame.label, startX + 12, y + 21);

        ctx.fillStyle = "#57534E";
        ctx.font = "11px Inter";
        ctx.textAlign = "right";
        ctx.fillText(frame.status, startX + frameW - 12, y + 21);

        if (isTop) {
          ctx.fillStyle = "#D97706";
          ctx.font = "700 10px JetBrains Mono";
          ctx.textAlign = "right";
          ctx.fillText("TOP →", startX - 8, y + 21);
        }
      });
    }

    document.getElementById("btnRecStep").addEventListener("click", () => {
      stopRecPlay();
      if (!recSteps.length) resetRecursion();
      if (recStepIdx < recSteps.length - 1) {
        recStepIdx++;
        drawRecursion();
      }
    });

    document.getElementById("btnRecPlay").addEventListener("click", () => {
      if (recTimer) {
        stopRecPlay();
        return;
      }
      if (!recSteps.length) resetRecursion();
      if (recStepIdx >= recSteps.length - 1) {
        recStepIdx = 0;
        drawRecursion();
      }
      document.getElementById("btnRecPlay").textContent = "Pause";
      recTimer = setInterval(() => {
        if (recStepIdx >= recSteps.length - 1) {
          stopRecPlay();
          return;
        }
        recStepIdx++;
        drawRecursion();
      }, 850);
    });

    document.getElementById("btnRecReset").addEventListener("click", resetRecursion);
    document.getElementById("recFnSelect").addEventListener("change", resetRecursion);
    document.getElementById("recNInput").addEventListener("change", resetRecursion);

    // Privacy Notice Modal
    const privacyModal = document.getElementById("privacyModal");
    const openPrivacyModalBtn = document.getElementById("openPrivacyModalBtn");
    if (privacyModal && openPrivacyModalBtn) {
      openPrivacyModalBtn.addEventListener("click", () => {
        privacyModal.showModal();
      });

      // Fallback light-dismiss for browsers without native <dialog closedby="any">
      if (!("closedBy" in HTMLDialogElement.prototype)) {
        const isOutsideModal = (e) => {
          const r = privacyModal.getBoundingClientRect();
          return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        };
        let pressedOutside = false;
        privacyModal.addEventListener("pointerdown", (e) => {
          pressedOutside = isOutsideModal(e);
        });
        privacyModal.addEventListener("pointerup", (e) => {
          if (pressedOutside && isOutsideModal(e)) privacyModal.close();
          pressedOutside = false;
        });
      }
    }

