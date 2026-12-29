EDUVERSE AI — STUDENT BACKEND SETUP (Windows)

IMPORTANT:
- This folder is a backend starter. Copy its files into your existing EduVerse-AI\backend folder.
- Do not overwrite existing files without making a backup.
- The API expects the MySQL tables created in the previous steps:
  students, courses, student_courses, assignments, assignment_submissions,
  assessment_results, notifications, attendance.
- It expects students columns: id, roll_number, name, email, department, semester, is_active.
- It expects courses columns: course_code, course_name, department, semester, faculty_name.
- Use only test/demo data while developing.

1. Open a VS Code terminal and go to your backend folder:
   cd C:\Users\Lenovo\OneDrive\Desktop\EduVerse-AI\backend

2. Copy these files into that folder:
   package.json, server.js, db.js, .env.example

3. Create a file named .env (not .env.example) with:
   PORT=5000
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=YOUR_ACTUAL_MYSQL_ROOT_PASSWORD
   DB_NAME=eduverse_ai

   Replace the password placeholder with the password you set during MySQL installation.
   Do not share the .env file or commit it to GitHub.

4. Install dependencies:
   npm install

5. Start backend:
   npm run dev
   If nodemon does not run, use: npm start

6. Test API in browser:
   http://localhost:5000/api/health

   Expected JSON includes:
   success: true
   message: EduVerse API and MySQL are connected
   database: eduverse_ai

7. Test sample student dashboard:
   http://localhost:5000/api/students/STU001/dashboard

   This endpoint reads the sample student STU001 and linked records from MySQL.
   Empty courses/assignments/results are valid if those records have not been added.

Common errors:
- ECONNREFUSED: MySQL Server service may be stopped, or DB_HOST/DB_PORT is wrong.
- ER_ACCESS_DENIED_ERROR: DB_USER/DB_PASSWORD is incorrect.
- ER_NO_SUCH_TABLE: run the SQL schema setup first.
- ER_BAD_FIELD_ERROR: the existing table columns differ from the schema expected here.
