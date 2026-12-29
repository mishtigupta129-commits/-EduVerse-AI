const db = require("./db.js");
let ready;
async function init() {
  await db.query(
    "CREATE TABLE IF NOT EXISTS erp_work (assignment_id INT,roll VARCHAR(15),answer TEXT NOT NULL,url TEXT NOT NULL,submitted VARCHAR(24) NOT NULL,PRIMARY KEY(assignment_id,roll)) ENGINE=InnoDB",
  );
  await db.query(
    "CREATE TABLE IF NOT EXISTS erp_attachments (assignment_id INT,owner_key VARCHAR(15),filename VARCHAR(150) NOT NULL,content MEDIUMBLOB NOT NULL,PRIMARY KEY(assignment_id,owner_key)) ENGINE=InnoDB",
  );
}
function check(v, msg = "Invalid input", status = 400) {
  if (!v) throw Object.assign(new Error(msg), { status });
}
function file(f) {
  if (!f) return;
  check(
    typeof f.name === "string" &&
      typeof f.data === "string" &&
      f.data.length <= 4194304,
    "File exceeds 3 MB",
  );
  const bytes = Buffer.from(f.data, "base64"),
    ext = f.name.split(".").pop().toLowerCase();
  const sig = {
    pdf: "255044462d",
    png: "89504e470d0a1a0a",
    jpg: "ffd8ff",
    jpeg: "ffd8ff",
  }[ext];
  check(
    typeof sig === "string" &&
      bytes.subarray(0, 8).toString("hex").startsWith(sig),
    "Choose a PDF, PNG or JPG file",
  );
  return [f.name.replace(/[^\w. -]/g, "_").slice(-145), bytes];
}
const teaching =
  " JOIN erp_teaching t ON t.section=a.section AND t.subject=a.subject AND t.faculty_id=a.owner_id ";
