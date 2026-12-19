# TaskFlow 2.0 — Personal Productivity Workspace

A responsive task manager and analytics dashboard by **W.M. Hasarinda Wasalamudali**, built with HTML5, CSS3, JavaScript (ES6+) and Supabase Auth.

**Live site:** https://hasarinda98.github.io/TaskFlow/

## Features
- Real email/password registration and sign-in, email confirmation, password recovery and sign-out (Supabase).
- Create, read, update, complete, delete and undo deletion of tasks.
- Work, Personal and Study categories, due dates, overdue indicators, quick search, filtering and sorting.
- Live task totals, progress indicator, completion donut, category bar chart and deadline breakdown.
- Responsive dashboard, dark/light theme, keyboard controls and reduced-motion support.
- Account-specific localStorage and explicit import of tasks saved by TaskFlow 1.x.

## Step 1 — Create a Supabase project

1. Go to https://supabase.com/dashboard and sign in.
2. Create a new project; name it **TaskFlow**.
3. Choose an available organization and suitable region. Create a strong database password and keep it private. Wait for the project to finish provisioning.
4. In the project, open **Connect** or **Settings → API Keys**. Find the Project URL (for example, `https://your-project-ref.supabase.co`) and the **publishable key** (starts with `sb_publishable_`). A legacy public anon key also works.
5. In **Authentication → Providers / Sign In / Providers**, enable Email. Keep email confirmation enabled if you want users to verify their address.

## Step 2 — Configure authentication

Open `config.js` and replace the two empty strings with your actual project values:

```js
window.TASKFLOW_CONFIG = {
  supabaseUrl: "https://YOUR-PROJECT-REF.supabase.co",
  supabasePublishableKey: "YOUR-PUBLISHABLE-KEY"
};
```

Never put a database password, user password, secret key or service_role key into the repository. Only the public publishable/anon key belongs in client-side code. The app disables authentication until configuration is present. No SQL or database tables are required for this auth-only version.

In Supabase **Authentication → URL Configuration**:
- Site URL: `https://hasarinda98.github.io/TaskFlow/`
- Redirect URLs: `https://hasarinda98.github.io/TaskFlow/` and `http://localhost:8000/`
- If using VS Code Live Server, also allow its exact URL, e.g. `http://127.0.0.1:5500/`. Use the same URL when opening the app.

Save configuration. Email verification and password reset require working email delivery from Supabase; if delivery is restricted, configure a suitable email provider in your project.

## Step 3 — Run locally

Extract the ZIP. Open the folder containing `index.html` in VS Code. Run Live Server or:

```bash
python -m http.server 8000
```

Open http://localhost:8000/. Do not open the HTML using file://, since browser storage and auth redirects rely on a web origin. Internet is needed for Supabase and its CDN SDK. No npm build is required.

Create a test account, confirm the email, sign in, add tasks, complete some tasks, open Analytics, refresh, sign out and verify that a second test account does not see the first account's task list through the app. Test the password-reset link using an account you own.

## Step 4 — Update GitHub Pages

Once local authentication works, open https://github.com/Hasarinda98/TaskFlow.
Upload the extracted project contents to the existing repository's root, replacing files with matching names. Do not upload the ZIP itself. Commit to main; keep Settings → Pages set to main / (root). Wait for the Pages deployment to succeed, then open the live site and test sign-in.

Do not upload unconfigured config.js to your existing live site: login will be unavailable until the project URL and key are set. You do not need to delete the repository.

## Project structure

```text
index.html        Login page and workspace
style.css         Responsive design and charts
config.js         Supabase public project configuration
auth.js           Authentication lifecycle
model.js          Pure task CRUD and localStorage model
script.js         Dashboard and graph rendering
tests/            Automated model and UI tests
README.md         Setup and deployment
```

## Testing

Run the automated tests with Node.js:

```bash
node --test tests/*.test.js
```

Supabase sign-in/password recovery must be tested with your actual configured project; no project or credentials were supplied when this version was prepared.

## Data and limitations

Supabase provides **real authentication only**. Tasks stay in browser localStorage, with a separate key per authenticated user ID. They are not encrypted or synced across devices and should not contain sensitive information. This separation is a convenience, not a security boundary against someone with access to your browser or developer tools. Clearing site data removes local tasks; sign-out leaves saved tasks on the device. The old V1 task key is retained, and users can explicitly copy their own old tasks into their current account.

This upgrade requires an external authentication service, unlike the original zero-server-dependency Task 02 submission. Keep V1 if your assessor requires that constraint. A future cloud database version would require database tables, row-level security and separate tests.

Charts show current task counts and deadlines; they do not invent historical productivity.

## References

- [MDN — Window.localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
- [Supabase — Password-based authentication](https://supabase.com/docs/guides/auth/passwords)
- [Supabase — JavaScript client initialization](https://supabase.com/docs/reference/javascript/initializing)

© 2026 W.M. Hasarinda Wasalamudali
