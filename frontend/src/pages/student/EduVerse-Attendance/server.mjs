import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";

const PORT = 5055;

const db = new DatabaseSync(
  fileURLToPath(new URL("./demo.sqlite", import.meta.url))
);

const subjects = [
  "Database Management",
  "Operating Systems",
  "Advanced Java",
  "Deep Learning",
];

const slots = [
  "09:00 - 09:50",
  "09:50 - 10:40",
  "10:40 - 11:30",
  "12:20 - 13:10",
];

function getToday() {
  return new Date().toLocaleDateString("sv-SE", {
    timeZone: "Asia/Kolkata",
  });
}

// Create database tables

db.exec(`
  CREATE TABLE IF NOT EXISTS students (
    roll TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    section TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS marks (
    roll TEXT REFERENCES students(roll),
    day TEXT NOT NULL,
    slot INTEGER NOT NULL,
    subject TEXT NOT NULL,
    present INTEGER NOT NULL,
    late INTEGER DEFAULT 0,
    PRIMARY KEY (roll, day, slot)
  );
`);

// Support previous database version

const columns = db
  .prepare("PRAGMA table_info(marks)")
  .all();

if (!columns.some((column) => column.name === "late")) {
  db.exec(`
    ALTER TABLE marks
    ADD COLUMN late INTEGER NOT NULL DEFAULT 0
  `);
}

// SQL queries

const insertStudent = db.prepare(`
  INSERT OR IGNORE INTO students
  (roll, name, section)
  VALUES (?, ?, ?)
`);

const saveMark = db.prepare(`
  INSERT OR REPLACE INTO marks
  (roll, day, slot, subject, present, late)
  VALUES (?, ?, ?, ?, ?, ?)
`);

