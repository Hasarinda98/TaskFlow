# TaskFlow — Dynamic Task Manager & Productivity Tracker

A responsive, client-side CRUD task management application built by W.M. Hasarinda Wasalamudali with HTML5, CSS3, JavaScript (ES6+) and the browser's localStorage API.

## Features
- Create, read, edit, complete and delete tasks
- Work, Personal and Study categories; optional due dates and overdue labels
- All, Active and Completed status filters; case-insensitive quick search and category filtering
- Sorting by creation date, deadline or task name
- Live task counts and completion percentage
- Responsive dark/light dashboard with saved theme and reduced-motion support
- Automatic task persistence on the same browser and site origin

## Run locally

Extract the ZIP and open the taskflow folder in VS Code. Open index.html using Live Server, or run a local HTTP server from this folder:

```bash
python -m http.server 8000
```

Then open http://localhost:8000/. Using an HTTP server avoids undefined localStorage behavior for file:// URLs. No npm dependencies, backend or database setup are required.

## Structure

```text
taskflow/
├── index.html
├── style.css
├── model.js
├── script.js
├── README.md
└── tests/
    ├── model.test.js
    └── ui.test.js
```

## Test

With Node.js installed, run:

```bash
node --test tests/*.test.js
```

Manual browser checks: add a Work task with a deadline; edit its name; complete it; test all status filters; search for it; refresh the page; verify the task remains; delete it; refresh again. Check the layout at mobile widths and the theme switch.

## GitHub Pages

Create a separate public repository (for example, taskflow), upload the contents of the folder to the repository root, and enable GitHub Pages using the main branch and root directory. The existing personal portfolio repository does not need to be changed.

## Data and limitations

Task data stays in the localStorage of the browser and site origin. It is not synchronized with other devices, and clearing site data removes saved tasks. If storage is disabled or unavailable, the app warns that changes may not persist. The completion percentage is completed tasks divided by total tasks.

## Reference

- [MDN: Window.localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)

© 2026 W.M. Hasarinda Wasalamudali
