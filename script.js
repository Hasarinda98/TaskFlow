"use strict";
const M = window.TaskFlowModel;
const $ = id => document.getElementById(id);
const form = $("task-form");
const titleInput = $("task-title");
const categoryInput = $("task-category");
const dueInput = $("task-due");
const taskList = $("task-list");
const storageStatus = $("storage-status");
let deviceStorage;
try { deviceStorage = window.localStorage; } catch (_) { deviceStorage = null; }
let storage = null, activeUserId = null;
let tasks = [];
let editingId = null;
let status = "all";
let storageOK = false;
let deletedTask = null;

function showStorage() {
  storageStatus.textContent = storageOK ? "Tasks for this account are stored on this device." : "Storage unavailable or unreadable. New changes may not survive a refresh.";
  storageStatus.parentElement.classList.toggle("warning", !storageOK);
}
function save() { storageOK = M.saveToLocalStorage(storage, tasks); showStorage(); }
function announce(text, allowUndo = false) {
  $("toast").hidden = false;
  $("announcement").textContent = text;
  $("undo-delete").hidden = !allowUndo;
  if (!allowUndo) deletedTask = null;
}
function closeToast() {
  $("toast").hidden = true;
  $("undo-delete").hidden = true;
  deletedTask = null;
}
function syncFilters() {
  document.querySelectorAll("[data-status]").forEach(b => b.setAttribute("aria-pressed",String(b.dataset.status === status)));
  document.querySelectorAll("[data-quick-category]").forEach(b => b.setAttribute("aria-pressed",String(b.dataset.quickCategory === $("filter-category").value)));
  $("clear-filters").hidden = status === "all" && $("filter-category").value === "all" && !$("search-tasks").value;
}
function clearFilters() {
  status = "all";
  $("filter-category").value = "all";
  $("search-tasks").value = "";
  syncFilters();
}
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
function setView(view) {
  const analytics = view === "analytics";
  $("task-workspace").hidden = analytics;
  $("analytics-workspace").hidden = !analytics;
  $("view-tasks").setAttribute("aria-pressed",String(!analytics));
  $("view-analytics").setAttribute("aria-pressed",String(analytics));
}
function chartRow(label, segments, total, max) {
  const row = make("div","chart-row");
  const heading = make("div","chart-row-heading");
  heading.append(make("span","",label),make("strong","",String(total)));
  const track = make("div","chart-track");
  track.setAttribute("role","img");
  track.setAttribute("aria-label",label + ": " + segments.map(seg=>seg.label+" "+seg.value).join(", "));
  segments.forEach(seg=>{
    const bar=make("span","chart-segment "+seg.className);
    bar.style.width=(max ? seg.value/max*100 : 0)+"%";
    bar.setAttribute("aria-hidden","true");
    track.append(bar);
  });
  row.append(heading,track);
  return row;
}
function renderAnalytics(s,today) {
  $("analytics-percentage").textContent=s.percentage+"%";
  $("analytics-completed").textContent=s.completed;
  $("analytics-active").textContent=s.active;
  $("analytics-donut").style.setProperty("--completion",s.percentage+"%");
  $("analytics-donut").setAttribute("aria-label",s.completed+" of "+s.total+" tasks complete");
  const chart=$("category-chart");
  chart.replaceChildren();
  const categories=M.CATEGORIES.map(label=>{
    const items=tasks.filter(t=>t.category===label);
    const done=items.filter(t=>t.completed).length;
    return {label,total:items.length,done,active:items.length-done};
  });
  const maxCategory=Math.max(1,...categories.map(c=>c.total));
  categories.forEach(c=>chart.append(chartRow(c.label,[{label:"Completed",value:c.done,className:"done"},{label:"Active",value:c.active,className:"open"}],c.total,maxCategory)));
  const active=tasks.filter(t=>!t.completed);
  const deadlines=[
    {label:"Overdue",value:active.filter(t=>t.due&&t.due<today).length,className:"late"},
    {label:"Due today",value:active.filter(t=>t.due===today).length,className:"today"},
    {label:"Upcoming",value:active.filter(t=>t.due>today).length,className:"open"},
    {label:"No deadline",value:active.filter(t=>!t.due).length,className:"neutral"}
  ];
  const deadlineChart=$("deadline-chart");
  deadlineChart.replaceChildren();
  const maxDeadline=Math.max(1,...deadlines.map(d=>d.value));
  deadlines.forEach(d=>deadlineChart.append(chartRow(d.label,[d],d.value,maxDeadline)));
  $("analytics-note").textContent=s.total?"Charts update automatically when tasks change.":"Add tasks to start tracking your productivity.";
}
function render(focusId = null) {
  const s = M.summary(tasks);
  $("total-count").textContent = s.total;
  $("tab-all-count").textContent = s.total;
  $("tab-active-count").textContent = s.active;
  $("tab-completed-count").textContent = s.completed;
  ["Work","Personal","Study"].forEach(category => {
    $(category.toLowerCase()+"-count").textContent = tasks.filter(t => !t.completed && t.category === category).length;
  });
  const today = localToday();
  renderAnalytics(s,today);
  const dueToday = tasks.filter(t => !t.completed && t.due === today).length;
  const overdueCount = tasks.filter(t => !t.completed && t.due && t.due < today).length;
  $("deadline-summary").textContent = dueToday + " due today · " + overdueCount + " overdue";
  syncFilters();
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
      const dueToday = !task.completed && task.due === localToday();
      const due = make("span",overdue?"overdue":dueToday?"due-today":"", (overdue ? "Overdue · " : dueToday ? "Today · " : "Due · ") + formatDate(task.due));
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
  if (!task) return;
  deletedTask = task;
  tasks = M.remove(tasks,id);
  if (editingId === id) resetForm();
  save(); render(); $("search-tasks").focus(); announce("Task deleted.", true);
}
form.addEventListener("submit",event=>{
  event.preventDefault();
  if (!activeUserId) return;
  try {
    const data={title:titleInput.value,category:categoryInput.value,due:dueInput.value};
    const wasEditing=editingId!==null;
    const changedId = wasEditing ? editingId : newId();
    tasks=wasEditing?M.update(tasks,changedId,data):M.create(tasks,data,changedId);
    if (!M.filter(tasks,{status,category:$("filter-category").value,query:$("search-tasks").value}).some(t=>t.id===changedId)) clearFilters();
    save();resetForm();render();titleInput.focus();announce(wasEditing?"Task updated.":"Task added.");
  } catch (error) {
    $("form-error").textContent=error.message;
    $("form-error").hidden=false;
    titleInput.focus();
  }
});
$("cancel-edit").addEventListener("click",()=>{resetForm();titleInput.focus();});
$("jump-add").addEventListener("click",()=>{setView("tasks");resetForm();titleInput.focus();});
$("view-tasks").addEventListener("click",()=>setView("tasks"));
$("view-analytics").addEventListener("click",()=>setView("analytics"));
document.querySelectorAll("[data-status]").forEach(button=>button.addEventListener("click",()=>{
  status=button.dataset.status;
  syncFilters();
  render();
}));
$("search-tasks").addEventListener("input",()=>render());
$("filter-category").addEventListener("change",()=>render());
$("sort-tasks").addEventListener("change",()=>render());
$("clear-filters").addEventListener("click",()=>{clearFilters();render();$("search-tasks").focus();});
document.querySelectorAll("[data-quick-category]").forEach(button => button.addEventListener("click", () => {
  const category = button.dataset.quickCategory;
  $("filter-category").value = $("filter-category").value === category ? "all" : category;
  status = "active";
  $("search-tasks").value = "";
  render();
}));
$("undo-delete").addEventListener("click",()=>{
  if (!deletedTask) return;
  const item = deletedTask;
  deletedTask = null;
  if (!tasks.some(t=>t.id===item.id)) tasks = [item,...tasks];
  clearFilters();save();render(item.id);announce("Task restored.");
});
$("close-toast").addEventListener("click",()=>{closeToast();$("search-tasks").focus();});
const themeToggle=$("theme-toggle");
function setTheme(theme) {
  document.documentElement.dataset.theme=theme;
  themeToggle.textContent=theme==="dark"?"☀":"☾";
  themeToggle.setAttribute("aria-label",theme==="dark"?"Switch to light theme":"Switch to dark theme");
}
let theme="dark";
try { if(deviceStorage.getItem("taskflow.theme")==="light") theme="light"; } catch (_) {}
setTheme(theme);
themeToggle.addEventListener("click",()=>{
  theme=theme==="dark"?"light":"dark";
  setTheme(theme);
  try { deviceStorage.setItem("taskflow.theme",theme); } catch (_) {}
});
$("today-label").textContent=new Intl.DateTimeFormat(undefined,{weekday:"long",month:"short",day:"numeric"}).format(new Date());
showStorage();
render();

