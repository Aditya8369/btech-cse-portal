export const STORAGE_PROGRESS = "btech_cse_progress_v1";
export const STORAGE_NOTES = "btech_cse_notes_v1";

export let progressState = JSON.parse(localStorage.getItem(STORAGE_PROGRESS) || "{}");
export let notesState = JSON.parse(localStorage.getItem(STORAGE_NOTES) || "{}");

export function saveState() {
  localStorage.setItem(STORAGE_PROGRESS, JSON.stringify(progressState));
  localStorage.setItem(STORAGE_NOTES, JSON.stringify(notesState));
}

export function showToast(msg) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.remove("opacity-0", "translate-y-4");
  setTimeout(() => t.classList.add("opacity-0", "translate-y-4"), 2200);
}

export function renderMarkdown(md) {
  if (!md) return '<p class="text-stoneMuted italic">No notes yet.</p>';
  return md
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/^### (.*$)/gim, '<h3 class="font-serif text-base font-semibold mt-3 mb-1">$1</h3>')
    .replace(/^## (.*$)/gim, '<h2 class="font-serif text-lg font-semibold mt-4 mb-1.5">$1</h2>')
    .replace(/^# (.*$)/gim, '<h1 class="font-serif text-xl font-bold mt-4 mb-2">$1</h1>')
    .replace(/\*\*(.*?)\*\*/gim, "<strong>$1</strong>")
    .replace(/\`(.*?)\`/gim, '<code class="px-1 py-0.5 bg-cream rounded font-mono text-xs">$1</code>')
    .replace(/^\- (.*$)/gim, '<li class="ml-4 list-disc">$1</li>')
    .replace(/\n/gim, "<br />");
}
