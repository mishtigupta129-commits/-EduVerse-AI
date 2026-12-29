require("dotenv").config();
const express = require("express");
const cors = require("cors");
const pool = require("./db");

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(cors({ origin: true }));
app.use(express.json());

app.get("/api/health", async (_req, res) => {
  try {
    const [rows] = await pool.query("SELECT DATABASE() AS databaseName, NOW() AS serverTime");
    res.json({
      success: true,
      message: "EduVerse API and MySQL are connected",
      database: rows[0].databaseName,
      serverTime: rows[0].serverTime
    });
  } catch (error) {
    console.error("Health check failed:", error.message);
    res.status(500).json({
      success: false,
      message: "API is running, but MySQL connection failed. Check backend/.env and MySQL Server.",
      error: error.code || "DB_CONNECTION_ERROR"
    });
  }
});

app.get("/api/students/:rollNumber/dashboard", async (req, res) => {
  const { rollNumber } = req.params;

  try {
    const [studentRows] = await pool.execute(
      `SELECT id, roll_number AS rollNumber, name, email,
              department, semester, is_active AS isActive
       FROM students WHERE roll_number = ? LIMIT 1`,
      [rollNumber]
    );

    if (studentRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `No student found with roll number ${rollNumber}`
      });
    }

    const student = studentRows[0];
    const studentId = student.id;

    const [courseRows] = await pool.execute(
      `SELECT c.course_code AS courseCode, c.course_name AS courseName,
              c.department, c.semester, c.faculty_name AS facultyName
       FROM student_courses sc
       JOIN courses c ON c.course_code = sc.course_code
       WHERE sc.student_id = ?
       ORDER BY c.course_name`,
      [studentId]
    );

    const [attendanceRows] = await pool.execute(
      `SELECT c.course_code AS courseCode, c.course_name AS courseName,
              COUNT(a.id) AS totalClasses,
              COALESCE(SUM(a.status IN ('Present', 'Late')), 0) AS attendedClasses,
              CASE WHEN COUNT(a.id) = 0 THEN NULL
                   ELSE ROUND(100 * SUM(a.status IN ('Present', 'Late')) / COUNT(a.id), 2)
              END AS attendancePercentage
       FROM student_courses sc
       JOIN courses c ON c.course_code = sc.course_code
       LEFT JOIN attendance a
         ON a.student_id = sc.student_id AND a.course_code = sc.course_code
       WHERE sc.student_id = ?
       GROUP BY c.course_code, c.course_name
       ORDER BY c.course_name`,
      [studentId]
    );

    const [assignmentRows] = await pool.execute(
      `SELECT a.id, a.title, a.description, a.due_date AS dueDate,
              a.max_marks AS maxMarks, a.status,
              c.course_code AS courseCode, c.course_name AS courseName,
              COALESCE(sub.submission_status, 'Pending') AS submissionStatus,
              sub.marks_obtained AS marksObtained,
              sub.submitted_at AS submittedAt
       FROM student_courses sc
       JOIN courses c ON c.course_code = sc.course_code
       JOIN assignments a ON a.course_code = c.course_code
       LEFT JOIN assignment_submissions sub
         ON sub.assignment_id = a.id AND sub.student_id = sc.student_id
       WHERE sc.student_id = ?
       ORDER BY a.due_date IS NULL, a.due_date`,
      [studentId]
    );

    const [resultRows] = await pool.execute(
      `SELECT ar.id, ar.assessment_name AS assessmentName,
              ar.marks_obtained AS marksObtained, ar.max_marks AS maxMarks,
              ar.assessment_date AS assessmentDate,
              c.course_code AS courseCode, c.course_name AS courseName
       FROM assessment_results ar
       JOIN courses c ON c.course_code = ar.course_code
       WHERE ar.student_id = ?
       ORDER BY ar.assessment_date DESC, ar.id DESC`,
      [studentId]
    );

    const [notificationRows] = await pool.execute(
      `SELECT id, title, message, is_read AS isRead, created_at AS createdAt
       FROM notifications WHERE student_id = ?
       ORDER BY created_at DESC LIMIT 20`,
      [studentId]
    );

    res.json({
      success: true,
      source: "mysql",
      student,
      summary: {
        registeredCourses: courseRows.length,
        assignments: assignmentRows.length,
        pendingAssignments: assignmentRows.filter(
          item => item.submissionStatus === "Pending"
        ).length,
        unreadNotifications: notificationRows.filter(
          item => !item.isRead
        ).length
      },
      courses: courseRows,
      attendance: attendanceRows,
      assignments: assignmentRows,
      results: resultRows,
      notifications: notificationRows
    });
  } catch (error) {
    console.error("Student dashboard query failed:", error.message);
    res.status(500).json({
      success: false,
      message: "Could not load the student dashboard. Check that all required tables exist.",
      error: error.code || "DASHBOARD_QUERY_ERROR"
    });
  }
});

app.get("/api/students/:rollNumber/attendance", async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT s.roll_number AS rollNumber, s.name,
              c.course_code AS courseCode, c.course_name AS courseName,
              a.attendance_date AS attendanceDate, a.status
       FROM students s
       JOIN attendance a ON a.student_id = s.id
       JOIN courses c ON c.course_code = a.course_code
       WHERE s.roll_number = ?
       ORDER BY a.attendance_date DESC, c.course_name`,
      [req.params.rollNumber]
    );
    res.json({ success: true, source: "mysql", attendance: rows });
  } catch (error) {
    console.error("Attendance query failed:", error.message);
    res.status(500).json({
      success: false,
      message: "Could not load attendance. Check the students, courses and attendance tables.",
      error: error.code || "ATTENDANCE_QUERY_ERROR"
    });
  }
});

app.listen(PORT, () => {
  console.log(`EduVerse backend running at http://localhost:${PORT}`);
});
