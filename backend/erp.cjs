const registryAPI = require("./registry.cjs");
const db = require("./db.js"),
  crypto = require("node:crypto"),
  http = require("node:http");

const scrypt = require("node:util").promisify(crypto.scrypt);

const sessions = new Map(),
  attempts = new Map();

const { subjects } = require("./teaching.json");

// Railway deployment configuration
const PORT = Number(process.env.PORT || 5055);
const FRONTEND_ORIGIN =
  process.env.FRONTEND_ORIGIN || "http://localhost:5173";
const ERP_PUBLIC_HOST =
  process.env.ERP_PUBLIC_HOST || "127.0.0.1:5055";

const slots = [
  "09:00 – 09:50",
  "09:50 – 10:40",
  "10:40 – 11:30",
  "12:20 – 13:10",
];

const query = async (sql, args = []) =>
  (await db.execute(sql, args))[0];

setInterval(() => {
  for (const [id, s] of sessions)
    if (s.expires < Date.now()) sessions.delete(id);
  attempts.clear();
}, 60000).unref();

http
  .createServer(async (req, res) => {
    const send = (data, status = 200) => {
      res.writeHead(status, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      });
      res.end(JSON.stringify(data));
    };

    try {
      // Railway and local origin validation
      if (
        req.headers.origin !== FRONTEND_ORIGIN ||
        req.headers.host !== ERP_PUBLIC_HOST
      )
        return send("Invalid origin", 403);

      res.setHeader("Access-Control-Allow-Origin", req.headers.origin);
      res.setHeader("Vary", "Origin");

      res.setHeader(
        "Access-Control-Allow-Headers",
        "Authorization, Content-Type",
      );

      res.setHeader(
        "Access-Control-Allow-Methods",
        "GET, POST, OPTIONS"
      );

      if (req.method === "OPTIONS") return res.end();

      const { pathname: p, searchParams: q } = new URL(
        req.url,
        "http://localhost",
      );

      const post = req.method === "POST";

      if (!post && req.method !== "GET")
        return send("Invalid method", 405);

      req.setEncoding("utf8");
      let raw = "";

      for await (const chunk of req) {
        raw += chunk;

        if (
          raw.length >
          (p === "/student-profile"
            ? 600000
            : p === "/faculty-profile"
            ? 600000
            : p === "/events"
            ? 6000000
            : p === "/registry"
            ? 6000000
            : p === "/progress"
            ? 160000
            : p === "/library" || p === "/library-admin"
            ? 8500000
            : p.startsWith("/coursework")
            ? 8500000
            : 40000)
        )
          return send("Too large", 413);
      }

      let body = {};

      if (raw)
        try {
          body = JSON.parse(raw);
        } catch {
          return send("Invalid JSON", 400);
        }

      if (post && p === "/library-admin")
        return await require("./library.cjs")({ body, send });

      const token = req.headers.authorization?.match(
        /^Bearer ([a-f0-9]{64})$/,
      )?.[1];

      if (p === "/registry")
        return await registryAPI.office({
          token,
          body,
          post,
          send,
          userSessions: sessions,
        });

      if (p === "/login" && post) {
        const email = String(body.email).trim().toLowerCase();

        if (
          typeof body.password !== "string" ||
          body.password.length > 256
        )
          return send("Invalid input", 400);

        attempts.set(email, (attempts.get(email) || 0) + 1);

        if (attempts.get(email) === 11)
          require("./notices.cjs").warn();

        if (attempts.get(email) > 10)
          return send("Try again in one minute", 429);

        const [row] = await query(
          "SELECT * FROM erp_users WHERE email=?",
          [email],
        );

        const [salt, hash] =
          (row?.passhash || "dummy:").split(":");

        const check = await scrypt(body.password, salt, 64);

        if (
          !row ||
          row.role !== body.role ||
          !crypto.timingSafeEqual(
            check,
            Buffer.from(hash, "hex")
          )
        )
          return send(
            "Check your role, email and password.",
            401
          );

        if (await registryAPI.disabled(row.roll))
          return send(
            "Account suspended. Contact administration.",
            403
          );

        const { roll, name, role, section } = row;

        const user = { roll, name, role, section, email };

        const id = crypto.randomBytes(32).toString("hex");

        sessions.delete(token);

        sessions.set(id, {
          user,
          expires: Date.now() + 8 * 3600000,
        });

        return send({ user, token: id });
      }

      if (p === "/logout") {
        sessions.delete(token);
        return send(true);
      }

      const session = sessions.get(token);

      if (!session || session.expires < Date.now())
        return send("Please sign in again", 401);

      const [u] = await query(
        "SELECT roll,name,email,role,section FROM erp_users WHERE roll=?",
        [session.user.roll],
      );

      if (!u || (await registryAPI.disabled(u.roll)))
        return send("Please sign in again", 401);

      if (p === "/student-profile")
        return await require("./studentProfile.cjs")(
          u, post, body, send
        );

      if (p === "/study-plan")
        return await require("./studyPlan.cjs")(
          u, post, body, send
        );

      if (p === "/student-home" && !post)
        return await require("./studentHome.cjs")(u, send);

      if (p === "/faculty-profile")
        return await require("./facultyProfile.cjs")(
          u, post, body, send
        );

      if (p === "/faculty-home" && !post)
        return await require("./facultyHome.cjs")(
          u, slots, send
        );

      if (post && p === "/events")
        return await require("./campusEvents.cjs").handle(
          u, body, send
        );

      if (post && p === "/notices")
        return await require("./notices.cjs").handle(
          u, body, send
        );

      const catalogueSubjects = await query(
        "SELECT DISTINCT subject FROM erp_teaching WHERE faculty_id=? OR section=?",
        [u.roll, u.section]
      );

      const subjects = catalogueSubjects.map(
        (r) => r.subject
      );

      const faculty = u.role === "Faculty";

      const teaching = faculty
        ? await query(
            "SELECT section,subject FROM erp_teaching WHERE faculty_id=? ORDER BY section",
            [u.roll],
          )
        : [];

      const courses = Object.fromEntries(
        teaching.map((x) => [x.section, x.subject]),
      );

      if (faculty)
        u.section = Object.keys(courses).join("");

      if (post && p === "/library")
        return await require("./library.cjs")({
          body, u, courses, send,
        });

      if (p === "/progress")
        return await require("./progress.cjs")({
          u, post, body, send,
        });

      if (p === "/me")
        return send({ ...u, courses });

      if (
        p === "/coursework" ||
        p.startsWith("/coursework/")
      )
        return await require("./coursework.cjs")({
          u, faculty, courses, p, q, post, body, send,
        });

      if (p === "/student") {
        const roll = faculty ? q.get("roll") : u.roll;

        const [student] = await query(
          "SELECT roll,name,section FROM erp_users WHERE role='Student' AND roll=?",
          [roll],
        );

        if (!student || !u.section.includes(student.section))
          return send("Access denied", 403);

        return send({
          student,
          subjects,
          slots,
          rows: (
            await query(
              "SELECT day,slot,subject,present,late FROM erp_marks WHERE roll=? ORDER BY day DESC,slot",
              [roll],
            )
          ).filter(
            (row) =>
              !faculty ||
              row.subject === courses[student.section],
          ),
        });
      }

      if (!faculty)
        return send("Faculty only", 403);

      const roster = await query(
        "SELECT roll,name,section FROM erp_users WHERE role='Student' AND LOCATE(section,?)>0 ORDER BY roll",
        [u.section],
      );

      if (p === "/setup")
        return send({ roster, slots, subjects, courses });

      const section = q.get("section"),
        day = q.get("day"),
        slot = Number(q.get("slot"));

      if (
        !u.section.includes(section) ||
        !/^[ABCD]$/.test(section)
      )
        return send("Section not assigned", 403);

      const group = roster.filter(
        (x) => x.section === section
      );

      if (
        p !== "/class" ||
        !group.length ||
        !q.get("slot") ||
        !slots[slot] ||
        !/^\d{4}-\d\d-\d\d$/.test(day) ||
        !Number.isFinite(Date.parse(day)) ||
        new Date(day).toISOString().slice(0, 10) !== day ||
        day >
          new Date().toLocaleDateString("sv-SE", {
            timeZone: "Asia/Kolkata",
          })
      )
        return send("Invalid class or date", 400);

      const sql =
        "SELECT m.roll,m.subject,m.present,m.late FROM erp_marks m JOIN erp_users u ON m.roll=u.roll WHERE u.section=? AND m.day=? AND m.slot=? ORDER BY m.roll";

      const params = [section, day, slot];

      if (!post) {
        const rows = await query(sql, params);

        if (
          rows.some(
            (r) => r.subject !== courses[section]
          )
        )
          return send([{ blocked: true }]);

        return send(rows);
      }

      const {
        marks,
        subject,
        late = [],
        previous,
      } = body;

      if (courses[section] !== subject)
        return send("Subject not assigned", 403);

      if (
        !subjects.includes(subject) ||
        !marks ||
        Object.keys(marks).length !== group.length ||
        !group.every(
          (x) => [0, 1].includes(marks[x.roll])
        ) ||
        !Array.isArray(late) ||
        !late.every(
          (r) =>
            group.some((x) => x.roll === r) &&
            marks[r] === 1
        )
      )
        return send("Check marks", 400);

      const conn = await db.getConnection();

      try {
        await conn.beginTransaction();

        await conn.execute(
          "SELECT roll FROM erp_users WHERE roll=? FOR UPDATE",
          [group[0].roll],
        );

        const [current] = await conn.execute(sql, params);

        if (current.some((x) => x.subject !== subject)) {
          await conn.rollback();

          return send(
            "Another subject already occupies this slot. Select another slot.",
            409,
          );
        }

        if (
          JSON.stringify(previous) !==
          JSON.stringify(current)
        ) {
          await conn.rollback();

          return send(
            "Class changed. Reload before saving.",
            409
          );
        }

        await conn.query(
          "INSERT INTO erp_marks (roll,day,slot,subject,present,late,updated_by) VALUES ? ON DUPLICATE KEY UPDATE subject=VALUES(subject),present=VALUES(present),late=VALUES(late),updated_by=VALUES(updated_by)",
          [
            group.map((x) => [
              x.roll,
              day,
              slot,
              subject,
              marks[x.roll],
              Number(late.includes(x.roll)),
              u.roll,
            ]),
          ],
        );

        await conn.commit();
        return send(true);

      } catch (e) {
        await conn.rollback();
        throw e;

      } finally {
        conn.release();
      }

    } catch (e) {
      console.error(e.code || e.message);
      send("Check backend terminal and MySQL setup.", 500);
    }
  })

  // Railway compatible server
  .listen(PORT, "0.0.0.0", () => {
    console.log(`EduVerse MySQL API running on port ${PORT}`);
  });

require("./notices.cjs").start();

require("./campusEvents.cjs").start();