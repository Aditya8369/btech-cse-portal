import { SYLLABUS } from "../data/syllabus.js";
import { progressState, notesState, saveState, showToast } from "./storage.js";
import { initNotes, notesCtx, renderAllNotes } from "./notes.js";
import { initAiTutor } from "./ai.js";
import { drawAlgo } from "./labs/algo.js";
import { drawLogic } from "./labs/logic.js";
import { drawFiber } from "./labs/fiber.js";
import { drawCpu } from "./labs/cpu.js";
import { drawMatrix } from "./labs/matrix.js";
import { drawChem } from "./labs/chem.js";
import { drawFuzzy } from "./labs/fuzzy.js";
import { drawPySlice } from "./labs/python.js";
import { drawRecursion } from "./labs/recursion.js";
import { drawPointers } from "./labs/pointers.js";
import "./labs/web.js";
import "./labs/comm.js";
import "./labs/linux.js";

let currentSem = "sem1";
let currentCat = "ALL";
let searchQuery = "";

    function getAllUnits() {
      const list = [];
      ["sem1", "sem2"].forEach(semKey => {
        SYLLABUS[semKey].courses.forEach(c => {
          c.units.forEach(u => list.push({ ...u, courseCode: c.code, courseName: c.name, sem: SYLLABUS[semKey].label }));
        });
      });
      return list;
    }

    function updateStats() {
      const allUnits = getAllUnits();
      const completed = allUnits.filter(u => progressState[u.id] === "completed").length;
      const pct = allUnits.length ? Math.round((completed / allUnits.length) * 100) : 0;
      document.getElementById("statProgressPct").textContent = pct + "%";
      document.getElementById("statProgressBar").style.width = pct + "%";
      document.getElementById("statProgressText").textContent = `${completed} of ${allUnits.length} units completed`;
      document.getElementById("statNotesCount").textContent = Object.keys(notesState).length;
    }

    function getStatusBadge(status) {
      if (status === "completed") return '<span class="px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">✓ Completed</span>';
      if (status === "in-progress") return '<span class="px-2 py-0.5 rounded-full text-[11px] font-medium bg-amberSoft text-amberDeep border border-amberLight">◐ In Progress</span>';
      if (status === "revision") return '<span class="px-2 py-0.5 rounded-full text-[11px] font-medium bg-rose-50 text-rose-700 border border-rose-200">↺ Revision</span>';
      return '<span class="px-2 py-0.5 rounded-full text-[11px] font-medium bg-stone-100 text-stoneMuted">Not Started</span>';
    }

    function renderCourseCard(course) {
      const matchSearch = (text) => !searchQuery || text.toLowerCase().includes(searchQuery.toLowerCase());
      const courseMatches = matchSearch(course.name) || matchSearch(course.code) || course.units.some(u => matchSearch(u.title) || matchSearch(u.topics));
      if (!courseMatches) return "";
      if (currentCat !== "ALL" && course.category !== currentCat) return "";

      const completedCount = course.units.filter(u => progressState[u.id] === "completed").length;
      const unitPct = course.units.length ? Math.round((completedCount / course.units.length) * 100) : 0;

      const unitsHtml = course.units.map(u => {
        const st = progressState[u.id] || "none";
        const hasNote = !!notesState[u.id];
        return `
          <div class="accordion-item border-t border-warmBorder">
            <div class="flex items-start justify-between gap-3 py-3 px-4 cursor-pointer hover:bg-cream/60 transition" onclick="this.parentElement.classList.toggle('open')">
              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="text-sm font-medium text-charcoal">${u.title}</span>
                  ${getStatusBadge(st)}
                  ${hasNote ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-mono bg-amberSoft text-amberDeep">📝 Note</span>' : ''}
                </div>
              </div>
              <svg class="w-4 h-4 text-stoneMuted shrink-0 mt-0.5 accordion-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </div>
            <div class="accordion-content">
              <div class="accordion-inner px-4 pb-4 pt-1 bg-cream/40">
                <p class="text-xs sm:text-sm text-stoneMuted leading-relaxed">${u.topics}</p>
                <div class="mt-3 flex flex-wrap items-center gap-2 no-print">
                  <button onclick="openNotesDrawer('${u.id}', '${course.code.replace(/'/g, "\\'")}', '${u.title.replace(/'/g, "\\'")}', '${u.topics.replace(/'/g, "\\'")}')" class="px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-warmBorder hover:border-amberMid hover:bg-amberSoft/40 transition shadow-sm">
                    ${hasNote ? "Edit Note & AI" : "+ Add Note / AI"}
                  </button>
                  <button onclick="quickToggleComplete('${u.id}')" class="px-3 py-1.5 rounded-lg text-xs font-medium ${st === 'completed' ? 'bg-emerald-600 text-white' : 'bg-amberSoft text-amberDeep border border-amberLight hover:bg-amberLight'} transition">
                    ${st === 'completed' ? "✓ Marked Complete" : "Mark Complete"}
                  </button>
                  ${u.id === 's1-c-u5' || u.id === 's2-py-u3' ? `<button onclick="openSimulation('recursion')" class="px-3 py-1.5 rounded-lg text-xs font-medium bg-cream text-charcoal border border-warmBorder hover:border-amberMid transition">Visual Lab →</button>` : ''}
                </div>
              </div>
            </div>
          </div>
        `;
      }).join("");

      const labsHtml = course.labs && course.labs.length ? `
        <div class="border-t border-warmBorder bg-amberSoft/20 px-4 py-3">
          <p class="text-[11px] font-mono font-semibold uppercase tracking-wider text-amberDeep mb-2">Lab / Practicals</p>
          <ul class="grid grid-cols-1 md:grid-cols-2 gap-1 text-xs text-stoneMuted">
            ${course.labs.map(l => `<li class="flex items-start gap-1.5"><span class="text-amberDeep">•</span><span>${l}</span></li>`).join("")}
          </ul>
        </div>
      ` : "";

      return `
        <div class="bg-white rounded-2xl border border-warmBorder shadow-sm overflow-hidden transition hover:border-amberMid/60 animate-fade-slide">
          <div class="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2 mb-1.5">
                <span class="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-md bg-amberSoft text-amberDeep border border-amberLight">${course.code}</span>
                <span class="text-[11px] font-medium px-2 py-0.5 rounded-md bg-cream border border-warmBorder text-stoneMuted">${course.category}</span>
                <span class="text-[11px] font-mono text-stoneMuted">${course.credits} Credits</span>
              </div>
              <h3 class="font-serif text-xl font-semibold text-charcoal">${course.name}</h3>
              <p class="text-xs text-stoneMuted mt-1">${course.hours} · ${course.marks} · Min Pass: ${course.passing}</p>
            </div>
            <div class="shrink-0 w-full sm:w-36">
              <div class="flex items-center justify-between text-[11px] font-mono mb-1">
                <span class="text-stoneMuted">${completedCount}/${course.units.length} units</span>
                <span class="text-amberDeep font-semibold">${unitPct}%</span>
              </div>
              <div class="w-full h-1.5 bg-amberSoft rounded-full overflow-hidden">
                <div class="h-full bg-amberDeep rounded-full transition-all duration-300" style="width:${unitPct}%"></div>
              </div>
            </div>
          </div>
          ${unitsHtml}
          ${labsHtml}
        </div>
      `;
    }

    function renderSyllabus() {
      const container = document.getElementById("syllabusContainer");
      let html = "";
      if (currentSem === "compare") {
        html = `
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h2 class="font-serif text-2xl font-semibold mb-4 flex items-center justify-between">
                <span>Semester I</span>
                <span class="text-xs font-mono font-normal px-2.5 py-1 rounded-full bg-amberSoft text-amberDeep">20 Credits</span>
              </h2>
              <div class="space-y-4">${SYLLABUS.sem1.courses.map(renderCourseCard).join("")}</div>
            </div>
            <div>
              <h2 class="font-serif text-2xl font-semibold mb-4 flex items-center justify-between">
                <span>Semester II</span>
                <span class="text-xs font-mono font-normal px-2.5 py-1 rounded-full bg-amberSoft text-amberDeep">20 Credits</span>
              </h2>
              <div class="space-y-4">${SYLLABUS.sem2.courses.map(renderCourseCard).join("")}</div>
            </div>
          </div>
        `;
      } else {
        const sem = SYLLABUS[currentSem];
        const cards = sem.courses.map(renderCourseCard).filter(Boolean).join("");
        html = cards || `<div class="bg-white rounded-2xl border border-warmBorder p-12 text-center text-stoneMuted">No matching courses or topics found.</div>`;
      }
      container.innerHTML = html;
      updateStats();
    }

    window.quickToggleComplete = function(unitId) {
      progressState[unitId] = progressState[unitId] === "completed" ? "none" : "completed";
      saveState();
      renderSyllabus();
      showToast(progressState[unitId] === "completed" ? "Unit marked complete!" : "Unit reset to not started");
    };

    // Drawer Logic

