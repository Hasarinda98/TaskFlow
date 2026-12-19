/* TaskFlow: pure task operations and safe localStorage persistence. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.TaskFlowModel = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const KEY = "taskflow.tasks.v1";
  const CATEGORIES = ["Work", "Personal", "Study"];
  function validDate(value) {
    if (value === "") return true;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(value + "T00:00:00Z");
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  }
  function validate(input) {
    const title = String(input.title ?? "").trim();
    if (!title || title.length > 150) throw new Error("Enter a task name between 1 and 150 characters.");
    if (!CATEGORIES.includes(input.category)) throw new Error("Select a valid category.");
    const due = String(input.due ?? "");
    if (!validDate(due)) throw new Error("Choose a valid due date.");
    return { title, category: input.category, due };
  }
  function create(tasks, input, id, now = Date.now()) {
    if (!id || tasks.some(t => t.id === id)) throw new Error("Task ID must be unique.");
    return [{ id, ...validate(input), completed: false, createdAt: now }, ...tasks];
  }
  function update(tasks, id, input) {
    const data = validate(input);
    return tasks.map(t => t.id === id ? { ...t, ...data } : t);
  }
  function toggle(tasks, id) {
    return tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
  }
  function remove(tasks, id) { return tasks.filter(t => t.id !== id); }
  function summary(tasks) {
    const completed = tasks.filter(t => t.completed).length;
    return { total: tasks.length, active: tasks.length - completed, completed, percentage: tasks.length ? Math.round(completed / tasks.length * 100) : 0 };
  }
  function filter(tasks, {status = "all", category = "all", query = "", sort = "newest"} = {}) {
    const q = query.trim().toLowerCase();
    const result = tasks.filter(t =>
      (status === "all" || (status === "completed" && t.completed) || (status === "active" && !t.completed)) &&
      (category === "all" || t.category === category) &&
      (!q || (t.title + " " + t.category).toLowerCase().includes(q)));
    return result.sort((a,b) => {
      if (sort === "title") return a.title.localeCompare(b.title);
      if (sort === "due") return (a.due || "9999-12-31").localeCompare(b.due || "9999-12-31") || b.createdAt - a.createdAt;
      return b.createdAt - a.createdAt;
    });
  }
  function loadFromLocalStorage(storage) {
    try {
      const raw = storage.getItem(KEY);
      if (raw === null) return { tasks: [], ok: true };
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) throw new Error("Invalid saved data");
      const ids = new Set();
      const tasks = parsed.map(t => {
        if (!t || typeof t.id !== "string" || !t.id || ids.has(t.id) || typeof t.completed !== "boolean" || !Number.isFinite(t.createdAt)) throw new Error("Invalid task");
        ids.add(t.id);
        return { id: t.id, ...validate(t), completed: t.completed, createdAt: t.createdAt };
      });
      return { tasks, ok: true };
    } catch (_) { return { tasks: [], ok: false }; }
  }
  function saveToLocalStorage(storage, tasks) {
    try { storage.setItem(KEY, JSON.stringify(tasks)); return true; }
    catch (_) { return false; }
  }
  return { KEY, CATEGORIES, validDate, validate, create, update, toggle, remove, summary, filter, loadFromLocalStorage, saveToLocalStorage };
});
