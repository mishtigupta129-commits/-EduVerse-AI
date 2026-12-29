const retiredExam = value => /^CE?\s*[-.]?\s*[56](?:\s*·.*)?$/i.test(String(value||'').trim())
const db = require("./db.js");
let init;
async function tables() {
  await db.query(
    "CREATE TABLE IF NOT EXISTS ev_tests (id INT AUTO_INCREMENT PRIMARY KEY,teacher VARCHAR(15) NOT NULL,section CHAR(1) NOT NULL,subject VARCHAR(100) NOT NULL,title VARCHAR(90) NOT NULL,category VARCHAR(24) NOT NULL,held DATE NOT NULL,maximum INT NOT NULL,revision INT NOT NULL DEFAULT 1, UNIQUE(teacher,section,subject,title,held)) ENGINE=InnoDB",
  );
  await db.query(
    "CREATE TABLE IF NOT EXISTS ev_results (test_id INT NOT NULL,roll VARCHAR(15) NOT NULL,points DECIMAL(7,2) NOT NULL,feedback VARCHAR(300) NOT NULL,PRIMARY KEY(test_id,roll), FOREIGN KEY(test_id) REFERENCES ev_tests(id) ON DELETE CASCADE) ENGINE=InnoDB",
  );
 await db.query("CREATE TABLE IF NOT EXISTS ev_exam_map(test_id INT PRIMARY KEY, teacher VARCHAR(15) NOT NULL, section CHAR(1) NOT NULL, subject VARCHAR(100) NOT NULL, term VARCHAR(10) NOT NULL, component VARCHAR(20) NOT NULL, UNIQUE (teacher,section,subject,term,component), FOREIGN KEY(test_id) REFERENCES ev_tests(id) ON DELETE CASCADE) ENGINE=InnoDB")
}
function check(ok, message, code = 400) {
  if (!ok) throw Object.assign(Error(message), { status: code });
}
const avg = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : null);
module.exports = async function ({ u, post, body, send }) {
  const faculty = u.role === "Faculty";
  if (!faculty && u.role !== "Student") return send("Access denied", 403);
  if (!init)
    init = tables().catch((e) => {
      init = null;
      throw e;
    });
  await init;
  const c = await db.getConnection(),
    run = async (s, p = []) => (await c.execute(s, p))[0];
  const today = new Date().toLocaleDateString("sv-SE", {
    timeZone: "Asia/Kolkata",
  });
  try {
    await c.beginTransaction();

    let stamp
    if(!faculty){
      const tests=await run("SELECT t.id,t.revision FROM ev_tests t JOIN erp_teaching a ON a.faculty_id=t.teacher AND a.subject=t.subject AND a.section=t.section WHERE t.section=? ORDER BY t.id",[u.section])
      const grades=await run("SELECT a.id,a.title,a.due,g.score,g.feedback,w.submitted FROM erp_assignments a LEFT JOIN erp_grades g ON g.assignment_id=a.id AND g.roll=? LEFT JOIN erp_work w ON w.assignment_id=a.id AND w.roll=? WHERE a.section=? ORDER BY a.id",[u.roll,u.roll,u.section])
      stamp=require('node:crypto').createHash('sha256').update(JSON.stringify([today,tests,grades])).digest('hex')
      if(post&&body?.checkReport===true){await c.commit();return send({stamp})}
    }
    if (post) {
      check(faculty, "Faculty only", 403);
      const { section, id, title, category, maximum, held, marks, revision } =
        body;
      check(
        typeof section === "string" && /^[A-D]$/.test(section),
        "Invalid section",
      );
      const [course] = await run(
        "SELECT subject FROM erp_teaching WHERE faculty_id=? AND section=? FOR UPDATE",
        [u.roll, section],
      );
      check(
        course && course.subject === body.subject,
        "Class not assigned",
        403,
      );
      check(
        ["Quiz", "Internal", "Practical", "Midterm", "Final"].includes(
          category,
        ) &&
          typeof title === "string" && !retiredExam(title) && !retiredExam(body.component) &&
          title.trim() &&
          title.length <= 90 &&
          Number.isInteger(maximum) &&
          maximum > 0 &&
          maximum <= 1000,
        "Check assessment title, type and maximum.",
      );
      check(
        typeof held === "string" &&
          /^20\d\d-\d\d-\d\d$/.test(held) &&
          held <= today &&
          Number.isFinite(Date.parse(held)) &&
          new Date(held).toISOString().slice(0, 10) === held,
        "Choose a valid date up to today.",
      );
      const roster = new Set(
        (
          await run(
            "SELECT roll FROM erp_users WHERE section=? AND role='Student'",
            [section],
          )
        ).map((x) => x.roll),
      );
      check(
        Array.isArray(marks) && marks.length && marks.length <= roster.size,
        "Enter marks for at least one student.",
      );
      for (const m of marks) {
        check(
          m && roster.delete(m.roll),
          "Student outside this class or repeated",
          403,
        );
        check(
          Number.isFinite(m.points) &&
            m.points >= 0 &&
            m.points <= maximum &&
            Number(m.points.toFixed(2)) === m.points &&
            typeof m.feedback === "string" &&
            m.feedback.length <= 300,
          "Check marks and feedback.",
        );
      }
      let test = id;
      if (id != null) {
        check(Number.isInteger(id), "Invalid test");
        const [old] = await run(
          "SELECT * FROM ev_tests WHERE id=? AND teacher=? AND section=? AND subject=? FOR UPDATE",
          [id, u.roll, section, course.subject],
        );
        check(old, "Access denied", 403);
        check(
          old.revision === revision,
          "Another edit was saved. Refresh and try again.",
          409,
        );
        await run(
          "UPDATE ev_tests SET title=?,category=?,held=?,maximum=?,revision=revision+1 WHERE id=?",
          [title.trim(), category, held, maximum, id],
        );
        await run("DELETE FROM ev_results WHERE test_id=?", [id]);
      } else
        test = (
          await run(
            "INSERT INTO ev_tests(teacher,section,subject,title,category,held,maximum) VALUES(?,?,?,?,?,?,?)",
            [
              u.roll,
              section,
              course.subject,
              title.trim(),
              category,
              held,
              maximum,
            ],
          )
        ).insertId;
      if(body.term!=null){
        const {term,component}=body
        check(typeof term==='string'&&/^20[0-9]{2}-(ODD|EVEN)$/.test(term)&&['CE 1','CE 2','CE 3','CE 4','Midterm','End semester'].includes(component),'Invalid exam session or component')
        check(category===(component==='End semester'?'Final':component==='Midterm'?'Midterm':'Internal'),'Invalid exam type')
        const [existing]=await run('SELECT * FROM ev_exam_map WHERE test_id=?',[test])
        if(existing)check(existing.term===term&&existing.component===component,'Exam session changed. Refresh.',409)
        else await run('INSERT INTO ev_exam_map(test_id,teacher,section,subject,term,component) VALUES (?,?,?,?,?,?)',[test,u.roll,section,course.subject,term,component])
      }
      await c.query(
        "INSERT INTO ev_results(test_id,roll,points,feedback) VALUES ?",
        [marks.map((m) => [test, m.roll, m.points, m.feedback.trim()])],
      );
      await c.commit();
      return send(true);
    }
    const classes = await run(
      "SELECT t.section,t.subject,t.faculty_id,f.name teacher FROM erp_teaching t JOIN erp_users f ON f.roll=t.faculty_id WHERE " +
        (faculty ? "t.faculty_id=?" : "t.section=?") +
        " ORDER BY t.section,t.subject",
      [faculty ? u.roll : u.section],
    );
    for (const group of classes) {
      const { section, subject, faculty_id } = group,
        key = [section, subject, faculty_id];
      const people = await run(
        "SELECT s.roll,s.name,COUNT(m.day) total,COALESCE(SUM(m.present),0) attended FROM erp_users s LEFT JOIN erp_marks m ON m.roll=s.roll AND m.subject=? WHERE s.role='Student' AND s.section=? GROUP BY s.roll,s.name ORDER BY s.roll",
        [subject, section],
      );
      const tasks = await run(
        "SELECT a.id,a.title,a.due,w.roll,w.submitted FROM erp_assignments a LEFT JOIN erp_work w ON w.assignment_id=a.id WHERE a.section=? AND a.subject=? AND a.owner_id=? ORDER BY a.due DESC,a.id DESC",
        key,
      );
      const grades = await run(
        "SELECT g.assignment_id,g.roll,g.score,g.feedback FROM erp_grades g JOIN erp_assignments a ON a.id=g.assignment_id WHERE a.section=? AND a.subject=? AND a.owner_id=?",
        key,
      );
      const tests = (await run(
        "SELECT t.id,title,category,held,maximum,revision,m.term,m.component FROM ev_tests t LEFT JOIN ev_exam_map m ON m.test_id=t.id WHERE t.section=? AND t.subject=? AND t.teacher=? ORDER BY held DESC,id DESC",
        key,
      )).filter(t=>!retiredExam(t.component||t.title));
      const visibleIds=new Set(tests.map(t=>t.id));
      const scores = await run(
        "SELECT r.* FROM ev_results r JOIN ev_tests t ON t.id=r.test_id WHERE t.section=? AND t.subject=? AND t.teacher=?",
        key,
      );
      const titles = [
        ...new Map(
          tasks.map((t) => [t.id, { id: t.id, title: t.title, due: t.due }]),
        ).values(),
      ];
      for (const s of people) {
        s.attended = Number(s.attended);
        s.total = Number(s.total);
        s.attendance = s.total ? (100 * s.attended) / s.total : null;
        s.tasks = titles.map((t) => ({
          ...t,
          ...tasks.find((x) => x.id === t.id && x.roll === s.roll),
          ...grades.find((x) => x.assignment_id === t.id && x.roll === s.roll),
        }));
        s.results = scores.filter(r=>visibleIds.has(r.test_id))
          .filter((x) => x.roll === s.roll)
          .map((x) => ({ ...x, points: Number(x.points) }));
        s.done = s.tasks.filter((t) => t.submitted || t.score != null).length;
        s.overdue = s.tasks.filter(
          (t) => !t.submitted && t.score == null && t.due < today,
        ).length;
        s.graded = s.tasks
          .filter((t) => t.score != null)
          .map((t) => Number(t.score));
        s.assignment = avg(s.graded);
        s.exam = avg(
          s.results.map(
            (r) =>
              (100 * r.points) / tests.find((t) => t.id === r.test_id).maximum,
          ),
        );
        s.score = avg([s.assignment, s.exam].filter((x) => x != null));
      }
      group.tests = tests;
      const available = people.filter((x) => x.score != null);
      group.average =
        available.length >= 3 ? avg(available.map((x) => x.score)) : null;
      group.people = faculty ? people : people.filter((x) => x.roll === u.roll);
    }
    await c.commit();
    return send({ stamp, classes, faculty, today, name: u.name, roll: u.roll });
  } catch (e) {
    await c.rollback();
    if (e.status) return send(e.message, e.status);
    if (e.code === "ER_DUP_ENTRY")
      return send(
        "This assessment already exists. Edit it from the list.",
        409,
      );
    throw e;
  } finally {
    c.release();
  }
};
