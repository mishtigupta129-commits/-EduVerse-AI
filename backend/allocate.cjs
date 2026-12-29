const db = require("./db.js"),
  fs = require("node:fs");
const { subjects, teachers } = require("./teaching.json");
const pairs = Object.entries(teachers).flatMap(([s, ids]) =>
  ids.map((n, i) => [s, subjects[i], "FAC" + String(n).padStart(3, "0")]),
);
const id = (i) => "CSE" + String(i + 1).padStart(3, "0");
async function run() {
  const [rows] = await db.query("SELECT * FROM ev_users ORDER BY roll");
  const students = rows
    .filter((r) => r.role === "Student")
    .sort(
      (a, b) =>
        a.name.localeCompare(b.name, "en", { sensitivity: "base" }) ||
        a.roll.localeCompare(b.roll),
    );
  const staff = rows.filter((r) => r.role === "Faculty");
  if (students.length !== 200 || staff.length !== 20 || rows.length !== 220)
    throw Error("Expected the demo roster of 200 students and 20 staff.");
  const allocation = staff.map((f) =>
    pairs
      .filter((x) => x[2] === f.roll)
      .map((x) => x[0])
      .join(""),
  );
  if (
    pairs.length !== 24 ||
    allocation.filter((s) => s.length === 3).length !== 8 ||
    allocation.some((s) => s.length !== 0 && s.length !== 3)
  )
    throw Error("Invalid teaching plan");
  await db.query("CREATE TABLE IF NOT EXISTS erp_users LIKE ev_users");
  await db.query("CREATE TABLE IF NOT EXISTS erp_marks LIKE ev_marks");
  await db.query(
    "CREATE TABLE IF NOT EXISTS erp_roll_map (old_roll VARCHAR(15) PRIMARY KEY,new_roll VARCHAR(15) UNIQUE NOT NULL) ENGINE=InnoDB",
  );
  await db.query(
    "CREATE TABLE IF NOT EXISTS erp_assignments (id INT PRIMARY KEY AUTO_INCREMENT,owner_id VARCHAR(15) NOT NULL,section CHAR(1) NOT NULL,subject VARCHAR(100) NOT NULL,title VARCHAR(150) NOT NULL,details TEXT NOT NULL,due DATE NOT NULL,FOREIGN KEY(owner_id) REFERENCES erp_users(roll)) ENGINE=InnoDB",
  );
  await db.query(
    "CREATE TABLE IF NOT EXISTS erp_grades (assignment_id INT NOT NULL,roll VARCHAR(15) NOT NULL,score INT NOT NULL,feedback VARCHAR(500) NOT NULL,PRIMARY KEY(assignment_id,roll),FOREIGN KEY(assignment_id) REFERENCES erp_assignments(id),FOREIGN KEY(roll) REFERENCES erp_users(roll)) ENGINE=InnoDB",
  );
  if (!(await db.query("SELECT COUNT(*) n FROM erp_users"))[0][0].n) {
    const c = await db.getConnection();
    try {
      await c.beginTransaction();
      const values = [...students, ...staff].map((x, i) => [
        i < 200 ? id(i) : x.roll,
        x.name,
        x.email,
        x.role,
        i < 200 ? "ABCD"[Math.floor(i / 50)] : allocation[i - 200],
        x.passhash,
      ]);
      await c.query(
        "INSERT INTO erp_users (roll,name,email,role,section,passhash) VALUES ?",
        [values],
      );
      await c.query("INSERT INTO erp_roll_map VALUES ?", [
        students.map((x, i) => [x.roll, id(i)]),
      ]);
      const [copy] = await c.query(
        "INSERT INTO erp_marks(roll,day,slot,subject,present,late,updated_by) SELECT r.new_roll,m.day,m.slot,m.subject,m.present,m.late,m.updated_by FROM ev_marks m JOIN erp_roll_map r ON r.old_roll=m.roll",
      );
      if (
        copy.affectedRows !==
        (await c.query("SELECT COUNT(*) n FROM ev_marks"))[0][0].n
      )
        throw Error("Incomplete marks copy");
      await c.commit();
    } catch (e) {
      await c.rollback();
      throw e;
    } finally {
      c.release();
    }
  }
  await db.query(
    "CREATE TABLE IF NOT EXISTS erp_teaching (section CHAR(1) NOT NULL,subject VARCHAR(100) NOT NULL,faculty_id VARCHAR(15) NOT NULL,PRIMARY KEY(section,subject),UNIQUE(section,faculty_id),FOREIGN KEY(faculty_id) REFERENCES erp_users(roll)) ENGINE=InnoDB",
  );
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [before] = await conn.query(
      "SELECT section,subject,faculty_id FROM erp_teaching",
    );
    if (!before.length)
      await conn.query(
        "INSERT INTO erp_teaching(section,subject,faculty_id) VALUES ?",
        [pairs],
      );
    else if (
      before.length !== 24 ||
      pairs.some(
        ([s, name, f]) =>
          !before.some(
            (x) => x.section === s && x.subject === name && x.faculty_id === f,
          ),
      )
    )
      throw Error("Existing teaching allocation differs. No changes made.");
    for (let i = 0; i < staff.length; i++)
      await conn.execute(
        "UPDATE erp_users SET section=? WHERE roll=? AND role='Faculty'",
        [allocation[i], staff[i].roll],
      );
    await conn.commit();
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
  const [users] = await db.query(
    "SELECT roll,name,email,role,section FROM erp_users ORDER BY roll",
  );
  const passwords = new Map();
  const file = "../ERP-demo-logins.csv";
  if (fs.existsSync(file))
    for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
      const cols = line.split(",");
      passwords.set(cols[4], cols[5]);
    }
  const complete = users.every((x) => passwords.has(x.email));
  const dest = complete ? "../ERP-six-logins.csv" : "../ERP-six-roster.csv";
  const csv = [
    "ID,Name,Role,Section,Email" + (complete ? ",DemoPassword" : ""),
    ...users.map((x) =>
      [
        x.roll,
        x.name,
        x.role,
        x.section,
        x.email,
        ...(complete ? [passwords.get(x.email)] : []),
      ].join(","),
    ),
  ];
  if (!fs.existsSync(dest))
    fs.writeFileSync(dest, csv.join("\r\n"), { mode: 0o600, flag: "wx" });
  else if (fs.readFileSync(dest, "utf8") !== csv.join("\r\n"))
    throw Error(
      "Existing export differs. Move it to a safe location and rerun.",
    );
  console.log("Roster ready:", users.length, dest);
}
run()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => db.end());
