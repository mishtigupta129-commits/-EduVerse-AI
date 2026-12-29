# EduVerse attendance demo
Use Node.js 24 LTS. Extract all files. In a VS Code terminal in this folder run
`node server.mjs`. No npm install required for the server. Leave it running.
The SQLite experimental warning is normal. The first run seeds demo.sqlite
with 200 fictional students across sections A–D, four subjects and 90 days
of weekday history. Subsequent runs retain edits. The faculty link printed in
the terminal changes on restart. Keep it private.

Back up your student Attendance.jsx and replace its contents with the supplied
component in your React + Tailwind frontend. Keep the original route and start
Vite from your frontend folder with npm run dev. Open
http://localhost:5173/student/attendance (use this exact origin).
The student demo always shows CSE001. It reloads on window focus or page reload.
The initial day and month follow the newest saved lecture. Click a monthly date
to see its slots. Only marked lectures count. Red means below 75%.

Open the terminal faculty URL. Select A, today, first slot and subject.
Import section-A.csv, review and save. CSE001 should show absent. Change to
Present and save again. Confirm replacement. Switch to the student tab and
select today. Each section/date/slot holds one subject and 50 marks.
Changing class filters discards unsaved edits. CSV must have roll,status
and one unquoted Present or Absent per roll. Sections use CSE001–050,
051–100, 101–150 and 151–200. Lookup reads saved records only.

Local synthetic data only. The faculty HTML is separate from your dashboard.
Before real deployment integrate the existing auth middleware, resolve student
identity from the verified session, enforce faculty assignments on reads and
writes, map enrolments to terms and subjects, and replace the loopback URL.
Do not deploy the demo token or demo database with real student data.
