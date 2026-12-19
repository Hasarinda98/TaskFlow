
# TaskFlow — Smart Productivity Tracker

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-222222?style=for-the-badge&logo=github&logoColor=white)
![Tests](https://img.shields.io/badge/Tests-8%20Passed-success?style=for-the-badge)

## 🌐 Live Demo

**[Launch TaskFlow](https://hasarinda98.github.io/TaskFlow/)**

## 📖 Overview

TaskFlow is a modern, responsive task management and productivity tracking application developed using HTML5, CSS3 and JavaScript.

The application provides complete CRUD functionality, task categorization, deadline management, dynamic filtering and persistent data storage using the browser's LocalStorage API.

It helps users organize daily activities, track productivity and manage tasks without requiring a backend server.

## ✨ Key Features

- Create, read, update and delete tasks
- Work, Personal and Study categories
- Due dates and overdue indicators
- Mark tasks as completed or active
- All, Active and Completed filters
- Real-time task search
- Category-based filtering
- Task sorting by name, deadline and creation date
- Interactive productivity dashboard
- Dynamic completion progress indicator
- Dark and light theme switching
- Automatic data persistence using LocalStorage
- Smooth task completion animations
- Responsive desktop and mobile design
- Reduced-motion accessibility support

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Semantic application structure |
| CSS3 | Responsive styling and animations |
| JavaScript ES6+ | Application logic and state management |
| DOM Manipulation | Dynamic interface updates |
| LocalStorage API | Client-side data persistence |
| Git & GitHub | Version control |
| GitHub Pages | Static website hosting |
| Node.js | Automated testing |

## ⚙️ CRUD Operations

| Operation | Functionality |
|---|---|
| Create | Add new tasks with categories and due dates |
| Read | Display and manage existing tasks |
| Update | Edit task details and completion status |
| Delete | Remove unwanted tasks |

## 📊 Productivity Dashboard

The dashboard dynamically displays:

- Total Tasks
- Active Tasks
- Completed Tasks
- Completion Percentage

Completion percentage is calculated from the number of completed tasks divided by the total number of tasks.

## 📁 Project Structure

```text
TaskFlow/
├── index.html
├── style.css
├── model.js
├── script.js
├── README.md
└── tests/
    ├── model.test.js
    └── ui.test.js
```

## 💻 Installation & Setup

Clone the repository:

```bash
git clone https://github.com/Hasarinda98/TaskFlow.git
```

Navigate to the project directory:

```bash
cd TaskFlow
```

Open the project in Visual Studio Code and launch `index.html` using the Live Server extension.

Alternatively, start a local HTTP server:

```bash
python -m http.server 8000
```

Open `http://localhost:8000/` in your browser.

No external dependencies, backend server or database installation is required.

## 🧪 Testing

The original release passed all eight automated model and simulated UI tests, covering:

- CRUD operations
- Task completion and productivity calculations
- Search, filtering and sorting
- Input validation
- LocalStorage persistence
- Storage error handling
- UI event handling
- Theme persistence

Run the automated tests using Node.js:

```bash
node --test tests/*.test.js
```

## 💾 LocalStorage & Data Persistence

TaskFlow uses the browser's LocalStorage API to retain tasks after page refreshes and browser restarts.

Data is stored locally in the user's browser. It is not synchronized between devices. Clearing browser site data removes the saved tasks.

## 🌍 Deployment

- Hosting Platform: GitHub Pages
- Deployment Branch: main
- Application Type: Client-side web application
- HTTPS Enabled

**Live Application:** https://hasarinda98.github.io/TaskFlow/

## 📚 Reference

[MDN Web Docs — Window.localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)

## 👨‍💻 Developer

**W.M. Hasarinda Wasalamudali**

Software Engineering Undergraduate | BCI Campus, Sri Lanka

[![Portfolio](https://img.shields.io/badge/Portfolio-0284C7?style=for-the-badge&logo=googlechrome&logoColor=white)](https://hasarinda98.github.io/)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Hasarinda98)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/hasarinda-wasalamudali-030a6a428)

---

© 2026 W.M. Hasarinda Wasalamudali. All rights reserved.
