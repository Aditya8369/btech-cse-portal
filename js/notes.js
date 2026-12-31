import { progressState, notesState, saveState, showToast, renderMarkdown } from "./storage.js";

export const notesCtx = {
  activeUnitId: null,
  activeUnitMeta: { code: "", title: "", topics: "" }
};

let onStateChange = () => {};

export function initNotes(cb) {
  onStateChange = cb;
}

    const drawer = document.getElementById("notesDrawer");
    const drawerBackdrop = document.getElementById("notesDrawerBackdrop");
    let previewMode = false;
    window.openNotesDrawer = function(unitId, code, title, topics = "") {
      notesCtx.activeUnitId = unitId;
      notesCtx.activeUnitMeta = { code, title, topics };
      document.getElementById("drawerUnitCode").textContent = code;
      document.getElementById("drawerUnitTitle").textContent = title;
      const note = notesState[unitId] || { content: "", tags: "" };
      document.getElementById("noteTextarea").value = note.content || "";
      document.getElementById("noteTagsInput").value = (note.tags || []).join(", ");
      previewMode = false;
      document.getElementById("noteTextarea").classList.remove("hidden");
      document.getElementById("notePreviewBox").classList.add("hidden");
      const errBox = document.getElementById("drawerAiError");
      if (errBox) {
        errBox.textContent = "";
        errBox.classList.add("hidden");
      }
      document.getElementById("togglePreviewBtn").textContent = "Preview";
      highlightStatusBtns(progressState[unitId] || "none");
      drawerBackdrop.classList.remove("hidden");
      drawer.classList.remove("translate-x-full");
    };

    function closeNotesDrawer() {
      drawerBackdrop.classList.add("hidden");
      drawer.classList.add("translate-x-full");
    }

    function highlightStatusBtns(st) {
      document.querySelectorAll(".status-btn").forEach(btn => {
        btn.classList.remove("bg-amberSoft", "border-amberMid", "text-amberDeep");
        if (btn.dataset.status === st) {
          btn.classList.add("bg-amberSoft", "border-amberMid", "text-amberDeep");
        }
      });
    }

    document.getElementById("closeDrawerBtn").addEventListener("click", closeNotesDrawer);
    drawerBackdrop.addEventListener("click", closeNotesDrawer);

    document.querySelectorAll(".status-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        if (!notesCtx.activeUnitId) return;
        progressState[notesCtx.activeUnitId] = btn.dataset.status;
        highlightStatusBtns(btn.dataset.status);
        saveState();
        onStateChange();
      });
    });

    document.getElementById("togglePreviewBtn").addEventListener("click", () => {
      previewMode = !previewMode;
      const ta = document.getElementById("noteTextarea");
      const pv = document.getElementById("notePreviewBox");
      if (previewMode) {
        pv.innerHTML = renderMarkdown(ta.value);
        ta.classList.add("hidden");
        pv.classList.remove("hidden");
        document.getElementById("togglePreviewBtn").textContent = "Edit";
      } else {
        ta.classList.remove("hidden");
        pv.classList.add("hidden");
        document.getElementById("togglePreviewBtn").textContent = "Preview";
      }
    });

    document.getElementById("saveNoteBtn").addEventListener("click", () => {
      if (!notesCtx.activeUnitId) return;
      const content = document.getElementById("noteTextarea").value.trim();
      const tags = document.getElementById("noteTagsInput").value.split(",").map(t => t.trim()).filter(Boolean);
      if (content) {
        notesState[notesCtx.activeUnitId] = { content, tags, updatedAt: new Date().toISOString() };
        showToast("Note saved locally!");
      } else {
        delete notesState[notesCtx.activeUnitId];
        showToast("Empty note removed");
      }
      saveState();
      onStateChange();
      renderAllNotes();
      closeNotesDrawer();
    });

    document.getElementById("deleteNoteBtn").addEventListener("click", () => {
      if (!notesCtx.activeUnitId) return;
      delete notesState[notesCtx.activeUnitId];
      saveState();
      onStateChange();
      renderAllNotes();
      closeNotesDrawer();
      showToast("Note deleted");
    });

    // AI Assistant buttons inside Notes Drawer

    export function renderAllNotes(getAllUnits) {
      const container = document.getElementById("allNotesContainer");
      const unitMap = Object.fromEntries(getAllUnits().map(u => [u.id, u]));
      const keys = Object.keys(notesState);
      if (!keys.length) {
        container.innerHTML = `<div class="col-span-full bg-white rounded-2xl border border-warmBorder p-12 text-center text-stoneMuted">No notes yet. Open any unit in the Syllabus view and click <strong>+ Add Note</strong>.</div>`;
        return;
      }
      container.innerHTML = keys.map(id => {
        const u = unitMap[id] || { title: id, courseCode: "UNIT", sem: "" };
        const n = notesState[id];
        return `
          <div class="bg-white rounded-2xl border border-warmBorder p-5 shadow-sm flex flex-col justify-between gap-4 hover:border-amberMid transition">
            <div>
              <div class="flex items-center justify-between gap-2 mb-2">
                <span class="font-mono text-[11px] font-medium px-2 py-0.5 rounded bg-amberSoft text-amberDeep">${u.courseCode}</span>
                <span class="text-[11px] text-stoneMuted">${u.sem}</span>
              </div>
              <h4 class="font-serif font-semibold text-base mb-2">${u.title}</h4>
              <div class="text-xs text-stoneMuted leading-relaxed line-clamp-4">${renderMarkdown(n.content)}</div>
            </div>
            <div class="pt-3 border-t border-warmBorder flex items-center justify-between gap-2">
              <div class="flex flex-wrap gap-1">${(n.tags || []).map(t => `<span class="px-2 py-0.5 rounded-full text-[10px] bg-cream border border-warmBorder">#${t}</span>`).join("")}</div>
              <button onclick="openNotesDrawer('${id}', '${u.courseCode.replace(/'/g, "\\'")}', '${u.title.replace(/'/g, "\\'")}')" class="text-xs font-medium text-amberDeep hover:underline shrink-0">Edit</button>
            </div>
          </div>
        `;
      }).join("");
    }

    // Export / Import JSON
    document.getElementById("exportNotesBtn").addEventListener("click", () => {
      const data = JSON.stringify({ progress: progressState, notes: notesState, exportedAt: new Date().toISOString() }, null, 2);
      const blob = new Blob([data], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "btech-cse-study-backup.json";
      a.click();
      URL.revokeObjectURL(url);
      showToast("Backup downloaded!");
    });
