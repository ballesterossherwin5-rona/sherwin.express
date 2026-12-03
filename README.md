# SRBExpress Student CRUD API

This project includes a browser-based student and teacher management GUI with session-based administrator login. Student and teacher records are stored in memory, so they reset when the server restarts or sleeps. Use persistent storage before relying on it for production school records.

## Run on Windows

1. Open PowerShell or the VS Code terminal in this project folder.
2. Check that Node.js and npm are installed with `node --version` and `npm --version`.
3. Install packages once with `npm install`.
4. Start the server with `npm start`.
5. Keep that terminal open and visit `http://localhost:3000/`. Default local login: username `admin`, password `admin123`.

Set `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `SESSION_SECRET` environment variables before starting the app to use custom credentials and session signing secret. For example, in PowerShell set `$env:ADMIN_USERNAME`, `$env:ADMIN_PASSWORD`, and `$env:SESSION_SECRET` for the current terminal session. The default login is for local development only; production refuses to start unless all three values are configured.

## Deploy to Render

1. Push this project to a GitHub repository (do not commit `.env` or `node_modules`).
2. In Render, choose **New + → Blueprint** and select that repository. Render reads `render.yaml`, installs with `npm ci`, starts with `npm start`, and checks `/health`.
3. Enter unique values for `ADMIN_USERNAME` and `ADMIN_PASSWORD` when prompted. Render generates `SESSION_SECRET`.
4. Wait for the deploy to finish, then open the `*.onrender.com` URL and log in.

The free Render service may sleep while idle. Since this app's records and login sessions are currently in memory, records reset after restarts/sleep and sessions may end on redeploy. Add a persistent database and session store before storing real school data.

For automatic restart while editing, run `npm run dev` instead. Press `Ctrl+C` in the terminal to stop the server. If port 3000 is busy, close the other server or start with a different port in PowerShell: `$env:PORT=3001; npm start`.

## API endpoints

| Method | URL | Purpose |
| --- | --- | --- |
| POST | `/api/addStudents` or `/api/students` | Add a student |
| GET | `/api/students` | List all students |
| GET | `/api/students/:id` | Get one student by ID |
| PUT | `/api/students/:id` | Replace a student's name and course |
| DELETE | `/api/students/:id` | Delete a student |
| GET | `/api/teachers?page=1&limit=8` | List a page of teachers |
| GET | `/api/teachers/:id` | Get one teacher by ID |
| POST | `/api/teachers` | Add a teacher |
| PUT | `/api/teachers/:id` | Update a teacher |
| DELETE | `/api/teachers/:id` | Delete a teacher |
| POST | `/api/login` | Log in and create a session |
| POST | `/api/logout` | End the current session |

POST and PUT need a JSON body and the request header `Content-Type: application/json`. Teacher bodies use `{"name":"Ari Rivera","email":"ari@school.edu","subject":"Mathematics"}`. API routes require a login session. The starter student data has IDs 1 (Mark) and 2 (Sherwin); the teacher directory starts empty.

## Project files

- `models/Student.js` contains the in-memory student data operations.
- `routes/studentRoute.js` defines the CRUD API routes.
- `public/index.html`, `public/styles.css`, and `public/app.js` make up the responsive student management GUI.
- `app.js` serves the GUI and starts Express.