module.exports = async function ({
  u,
  faculty,
  courses,
  p,
  q,
  post,
  body,
  send,
}) {
  if (!ready)
    ready = init().catch((e) => {
      ready = null;
      throw e;
    });
  await ready;
  const c = await db.getConnection();
  const run = async (sql, args = []) => (await c.execute(sql, args))[0];
  const today = new Date().toLocaleDateString("sv-SE", {
    timeZone: "Asia/Kolkata",
  });
  const deny = "Assignment access denied";
  try {
    check(faculty || u.role === "Student", deny, 403);
    const {
      section,
      title,
      details = "",
      due,
      answer = "",
      url = "",
      score,
      feedback = "",
    } = body;
    const id = post ? body.id : Number(q.get("id"));
    if (p === "/coursework" && !post) {
      const rows = await run(
        "SELECT a.*,f.name teacher,b.filename brief,r.filename referenceFile FROM erp_assignments a " +
          teaching +
          " JOIN erp_users f ON f.roll=a.owner_id LEFT JOIN erp_attachments b ON b.assignment_id=a.id AND b.owner_key='brief' LEFT JOIN erp_attachments r ON r.assignment_id=a.id AND r.owner_key='reference' WHERE " +
          (faculty ? "a.owner_id=?" : "a.section=?") +
          " ORDER BY a.id DESC",
        [faculty ? u.roll : u.section],
      );
      if (faculty) {
        const counts = await run(
          "SELECT a.id,COUNT(s.roll) total,COUNT(w.roll) done FROM erp_assignments a JOIN erp_users s ON s.section=a.section AND s.role='Student' LEFT JOIN erp_work w ON w.roll=s.roll AND w.assignment_id=a.id WHERE a.owner_id=? GROUP BY a.id",
          [u.roll],
        );
        for (const a of rows)
          Object.assign(
            a,
            counts.find((x) => x.id === a.id),
          );
      } else {
        const mine = await run(
          "SELECT a.id,w.answer,w.url,w.submitted,b.filename,g.score,g.feedback FROM erp_assignments a LEFT JOIN erp_work w ON w.assignment_id=a.id AND w.roll=? LEFT JOIN erp_attachments b ON b.assignment_id=a.id AND b.owner_key=? LEFT JOIN erp_grades g ON g.assignment_id=a.id AND g.roll=? WHERE a.section=?",
          [u.roll, u.roll, u.roll, u.section],
        );
        for (const a of rows)
          Object.assign(
            a,
            mine.find((x) => x.id === a.id),
          );
      }
      return send({ rows, courses, today, faculty, roll: u.roll });
    }
    await c.beginTransaction();
    const save = async (n, k, f) => {
      const pair = file(f);
      if (pair)
        await run("REPLACE INTO erp_attachments VALUES(?,?,?,?)", [
          n,
          k,
          ...pair,
        ]);
    };
    if (p === "/coursework" && post) {
      check(
        faculty &&
          typeof section === "string" &&
          /^[A-D]$/.test(section) &&
          courses[section],
        deny,
        403,
      );
      check(
        typeof title === "string" &&
          title.trim() &&
          title.length <= 150 &&
          typeof details === "string" &&
          details.length <= 3000,
        "Check title and instructions",
      );
      check(
        typeof due === "string" &&
          /^\d{4}-\d\d-\d\d$/.test(due) &&
          due >= today &&
          Number.isFinite(Date.parse(due)) &&
          new Date(due).toISOString().slice(0, 10) === due,
        "Choose today or a future date",
      );
      let n = id;
      if (id) {
        check(
          Number.isInteger(id) &&
            (
              await run(
                "SELECT id FROM erp_assignments WHERE id=? AND section=? AND owner_id=? AND subject=? FOR UPDATE",
                [id, section, u.roll, courses[section]],
              )
            ).length,
          deny,
          403,
        );
        await run(
          "UPDATE erp_assignments SET title=?,details=?,due=? WHERE id=?",
          [title.trim(), details, due, id],
        );
      } else
        n = (
          await run(
            "INSERT INTO erp_assignments(owner_id,section,subject,title,details,due) VALUES(?,?,?,?,?,?)",
            [u.roll, section, courses[section], title.trim(), details, due],
          )
        ).insertId;
      await save(n, "brief", body.brief);
      await save(n, "reference", body.reference);
    } else {
      check(Number.isInteger(id) && id > 0);
      const [a] = await run(
        "SELECT a.* FROM erp_assignments a " +
          teaching +
          " WHERE a.id=? FOR UPDATE",
        [id],
      );
      check(
        a && (faculty ? a.owner_id === u.roll : a.section === u.section),
        deny,
        403,
      );
      if (p === "/coursework/file" && !post) {
        const k = q.get("key");
        check(
          ["brief", "reference"].includes(k) ||
            (!faculty
              ? k === u.roll
              : (
                  await run(
                    "SELECT roll FROM erp_users WHERE role='Student' AND section=? AND roll=?",
                    [a.section, k],
                  )
                ).length),
          deny,
          403,
        );
        const [f] = await run(
          "SELECT filename,content FROM erp_attachments WHERE assignment_id=? AND owner_key=?",
          [id, k],
        );
        check(f, "File unavailable", 404);
        await c.commit();
        return send({ name: f.filename, data: f.content.toString("base64") });
      }
      if (p === "/coursework/register" && faculty && !post) {
        const people = await run(
          "SELECT s.roll,s.name,w.answer,w.url,w.submitted,b.filename,g.score,g.feedback FROM erp_users s LEFT JOIN erp_work w ON w.roll=s.roll AND w.assignment_id=? LEFT JOIN erp_attachments b ON b.owner_key=s.roll AND b.assignment_id=? LEFT JOIN erp_grades g ON g.roll=s.roll AND g.assignment_id=? WHERE s.section=? AND s.role='Student' ORDER BY s.roll",
          [id, id, id, a.section],
        );
        await c.commit();
        return send(people);
      }
      if (p === "/coursework/submit" && post && !faculty) {
        check(
          a.due >= today &&
            !(
              await run(
                "SELECT score FROM erp_grades WHERE assignment_id=? AND roll=?",
                [id, u.roll],
              )
            ).length,
          "Submission closed",
          403,
        );
        check(
          typeof answer === "string" &&
            answer.length <= 6000 &&
            typeof url === "string" &&
            url.length <= 1400 &&
            (!url || (/^https?:\/\//i.test(url) && URL.canParse(url))),
          "Check answer and link",
        );
        check(
          answer.trim() ||
            url ||
            body.file ||
            (
              await run(
                "SELECT filename FROM erp_attachments WHERE assignment_id=? AND owner_key=?",
                [id, u.roll],
              )
            ).length,
          "Attach a file, answer or link",
        );
        await save(id, u.roll, body.file);
        await run(
          "REPLACE INTO erp_work(assignment_id,roll,answer,url,submitted) VALUES(?,?,?,?,?)",
          [id, u.roll, answer.trim(), url, new Date().toISOString()],
        );
      } else if (p === "/coursework/grade" && post && faculty) {
        check(
          Number.isInteger(score) &&
            score >= 0 &&
            score <= 100 &&
            typeof feedback === "string" &&
            feedback.length <= 500,
        );
        check(
          (
            await run(
              "SELECT w.roll FROM erp_work w JOIN erp_users s ON w.roll=s.roll WHERE s.section=? AND s.role='Student' AND w.assignment_id=? AND w.roll=? AND w.submitted=?",
              [a.section, id, body.roll, body.submitted],
            )
          ).length,
          "Submission changed. Refresh before grading.",
          409,
        );
        await run(
          "REPLACE INTO erp_grades(assignment_id,roll,score,feedback) VALUES(?,?,?,?)",
          [id, body.roll, score, feedback],
        );
      } else check(false, deny, 403);
    }
    await c.commit();
    return send(true);
  } catch (e) {
    await c.rollback();
    if (e.status) return send(e.message, e.status);
    throw e;
  } finally {
    c.release();
  }
};