function transaction(callback) {
  db.exec("BEGIN");

  try {
    callback();
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

// Create 200 dummy students

const firstNames = [
  "Aarav",
  "Diya",
  "Riya",
  "Kabir",
  "Meera",
  "Isha",
  "Arjun",
  "Zoya",
  "Aditya",
  "Tara",
  "Neha",
  "Nikhil",
  "Priya",
  "Karan",
  "Sneha",
  "Dev",
  "Anaya",
  "Aman",
  "Rahul",
  "Kavya",
];

const lastNames = [
  "Sharma",
  "Jain",
  "Singh",
  "Khan",
  "Patel",
  "Roy",
  "Gupta",
  "Das",
  "Verma",
  "Rao",
];

const sections = ["A", "B", "C", "D"];

const existingStudents = db
  .prepare("SELECT COUNT(*) AS total FROM students")
  .get();

if (existingStudents.total === 0) {
  console.log("Creating 200 demo students...");

  transaction(() => {
    for (let i = 0; i < 200; i++) {
      const roll =
        "CSE" + String(i + 1).padStart(3, "0");

      const name =
        firstNames[i % 20] +
        " " +
        lastNames[Math.floor(i / 20)];

      const section = sections[Math.floor(i / 50)];

      insertStudent.run(roll, name, section);

      // Generate previous 90 days of attendance

      for (let d = 1; d <= 90; d++) {
        const date = new Date(
          Date.parse(getToday()) - d * 86400000
        );

        if (
          date.getUTCDay() === 0 ||
          date.getUTCDay() === 6
        ) {
          continue;
        }

        const day = date.toISOString().slice(0, 10);

        for (let s = 0; s < slots.length; s++) {
          const subject = subjects[(s + d) % 4];

          const present =
            (i * 17 + d * 7 + s * 11) % 101 >=
            12 + s * 5
              ? 1
              : 0;

          saveMark.run(
            roll,
            day,
            s,
            subject,
            present,
            0
          );
        }
      }
    }
  });
}

const roster = db
  .prepare("SELECT * FROM students ORDER BY roll")
  .all();

// Backend server

const server = createServer(async (req, res) => {
  function send(data, status = 200) {
    res.writeHead(status, {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    });

    res.end(JSON.stringify(data));
  }

  try {
    const allowedOrigins = [
      "http://localhost:5173",
      "http://127.0.0.1:5173",
    ];

    const origin = req.headers.origin;

    if (
      req.headers.host !== "127.0.0.1:5055" &&
      req.headers.host !== "localhost:5055"
    ) {
      return send("Invalid host", 403);
    }

    if (origin && !allowedOrigins.includes(origin)) {
      return send("Origin not allowed", 403);
    }

    if (allowedOrigins.includes(origin)) {
      res.setHeader(
        "Access-Control-Allow-Origin",
        origin
      );

      res.setHeader(
        "Access-Control-Allow-Methods",
        "GET, POST, OPTIONS"
      );

      res.setHeader(
        "Access-Control-Allow-Headers",
        "Content-Type, X-EduVerse-Demo"
      );
    }

    if (req.method === "OPTIONS") {
      res.writeHead(204);
      return res.end();
    }

    const url = new URL(
      req.url,
      "http://127.0.0.1:5055"
    );

    const pathname = url.pathname;
    const query = url.searchParams;

    // Local demo access only

    const faculty =
      allowedOrigins.includes(origin) &&
      req.headers["x-eduverse-demo"] === "faculty";

    // Check backend status

    if (pathname === "/" || pathname === "/health") {
      return send({
        success: true,
        message: "EduVerse attendance backend running",
        totalStudents: roster.length,
        totalSections: 4,
      });
    }

    // Student attendance API

    if (
      pathname === "/student" &&
      req.method === "GET"
    ) {
      const roll = faculty
        ? query.get("roll")
        : "CSE001";

      const student = roster.find(
        (item) => item.roll === roll
      );

      if (!student) {
        return send("Student not found", 404);
      }

      const rows = db
        .prepare(`
          SELECT *
          FROM marks
          WHERE roll = ?
          ORDER BY day DESC, slot ASC
        `)
        .all(roll);

      return send({
        student,
        slots,
        rows,
      });
    }

    if (!faculty) {
      return send("Faculty access required", 403);
    }

    // Faculty setup API

    if (
      pathname === "/setup" &&
      req.method === "GET"
    ) {
      return send({
        roster,
        subjects,
        slots,
        sections,
        today: getToday(),
      });
    }

    // Attendance management API

    if (pathname === "/class") {
      const section = query.get("section");
      const day = query.get("day");
      const slotValue = query.get("slot");

      const slot = Number(slotValue);

      if (!sections.includes(section)) {
        return send("Invalid section", 400);
      }

      if (
        slotValue === null ||
        slotValue === "" ||
        !Number.isInteger(slot) ||
        slot < 0 ||
        slot >= slots.length
      ) {
        return send("Invalid lecture slot", 400);
      }

      if (
        !day ||
        !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
        Number.isNaN(Date.parse(day)) ||
        new Date(day).toISOString().slice(0, 10) !== day ||
        day > getToday()
      ) {
        return send("Invalid attendance date", 400);
      }

      const sectionStudents = roster.filter(
        (student) => student.section === section
      );

      // Fetch previously saved attendance

      if (req.method === "GET") {
        const rows = db
          .prepare(`
            SELECT marks.*
            FROM marks
            JOIN students
            ON marks.roll = students.roll
            WHERE students.section = ?
            AND marks.day = ?
            AND marks.slot = ?
            ORDER BY marks.roll
          `)
          .all(section, day, slot);

        return send(rows);
      }

      // Save attendance

      if (req.method === "POST") {
        let body = "";

        for await (const chunk of req) {
          body += chunk;

          if (body.length > 20000) {
            return send("Request too large", 413);
          }
        }

        let data;

        try {
          data = JSON.parse(body);
        } catch {
          return send("Invalid request data", 400);
        }

        const {
          subject,
          marks,
          late = [],
        } = data;

        if (!subjects.includes(subject)) {
          return send("Invalid subject", 400);
        }

        if (
          !marks ||
          typeof marks !== "object" ||
          Array.isArray(marks)
        ) {
          return send("Invalid attendance data", 400);
        }

        if (
          Object.keys(marks).length !==
          sectionStudents.length
        ) {
          return send(
            "Please mark every student.",
            400
          );
        }

        const validMarks = sectionStudents.every(
          (student) =>
            [0, 1].includes(marks[student.roll])
        );

        if (!validMarks) {
          return send(
            "Invalid student attendance.",
            400
          );
        }

        if (
          !Array.isArray(late) ||
          !late.every(
            (roll) =>
              sectionStudents.some(
                (student) => student.roll === roll
              ) && marks[roll] === 1
          )
        ) {
          return send("Invalid late records", 400);
        }

        transaction(() => {
          sectionStudents.forEach((student) => {
            saveMark.run(
              student.roll,
              day,
              slot,
              subject,
              marks[student.roll],
              late.includes(student.roll) ? 1 : 0
            );
          });
        });

        return send({
          success: true,
          message: "Attendance saved successfully",
          total: sectionStudents.length,
        });
      }
    }

    return send("Route not found", 404);
  } catch (error) {
    console.error(error);

    return send(
      "Unable to process attendance request",
      500
    );
  }
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.log(
      "Port 5055 is already running. Stop the previous backend using Ctrl + C."
    );
  } else {
    console.error(error);
  }

  process.exitCode = 1;
});

server.listen(PORT, "127.0.0.1", () => {
  console.log("--------------------------------");
  console.log("EduVerse Attendance Backend");
  console.log("Server running on port 5055");
  console.log("Total students:", roster.length);
  console.log("Sections: A, B, C, D");
  console.log("Database connected successfully");
  console.log("--------------------------------");
});