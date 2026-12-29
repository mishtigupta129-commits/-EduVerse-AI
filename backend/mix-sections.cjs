const fs = require("node:fs");
process.chdir(__dirname);
const db = require("./db.js");
const roll = (i) => "CSE" + String(i + 1).padStart(3, "0");
const check = (ok, m) => {
  if (!ok) throw Error(m);
};
async function main() {
  const c = await db.getConnection();
  try {
    await c.beginTransaction();
    const read = async (sql) => (await c.query(sql))[0];
    const students = await read(
      "SELECT roll,name,email,section FROM erp_users WHERE role='Student' ORDER BY roll FOR UPDATE",
    );
    check(
      students.length === 200 && students.every((x, i) => x.roll === roll(i)),
      "Expected 200 demo students CSE001 to CSE200.",
    );
    const sorted = [...students].sort(
      (a, b) =>
        a.name.localeCompare(b.name, "en", { sensitivity: "base" }) ||
        a.email.localeCompare(b.email),
    );
    const start = sorted.findIndex((x) => x.name === "Anshika Garg") % 4;
    const plan = sorted
      .map((x, i) => ({ ...x, section: "ABCD"[(i - start + 4) % 4] }))
      .sort((a, b) => a.section.localeCompare(b.section));
    plan.forEach((x, i) => (x.next = roll(i)));
    const changed = plan.some(
      (x, i) => x.next !== x.roll || students[i].section !== x.section,
    );
    const count = async () =>
      Number((await read("SELECT COUNT(*) n FROM erp_marks"))[0].n);
    const before = await count();
    if (changed) {
      check(
        !(await read("SELECT 1 FROM erp_assignments LIMIT 1")).length,
        "Assignments exist. No changes made. A section history migration is needed.",
      );
      check(
        !(
          await read(
            "SELECT 1 FROM erp_users WHERE roll LIKE 'TMP%' UNION ALL SELECT 1 FROM erp_marks WHERE roll LIKE 'TMP%' UNION ALL SELECT 1 FROM erp_roll_map WHERE new_roll LIKE 'TMP%' LIMIT 1",
          )
        ).length,
        "Temporary IDs in use.",
      );
      check(
        (
          await read(
            "SELECT COUNT(*) n FROM erp_roll_map r JOIN erp_users u ON u.roll=r.new_roll WHERE u.role='Student'",
          )
        )[0].n == 200,
        "Invalid roll map.",
      );
      await c.query(
        "CREATE TEMPORARY TABLE ev_moves (src VARCHAR(15) PRIMARY KEY,dst VARCHAR(15) UNIQUE,sec CHAR(1))",
      );
      await c.query("INSERT INTO ev_moves VALUES ?", [
        plan.map((x) => [x.roll, x.next, x.section]),
      ]);
      for (const [table, col] of [
        ["erp_users", "roll"],
        ["erp_marks", "roll"],
        ["erp_roll_map", "new_roll"],
      ]) {
        await c.query(
          "UPDATE " +
            table +
            " t JOIN ev_moves m ON t." +
            col +
            "=m.src SET t." +
            col +
            "=CONCAT('TMP',m.dst)" +
            (table === "erp_users" ? ",t.section=m.sec" : ""),
        );
        await c.query(
          "UPDATE " +
            table +
            " SET " +
            col +
            "=SUBSTRING(" +
            col +
            ",4) WHERE " +
            col +
            " LIKE 'TMP%'",
        );
      }
    }
    const result = await read(
      "SELECT roll,name,email,section FROM erp_users WHERE role='Student' ORDER BY roll",
    );
    check(
      result.every(
        (x, i) => x.email === plan[i].email && x.section === plan[i].section,
      ) && before === (await count()),
      "Roster verification failed.",
    );
    const csv = [
      "Section,ClassRoll,StudentID,Name",
      ...result.map((x, i) =>
        [x.section, (i % 50) + 1, x.roll, x.name].join(","),
      ),
    ].join("\r\n");
    const source = "../ERP-six-logins.csv";
    if (fs.existsSync(source)) {
      const map = new Map(result.map((x) => [x.email, x]));
      const lines = fs
        .readFileSync(source, "utf8")
        .trim()
        .split(/\r?\n/)
        .map((line) => {
          const a = line.split(",");
          if (a[2] === "Student") {
            const x = map.get(a[4]);
            check(x, "Unknown email in old login list");
            a[0] = x.roll;
            a[3] = x.section;
          }
          return a.join(",");
        });
      const out = [lines.shift(), ...lines.sort()].join("\r\n");
      const dest = "../ERP-mixed-logins.csv";
      if (!fs.existsSync(dest))
        fs.writeFileSync(dest, out, { flag: "wx", mode: 0o600 });
      else
        check(
          fs.readFileSync(dest, "utf8") === out,
          "Move existing ERP-mixed-logins.csv to a safe location first.",
        );
    }
    fs.writeFileSync("../ERP-class-list.csv", csv);
    await c.commit();
    console.log(
      changed ? "Updated" : "Already sorted",
      "| A: 50 B: 50 C: 50 D: 50 | Attendance records:",
      before,
    );
    console.log(
      result.find((x) => x.name === "Anshika Garg")?.roll,
      "Anshika Garg",
    );
  } catch (e) {
    await c.rollback();
    throw e;
  } finally {
    c.release();
  }
}
main()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => db.end());