// Account-specific data remains local; sign-out clears the on-screen state.
function resetWorkspace() {
  resetForm(); clearFilters(); closeToast(); setView("tasks");
  $("sort-tasks").value = "newest";
}
function legacyAvailable() {
  $("import-legacy").hidden = !activeUserId || !M.loadFromLocalStorage(deviceStorage).tasks.some(t=>!tasks.some(current=>current.id===t.id));
}
window.TaskFlowWorkspace = {
  open(user) {
    if (!user || !user.id || activeUserId === user.id) return;
    activeUserId = user.id;
    const prefix = "taskflow.user." + user.id + ".";
    storage = deviceStorage ? {
      getItem: key => deviceStorage.getItem(prefix + key),
      setItem: (key,value) => deviceStorage.setItem(prefix + key,value)
    } : null;
    const initial = M.loadFromLocalStorage(storage);
    tasks = initial.tasks; storageOK = initial.ok;
    resetWorkspace(); showStorage(); render(); legacyAvailable();
  },
  close() {
    activeUserId = null; storage = null; tasks = []; storageOK = false;
    resetWorkspace(); showStorage(); render(); legacyAvailable();
  }
};
$("import-legacy").addEventListener("click",()=>{
  if (!activeUserId || !window.confirm("Copy old tasks from this browser into your current account? Only import tasks that belong to you.")) return;
  const old = M.loadFromLocalStorage(deviceStorage).tasks.filter(t=>!tasks.some(current=>current.id===t.id));
  tasks = [...old,...tasks]; save(); render(); legacyAvailable();
  announce(storageOK ? old.length + " tasks imported." : "Import could not be saved on this device.");
});