initNotes(() => renderSyllabus());
initAiTutor(() => notesCtx.activeUnitMeta);

    document.getElementById("importNotesInput").addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (parsed.progress) progressState = parsed.progress;
          if (parsed.notes) notesState = parsed.notes;
          saveState();
          renderSyllabus();
          renderAllNotes(getAllUnits);
          showToast("Backup imported successfully!");
        } catch {
          showToast("Invalid JSON file");
        }
      };
      reader.readAsText(file);
    });

    // View Switching
    document.querySelectorAll(".nav-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const view = btn.dataset.view;
        document.querySelectorAll(".nav-btn").forEach(b => {
          b.classList.remove("bg-amberSoft", "text-amberDeep");
          b.classList.add("text-stoneMuted");
        });
        document.querySelectorAll(`.nav-btn[data-view="${view}"]`).forEach(b => {
          b.classList.add("bg-amberSoft", "text-amberDeep");
          b.classList.remove("text-stoneMuted");
        });
        document.getElementById("view-syllabus").classList.toggle("hidden", view !== "syllabus");
        document.getElementById("view-animations").classList.toggle("hidden", view !== "animations");
        document.getElementById("view-notes").classList.toggle("hidden", view !== "notes");
        if (view === "notes") renderAllNotes(getAllUnits);
        if (view === "animations") initActiveSim();
      });
    });

    // Semester & Category Filters
    document.querySelectorAll(".sem-tab").forEach(btn => {
      btn.addEventListener("click", () => {
        currentSem = btn.dataset.sem;
        document.querySelectorAll(".sem-tab").forEach(b => {
          b.classList.remove("bg-amberSoft", "text-amberDeep");
          b.classList.add("text-stoneMuted");
        });
        btn.classList.add("bg-amberSoft", "text-amberDeep");
        btn.classList.remove("text-stoneMuted");
        renderSyllabus();
      });
    });

    document.querySelectorAll(".cat-chip").forEach(btn => {
      btn.addEventListener("click", () => {
        currentCat = btn.dataset.cat;
        document.querySelectorAll(".cat-chip").forEach(b => {
          b.className = "cat-chip px-3 py-1 rounded-full text-xs font-medium bg-white border border-warmBorder text-stoneMuted hover:border-amberMid";
        });
        btn.className = "cat-chip px-3 py-1 rounded-full text-xs font-medium bg-charcoal text-white";
        renderSyllabus();
      });
    });

    document.getElementById("globalSearch").addEventListener("input", (e) => {
      searchQuery = e.target.value.trim();
      renderSyllabus();
    });

    // ======================= VISUAL ANIMATIONS LAB =======================
    let activeSim = "algo";
    function selectSimTab(simId) {
      if (typeof stopRecPlay === "function" && simId !== "recursion") stopRecPlay();
      activeSim = simId;
      document.querySelectorAll(".sim-tab").forEach(b => {
        const isActive = b.dataset.sim === simId;
        b.className = isActive
          ? "sim-tab px-3.5 py-2 rounded-xl text-xs font-medium bg-amberSoft text-amberDeep border border-amberLight transition-all"
          : "sim-tab px-3.5 py-2 rounded-xl text-xs font-medium bg-white text-stoneMuted border border-warmBorder hover:border-amberMid transition-all";
      });
      document.querySelectorAll(".sim-panel").forEach(p => p.classList.add("hidden"));
      document.getElementById(`sim-${activeSim}`).classList.remove("hidden");
      initActiveSim();
    }

    window.openSimulation = function(simId) {
      document.querySelectorAll(".nav-btn").forEach(b => {
        const isAnim = b.dataset.view === "animations";
        b.classList.toggle("bg-amberSoft", isAnim);
        b.classList.toggle("text-amberDeep", isAnim);
        b.classList.toggle("text-stoneMuted", !isAnim);
      });
      document.getElementById("view-syllabus").classList.add("hidden");
      document.getElementById("view-notes").classList.add("hidden");
      document.getElementById("view-animations").classList.remove("hidden");
      selectSimTab(simId);
      window.scrollTo({ top: 0, behavior: "smooth" });
    };

    document.querySelectorAll(".sim-tab").forEach(btn => {
      btn.addEventListener("click", () => selectSimTab(btn.dataset.sim));
    });

    function initActiveSim() {
      if (activeSim === "algo") drawAlgo();
      if (activeSim === "logic") drawLogic();
      if (activeSim === "fiber") drawFiber();
      if (activeSim === "cpu") drawCpu();
      if (activeSim === "matrix") drawMatrix();
      if (activeSim === "chem") drawChem();
      if (activeSim === "fuzzy") drawFuzzy();
      if (activeSim === "python") drawPySlice();
      if (activeSim === "recursion") drawRecursion();
      if (activeSim === "pointers") drawPointers();
    }



    // Initial boot
    window.addEventListener("DOMContentLoaded", () => {
      renderSyllabus();
    });
