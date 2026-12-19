"use strict";
const M = window.TaskFlowModel;
const $ = id => document.getElementById(id);
const form = $("task-form");
const titleInput = $("task-title");
const categoryInput = $("task-category");
const dueInput = $("task-due");
const taskList = $("task-list");
const storageStatus = $("storage-status");
let storage;
try { storage = window.localStorage; } catch (_) { storage = null; }
const initial = M.loadFromLocalStorage(storage);
let tasks = initial.tasks;
let editingId = null;
let status = "all";
let storageOK = initial.ok;

function showStorage() {
  storageStatus.textContent = storageOK ? "Tasks are stored on this device." : "Storage unavailable or unreadable. New changes may not survive a refresh.";
  storageStatus.parentElement.classList.toggle("warning", !storageOK);
}
function save() { storageOK = M.saveToLocalStorage(storage, tasks); showStorage(); }
function announce(text) { $("announcement").textContent = text; }
function localToday() {
  const d = new Date();
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
}
function formatDate(value) {
  const [y,m,d] = value.split("-").map(Number);
  return new Intl.DateTimeFormat(undefined,{day:"numeric",month:"short",year:"numeric"}).format(new Date(y,m-1,d));
}
function newId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") return window.crypto.randomUUID();
  return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
}
function make(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}
function action(label, className, fn, taskName) {
  const b = make("button", className, label);
  b.type = "button";
  b.setAttribute("aria-label", label + " " + taskName);
  b.addEventListener("click", fn);
  return b;
}
function render(focusId = null) {
  const s = M.summary(tasks);
  $("total-count").textContent = s.total;
  $("active-count").textContent = s.active;
  $("completed-count").textContent = s.completed;
  $("progress-count").textContent = s.percentage + "%";
  $("completion-progress").value = s.percentage;
  $("progress-description").textContent = s.completed + " of " + s.total + " tasks complete";
  const filtered = M.filter(tasks,{status,category:$("filter-category").value,query:$("search-tasks").value,sort:$("sort-tasks").value});
  $("result-count").textContent = filtered.length + (filtered.length === 1 ? " task" : " tasks");
  taskList.replaceChildren();
  let focusTarget;
  filtered.forEach(task => {
    const li = make("li","task" + (task.completed ? " completed" : ""));
    const checkbox = make("input","task-check");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label",(task.completed ? "Mark active: " : "Complete task: ") + task.title);
    checkbox.addEventListener("change", () => {
      tasks = M.toggle(tasks,task.id);
      save(); render(task.id); announce(task.completed ? "Task marked active." : "Task completed.");
    });
    if (task.id === focusId) focusTarget = checkbox;
    const info = make("div","task-info");
    const name = make("div","task-title",task.title);
    const meta = make("div","task-meta");
    const category = make("span","category",task.category);
    category.dataset.category = task.category;
    meta.append(category);
    if (task.due) {
      const overdue = !task.completed && task.due < localToday();
      const due = make("span",overdue?"overdue":"", (overdue ? "Overdue · " : "Due · ") + formatDate(task.due));
      meta.append(due);
    }
    info.append(name,meta);
    const actions = make("div","task-actions");
    actions.append(action("Edit","edit",()=>edit(task.id),task.title),action("Delete","delete",()=>deleteTask(task.id),task.title));
    li.append(checkbox,info,actions);
    taskList.append(li);
  });
  $("empty-state").hidden = filtered.length > 0;
  $("empty-title").textContent = tasks.length ? "No matching tasks" : "No tasks yet";
  $("empty-message").textContent = tasks.length ? "Try another search or change your filters." : "Add your first task to start planning.";
  if (focusId) (focusTarget || $("search-tasks")).focus();
}
function resetForm() {
  editingId = null;
  form.reset();
  $("form-heading").textContent = "Add a task";
  $("submit-task").textContent = "+ Add task";
  $("cancel-edit").hidden = true;
  $("form-error").hidden = true;
}
function edit(id) {
  const task = tasks.find(t=>t.id===id);
  if (!task) return;
  editingId = id;
  titleInput.value = task.title;
  categoryInput.value = task.category;
  dueInput.value = task.due;
  $("form-heading").textContent = "Edit task";
  $("submit-task").textContent = "Save changes";
  $("cancel-edit").hidden = false;
  $("form-error").hidden = true;
  titleInput.focus();
}
function deleteTask(id) {
  const task=tasks.find(t=>t.id===id);
  if (!task || !window.confirm("Delete this task?\n" + task.title)) return;
  tasks = M.remove(tasks,id);
  if (editingId === id) resetForm();
  save(); render(); $("search-tasks").focus(); announce("Task deleted.");
}
form.addEventListener("submit",event=>{
  event.preventDefault();
  try {
    const data={title:titleInput.value,category:categoryInput.value,due:dueInput.value};
    const wasEditing=editingId!==null;
    tasks=wasEditing?M.update(tasks,editingId,data):M.create(tasks,data,newId());
    save();resetForm();render();titleInput.focus();announce(wasEditing?"Task updated.":"Task added.");
  } catch (error) {
    $("form-error").textContent=error.message;
    $("form-error").hidden=false;
    titleInput.focus();
  }
});
$("cancel-edit").addEventListener("click",()=>{resetForm();titleInput.focus();});
$("jump-add").addEventListener("click",()=>{resetForm();titleInput.focus();});
document.querySelectorAll("[data-status]").forEach(button=>button.addEventListener("click",()=>{
  status=button.dataset.status;
  document.querySelectorAll("[data-status]").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
  render();
}));
$("search-tasks").addEventListener("input",()=>render());
$("filter-category").addEventListener("change",()=>render());
$("sort-tasks").addEventListener("change",()=>render());
const themeToggle=$("theme-toggle");
function setTheme(theme) {
  document.documentElement.dataset.theme=theme;
  themeToggle.textContent=theme==="dark"?"☀":"☾";
  themeToggle.setAttribute("aria-label",theme==="dark"?"Switch to light theme":"Switch to dark theme");
}
let theme="dark";
try { if(storage.getItem("taskflow.theme")==="light") theme="light"; } catch (_) {}
setTheme(theme);
themeToggle.addEventListener("click",()=>{
  theme=theme==="dark"?"light":"dark";
  setTheme(theme);
  try { storage.setItem("taskflow.theme",theme); } catch (_) {}
});
$("today-label").textContent=new Intl.DateTimeFormat(undefined,{weekday:"long",month:"short",day:"numeric"}).format(new Date());
showStorage();
render();
