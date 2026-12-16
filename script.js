const storageKey = "daybreak.tasks.v1";
const grid = document.querySelector("#calendarGrid");
const list = document.querySelector("#taskList");
const form = document.querySelector("#taskForm");
const input = document.querySelector("#taskInput");
const priority = document.querySelector("#priority");
const today = new Date();
let selected = new Date(today.getFullYear(), today.getMonth(), today.getDate());
let shownMonth = new Date(today.getFullYear(), today.getMonth(), 1);
let tasks = loadTasks();

function dateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
function loadTasks() {
  try { const data = JSON.parse(localStorage.getItem(storageKey) || "[]"); return Array.isArray(data) ? data.filter(t => t && typeof t.text === "string" && /^\d{4}-\d{2}-\d{2}$/.test(t.date)) : []; }
  catch { return []; }
}
function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(tasks)); }
  catch { alert("This browser could not save your plan. Free up local storage and try again."); }
}
function renderCalendar() {
  document.querySelector("#monthLabel").textContent = shownMonth.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  grid.replaceChildren();
  const first = new Date(shownMonth.getFullYear(), shownMonth.getMonth(), 1);
  const start = new Date(first); start.setDate(first.getDate() - ((first.getDay() + 6) % 7));
  for (let i = 0; i < 42; i++) {
    const date = new Date(start); date.setDate(start.getDate() + i);
    const button = document.createElement("button");
    button.type = "button"; button.className = "day"; button.textContent = date.getDate();
    if (date.getMonth() !== shownMonth.getMonth()) button.classList.add("outside");
    if (dateKey(date) === dateKey(selected)) button.classList.add("selected");
    if (dateKey(date) === dateKey(today)) button.classList.add("today");
    button.setAttribute("aria-label", date.toLocaleDateString(undefined, { dateStyle: "full" }));
    button.addEventListener("click", () => { selected = date; shownMonth = new Date(date.getFullYear(), date.getMonth(), 1); render(); });
    grid.append(button);
  }
}
function renderTasks() {
  const dayTasks = tasks.filter(task => task.date === dateKey(selected));
  list.replaceChildren();
  document.querySelector("#emptyState").hidden = dayTasks.length > 0;
  dayTasks.forEach(task => {
    const item = document.createElement("li"); item.className = `task${task.done ? " done" : ""}`;
    const check = document.createElement("input"); check.type = "checkbox"; check.checked = task.done; check.setAttribute("aria-label", `Complete ${task.text}`);
    check.addEventListener("change", () => { task.done = check.checked; save(); renderTasks(); });
    const title = document.createElement("span"); title.className = "task-title"; title.textContent = task.text;
    const tag = document.createElement("span"); tag.className = `tag ${task.priority}`; tag.textContent = task.priority;
    const remove = document.createElement("button"); remove.className = "remove"; remove.type = "button"; remove.textContent = "×"; remove.setAttribute("aria-label", `Delete ${task.text}`);
    remove.addEventListener("click", () => { tasks = tasks.filter(entry => entry.id !== task.id); save(); render(); });
    item.append(check, title, tag, remove); list.append(item);
  });
  const done = dayTasks.filter(task => task.done).length;
  const percent = dayTasks.length ? Math.round(done / dayTasks.length * 100) : 0;
  document.querySelector("#progressNumber").textContent = `${percent}%`;
  document.querySelector(".progress-ring").style.setProperty("--progress", `${percent}%`);
  document.querySelector("#progressLabel").textContent = `${done} of ${dayTasks.length} done`;
  document.querySelector("#taskCount").textContent = `${dayTasks.length} ${dayTasks.length === 1 ? "task" : "tasks"}`;
  document.querySelector("#selectedDateLabel").textContent = dateKey(selected) === dateKey(today) ? "Today" : selected.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
}
function render() {
  renderCalendar(); renderTasks();
  document.querySelector("#dateLabel").textContent = selected.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }).toUpperCase();
}
form.addEventListener("submit", event => {
  event.preventDefault();
  const text = input.value.trim(); if (!text) return;
  tasks.push({ id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`, text, date: dateKey(selected), priority: priority.value, done: false });
  save(); input.value = ""; render();
});
document.querySelector("#prevMonth").addEventListener("click", () => { shownMonth.setMonth(shownMonth.getMonth() - 1); renderCalendar(); });
document.querySelector("#nextMonth").addEventListener("click", () => { shownMonth.setMonth(shownMonth.getMonth() + 1); renderCalendar(); });
document.querySelector("#todayButton").addEventListener("click", () => { selected = new Date(today); shownMonth = new Date(today.getFullYear(), today.getMonth(), 1); render(); });
render();
