const db = require("./db.js"),
  fs = require("node:fs"),
  crypto = require("node:crypto");
const { DatabaseSync } = require("node:sqlite");
const file = "../ERP-demo-logins.csv";
async function seed() {
  await db.query(
    "CREATE TABLE IF NOT EXISTS ev_users (roll VARCHAR(15) PRIMARY KEY,name VARCHAR(100) NOT NULL,email VARCHAR(150) UNIQUE NOT NULL, role VARCHAR(12) NOT NULL, section VARCHAR(4) NOT NULL, passhash VARCHAR(200) NOT NULL) ENGINE=InnoDB",
  );
  await db.query(
    "CREATE TABLE IF NOT EXISTS ev_marks (roll VARCHAR(15) NOT NULL,day DATE NOT NULL,slot INT NOT NULL,subject VARCHAR(100) NOT NULL,present TINYINT NOT NULL,late TINYINT NOT NULL,updated_by VARCHAR(15),PRIMARY KEY(roll,day,slot),FOREIGN KEY(roll) REFERENCES ev_users(roll)) ENGINE=InnoDB",
  );
  if ((await db.query("SELECT COUNT(*) n FROM ev_users"))[0][0].n > 0)
    throw Error("Existing accounts detected. No passwords reset.");
  const first =
    "Aarav Diya Riya Kabir Meera Isha Arjun Zoya Aditya Tara Neha Nikhil Priya Karan Sneha Dev Anaya Aman Rahul Kavya".split(
      " ",
    );
  const last = "Sharma Jain Singh Khan Patel Roy Gupta Das Verma Rao".split(
    " ",
  );
  const staff =
    "Ananya Mehta,Varun Kapoor,Sakshi Malhotra,Rohit Batra,Pooja Nair,Kunal Arora,Shreya Sethi,Manav Joshi,Parul Shah,Sahil Yadav,Kavita Mishra,Nitin Kumar,Anjali Bose,Rahul Saxena,Mayank Dubey,Simran Kaur,Deepak Chawla,Swati Agarwal,Vikram Rana,Nisha Iyer".split(
      ",",
    );
  const users = [],
    csv = ["ID,Name,Role,Section,Email,DemoPassword"];
  for (let i = 0; i < 220; i++) {
    const student = i < 200;
    const roll =
      (student ? "CSE" : "FAC") +
      String(student ? i + 1 : i - 199).padStart(3, "0");
    const name = !i
      ? "Anshika Garg"
      : student
        ? first[i % 20] + " " + last[Math.floor(i / 20)]
        : staff[i - 200];
    const email = !i
      ? "anshikagargmru@gmail.com"
      : name.replaceAll(" ", "").toLowerCase() +
        "@" +
        (student ? "student" : "faculty") +
        ".eduverse.test";
    const role = student ? "Student" : "Faculty",
      section = student
        ? "ABCD"[Math.floor(i / 50)]
        : i === 200
          ? "ABCD"
          : "ABCD"[(i - 201) % 4];
    const pass = !i
      ? "anshikagarg@123"
      : "Ev_" + crypto.randomBytes(12).toString("base64url");
    const salt = crypto.randomBytes(16).toString("hex");
    const hash = crypto.scryptSync(pass, salt, 64).toString("hex");
    users.push([roll, name, email, role, section, salt + ":" + hash]);
    csv.push([roll, name, role, section, email, pass].join(","));
  }
  const old = "../frontend/src/pages/student/EduVerse-Attendance/demo.sqlite";
  let marks = [];
  if (fs.existsSync(old) && !process.argv.includes("--fresh")) {
    const source = new DatabaseSync(old, { readOnly: true });
    marks = source
      .prepare("SELECT * FROM marks")
      .all()
      .map((r) => [r.roll, r.day, r.slot, r.subject, r.present, r.late || 0]);
    source.close();
  }
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query(
      "INSERT INTO ev_users (roll,name,email,role,section,passhash) VALUES ?",
      [users],
    );
    for (let i = 0; i < marks.length; i += 500)
      await conn.query(
        "INSERT INTO ev_marks (roll,day,slot,subject,present,late) VALUES ?",
        [marks.slice(i, i + 500)],
      );
    fs.writeFileSync(file, csv.join("\r\n"), { flag: "wx", mode: 0o600 });
    await conn.commit();
    console.log(
      "200 students + 20 faculty created. Imported lectures:",
      marks.length,
      "Login list:",
      file,
    );
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}
seed()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => db.end());
