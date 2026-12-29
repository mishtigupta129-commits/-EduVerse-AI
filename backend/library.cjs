const db = require("./db.js"),
  crypto = require("node:crypto");
const run = async (sql, args = []) => (await db.execute(sql, args))[0];
const types = [
  "PDF notes",
  "Video",
  "Slides",
  "Book",
  "Question paper",
  "Practice",
  "Website",
  "Syllabus",
  "Guidelines",
];
const hash = (s) => crypto.createHash("sha256").update(s).digest();
const fields =
  'r.id,r.owner,r.section,r.subject,r.year_start,r.unit_no,r.kind,r.title,r.description,r.url,r.filename,r.created_at,OCTET_LENGTH(r.content) bytes,COALESCE(f.name,"Academic office") teacher';
const base =
  " FROM ev_library r LEFT JOIN erp_users f ON f.roll=r.owner LEFT JOIN erp_teaching t ON t.section=r.section AND t.subject=r.subject AND t.faculty_id=r.owner ";
function valid(v, m = "Check resource details", code = 400) {
  if (!v) throw Object.assign(Error(m), { status: code });
}
async function library({ body: b, u, courses = {}, send }) {
  try {
    const admin = !u,
      staff = u?.role === "Faculty",
      student = u?.role === "Student";
    if (admin) {
      const [key] = await run(
        "SELECT digest FROM ev_library_config WHERE setting='admin'",
      );
      valid(
        key &&
          typeof b.access === "string" &&
          crypto.timingSafeEqual(key.digest, hash(b.access)),
        "Invalid resource admin key",
        403,
      );
    } else valid(staff || student, "Please sign in", 403);
    const {
      action,
      id,
      section,
      title,
      description = "",
      kind,
      unit,
      year,
      url = "",
      file,
    } = b;
    const scope = admin
      ? "1"
      : staff
        ? "(r.owner=? AND t.faculty_id IS NOT NULL)"
        : "((r.section=? AND t.faculty_id IS NOT NULL) OR (r.owner IS NULL AND r.section='*'))";
    const args = admin ? [] : [staff ? u.roll : u.section];
    if (action === "list") {
      const extra = student
        ? ",EXISTS(SELECT 1 FROM ev_library_saved s WHERE s.resource_id=r.id AND s.student=?) saved"
        : ",(SELECT COUNT(*) FROM ev_library_views v WHERE v.resource_id=r.id) readers";
      const rows = await run(
        "SELECT " +
          fields.replace('"Academic office"', "'Academic office'") +
          extra +
          base +
          " WHERE " +
          scope +
          " ORDER BY r.id DESC",
        student ? [u.roll, ...args] : args,
      );
      const weak = student
        ? await run(
            "SELECT a.subject,ROUND(AVG(g.score)) average_score FROM erp_grades g JOIN erp_assignments a ON a.id=g.assignment_id WHERE g.roll=? AND a.section=? GROUP BY a.subject HAVING AVG(g.score)<60",
            [u.roll, u.section],
          )
        : [];
      return send({
        rows,
        weak,
        courses,
        types,
        role: admin ? "Admin" : u.role,
      });
    }
    let old;
    if (id !== undefined) {
      valid(Number.isSafeInteger(id));
      [old] = await run(
        "SELECT r.id,r.owner,r.section,r.filename,r.url,r.subject" +
          base +
          " WHERE r.id=? AND " +
          scope,
        [id, ...args],
      );
      valid(old, "Resource unavailable", 403);
    }
    if (action === "bookmark" && student && old) {
      await run(
        b.saved
          ? "INSERT IGNORE INTO ev_library_saved(resource_id,student) VALUES (?,?)"
          : "DELETE FROM ev_library_saved WHERE resource_id=? AND student=?",
        [id, u.roll],
      );
      return send(true);
    }
    if (action === "open" && old) {
      const [item] = await run(
        "SELECT r.filename,r.content,r.url" +
          base +
          " WHERE r.id=? AND " +
          scope,
        [id, ...args],
      );
      valid(item, "Resource unavailable", 403);
      if (student)
        await run(
          "INSERT IGNORE INTO ev_library_views(resource_id,student) VALUES(?,?)",
          [id, u.roll],
        );
      return send({
        url: item.url,
        name: item.filename,
        data: item.content?.toString("base64"),
      });
    }
    valid(admin || staff, "Read only", 403);
    if (action === "remove" && old) {
      await run(
        "DELETE FROM ev_library WHERE id=?" + (admin ? "" : " AND owner=?"),
        admin ? [id] : [id, u.roll],
      );
      return send(true);
    }
    valid(action === "publish");
    valid(
      admin
        ? !old || old.owner === null
        : typeof section === "string" &&
            /^[A-D]$/.test(section) &&
            courses[section] &&
            (!old || section === old.section),
      "Choose your own assigned section",
      403,
    );
    valid(
      typeof title === "string" &&
        title.trim() &&
        title.length <= 140 &&
        types.includes(kind) &&
        typeof description === "string" &&
        description.length <= 2000 &&
        Number.isInteger(unit) &&
        unit >= 0 &&
        unit <= 20 &&
        Number.isInteger(year) &&
        year >= 2000 &&
        year <= 2100,
    );
    valid(
      typeof url === "string" &&
        url.length <= 1600 &&
        (!url || (/^https:\/\//i.test(url) && URL.canParse(url))) &&
        !(url && file),
      "Use either one file or one HTTPS link.",
    );
    let name = null,
      bytes = null;
    if (file) {
      valid(
        typeof file.data === "string" &&
          typeof file.name === "string" &&
          file.data.length <= 8388608,
        "Limit is 6 MB.",
      );
      bytes = Buffer.from(file.data, "base64");
      name = file.name.replace(/[^a-zA-Z0-9._ -]/g, "_").slice(-140);
      const ext = name.split(".").pop().toLowerCase();
      valid(
        (ext === "pdf" && bytes.subarray(0, 5).toString() === "%PDF-") ||
          (ext === "mp4" && bytes.subarray(4, 8).toString() === "ftyp") ||
          (ext === "pptx" &&
            bytes.subarray(0, 2).toString() === "PK" &&
            bytes.includes(Buffer.from("ppt/presentation.xml"))) ||
          (ext === "ppt" &&
            bytes.subarray(0, 8).toString("hex") === "d0cf11e0a1b11ae1"),
        "Choose PDF, MP4, PPT or PPTX.",
      );
    }
    const values = [title.trim(), description, kind, unit, year];
    if (old) {
      const replace = file || url;
      await run(
        "UPDATE ev_library SET title=?,description=?,kind=?,unit_no=?,year_start=?" +
          (replace ? ",url=?,filename=?,content=?" : "") +
          " WHERE id=?",
        [...values, ...(replace ? [url, name, bytes] : []), id],
      );
    } else {
      valid(file || url, "Attach a file or enter an HTTPS link.");
      await run(
        "INSERT INTO ev_library(title,description,kind,unit_no,year_start,url,filename,content,owner,section,subject) VALUES(?,?,?,?,?,?,?,?,?,?,?)",
        [
          ...values,
          url,
          name,
          bytes,
          admin ? null : u.roll,
          admin ? "*" : section,
          admin ? "University" : courses[section],
        ],
      );
    }
    return send(true);
  } catch (e) {
    if (e.status) return send(e.message, e.status);
    throw e;
  }
}
module.exports = library;
