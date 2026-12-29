import { useState, useEffect, useRef } from "react";
import {
  ClipboardCheck,
  Users,
  CalendarCheck,
  GraduationCap,
  ArrowLeft,
  Download,
  Plus,
  RefreshCw,
  ChevronRight,
  Printer,
  Target,
  AlertCircle, SlidersHorizontal,LayoutGrid,
} from "lucide-react";
import { erp } from "./erp";
import "./progress.css";
const avg = (a) => {
  const v = a.filter((n) => n != null);
  return v.length ? v.reduce((x, y) => x + y, 0) / v.length : null;
};
const fmt = (n) => (n == null ? "—" : Number(n.toFixed(1)) + "%");
const tone = (n) =>
  n == null ? "" : n < 60 ? "warn" : n >= 80 ? "green" : "blue";
const why = (s) =>
  [
    s.score != null && s.score < 60 && "Score below 60%",
    s.attendance != null && s.attendance < 75 && "Attendance below 75%",
    s.overdue > 0 && s.overdue + " overdue",
  ].filter(Boolean);
const date = (d) =>
  new Date(d + "T12:00:00").toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
const metrics =
  "Scores use the mean of graded assignments and the mean of test percentages, weighted equally. If only one is available it carries the full score. Overall scores average available subjects. Attendance and ungraded work are separate. Class averages need at least three scored students.";
function Tiles({ list }) {
  return (
    <div className="pg-tiles">
      {list.map(([title, note, sub, I], i) => (
        <article key={title}>
          <div className="pg-row">
            <span>{title}</span>
            <I size={19} />
          </div>
          <strong>{note}</strong>
          <small>{sub}</small>
        </article>
      ))}
    </div>
  );
}
function Bar({ n, compare }) {
  return (
    <div className="pg-track">
      <i style={{ width: (n ?? 0) + "%" }} />
      {compare != null && (
        <b title={"Class " + fmt(compare)} style={{ left: compare + "%" }} />
      )}
    </div>
  );
}
function Details({ s, c, today }) {
  const lines = [
    ...c.tests.map((t) => {
      const r = s.results.find((x) => x.test_id === t.id);
      return {
        type: t.category,
        title: t.title,
        day: t.held,
        points: r?.points,
        max: t.maximum,
        feedback: r?.feedback,
        status: "Not marked",
      };
    }),
    ...s.tasks.map((t) => ({
      type: "Assignment",
      title: t.title,
      day: t.due,
      points: t.score,
      max: 100,
      feedback: t.feedback,
      status: t.submitted ? "In review" : t.due < today ? "Overdue" : "Pending",
    })),
  ].sort((a, b) => b.day.localeCompare(a.day));
  return (
    <article className="pg-pad">
      <h2>{c.subject}</h2>
      <small>
        CSE {c.section} · {c.teacher} · {s.name} · {s.roll}
      </small>
      <div className="pg-badges">
        {why(s).map((x) => (
          <em key={x}>{x}</em>
        ))}
      </div>
      <div className="pg-grid">
        {[
          ["Score", fmt(s.score)],
          ["Attendance", s.attended + "/" + s.total],
          ["Submitted", s.done + "/" + s.tasks.length],
          ["Tests graded", s.results.length + "/" + c.tests.length],
        ].map(([a, b]) => (
          <div key={a}>
            <small>{a}</small>
            <h2>{b}</h2>
          </div>
        ))}
      </div>
      {s.results.length >= 2 && (
        <div className="pg-line">
          <h3>Test history</h3>
          <small>Oldest to newest · percentage of maximum marks</small>
          <div className="pg-history">
            {[...c.tests].reverse().map((t) => {
              const r = s.results.find((x) => x.test_id === t.id);
              if (!r) return null;
              const n = (100 * r.points) / t.maximum;
              return (
                <div key={t.id} title={date(t.held)}>
                  <b>{fmt(n)}</b>
                  <div style={{ height: 2 + n + "px" }} />
                  <small>{t.title}</small>
                </div>
              );
            })}
          </div>
        </div>
      )}
      <h3>Marks & feedback</h3>
      {lines.length === 0 && <p>No coursework or assessments yet.</p>}
      {lines.map((x, i) => (
        <div className="pg-row pg-line" key={i}>
          <div className="pg-grow">
            <small>
              {x.type} · {x.type === "Assignment" ? "Due " : ""}
              {date(x.day)}
            </small>
            <h3>{x.title}</h3>
            {x.feedback && <p>{x.feedback}</p>}
          </div>
          <b className={x.points == null ? "" : tone((x.points * 100) / x.max)}>
            {x.points == null ? x.status : x.points + " / " + x.max}
          </b>
        </div>
      ))}
    </article>
  );
}
function Student({ d }) {
  const [pick, choose] = useState("");
  const groups = d.classes.filter((c) => c.people.length);
  if (!groups.length) return <article>No subjects assigned yet.</article>;
  const a = groups.map((c) => c.people[0]),
    mean = avg(a.map((x) => x.score)),
    sum = (f) => a.reduce((n, x) => n + f(x), 0);
  const focus = groups.find((c) => c.subject === pick) || groups[0];
  const weak = groups.filter((c) => why(c.people[0]).length);
  const compare = avg(
    groups.filter((c) => c.people[0].score != null).map((c) => c.average),
  );
  return (
    <>
      <Tiles
        list={[
          [
            "Overall score",
            fmt(mean),
            a.filter((s) => s.score != null).length + " subjects graded",
            GraduationCap,
          ],
          ["Class average", fmt(compare), "Across your scored subjects", Users],
          [
            "Attendance",
            fmt(
              sum((s) => s.total)
                ? (sum((s) => s.attended) * 100) / sum((s) => s.total)
                : null,
            ),
            sum((s) => s.attended) + " / " + sum((s) => s.total) + " lectures",
            CalendarCheck,
          ],
          [
            "Assignments",
            sum((s) => s.done) + " / " + sum((s) => s.tasks.length),
            sum((s) => s.overdue) + " overdue",
            ClipboardCheck,
          ],
        ]}
      />
      <div className="pg-split">
        <article>
          <div className="pg-row">
            <h2>Subject comparison</h2>
            <small>▰ Your score　 | Class average</small>
          </div>
          {groups.map((c) => {
            const s = c.people[0];
            return (
              <button
                key={c.subject}
                className={"pg-sub " + (focus === c ? "selected" : "")}
                onClick={() => choose(c.subject)}
              >
                <div className="pg-row">
                  <b>{c.subject}</b>
                  <b>{fmt(s.score)}</b>
                </div>
                <Bar n={s.score} compare={c.average} />
                <div className="pg-row">
                  <small>Class {fmt(c.average)}</small>
                  <small>Attendance {fmt(s.attendance)}</small>
                </div>
              </button>
            );
          })}
        </article>
        <div className="pg-stack">
          <article className="pg-focus">
            <Target />
            <h2>Study priorities</h2>
            {weak.length ? (
              weak.map((c) => (
                <button
                  className="pg-sub"
                  key={c.subject}
                  onClick={() => choose(c.subject)}
                >
                  <b>{c.subject}</b>
                  <small>{why(c.people[0]).join(" · ")}</small>
                </button>
              ))
            ) : (
              <p>No follow-up flagged from recorded results.</p>
            )}
            <div className="pg-row">
              <a href="/student/resources">Study materials ↗</a>
              <a href="/student/assignments">Assignments ↗</a>
            </div>
          </article>
          <article>
            <h2>Score breakdown</h2>
            <small>{focus.subject}</small>
            {[
              ["Assignments", focus.people[0].assignment],
              ["Tests & exams", focus.people[0].exam],
            ].map(([l, n]) => (
              <div key={l} className="pg-line">
                <div className="pg-row">
                  {l}
                  <b>{fmt(n)}</b>
                </div>
                <Bar n={n} />
              </div>
            ))}
          </article>
        </div>
      </div>
      <div className="pg-row">
        <h2>Subject report</h2>
        <select
          aria-label="Report subject"
          value={focus.subject}
          onChange={(e) => choose(e.target.value)}
        >
          {groups.map((c) => (
            <option key={c.subject}>{c.subject}</option>
          ))}
        </select>
      </div>
      <Details c={focus} s={focus.people[0]} today={d.today} />
      <div className="pg-print">
        {groups
          .filter((c) => c !== focus)
          .map((c) => (
            <Details key={c.subject} c={c} s={c.people[0]} today={d.today} />
          ))}
      </div>
    </>
  );
}
function Editor({ c, today, test, close, reload,initial }) {
  const [query, filter] = useState(initial||""),
    [busy, setBusy] = useState(false),
    [error, fail] = useState("");
  const [marks, set] = useState(() =>
    Object.fromEntries(
      c.people.map((p) => {
        const r = p.results.find((x) => x.test_id === test.id);
        return [
          p.roll,
          {
            roll: p.roll,
            points: r?.points ?? "",
            feedback: r?.feedback ?? "",
          },
        ];
      }),
    ),
  );
  const [max, limit] = useState(test.maximum ?? 100);
  const list = Object.values(marks).filter((m) => m.points !== "");
  function update(r, field, v) {
    set({ ...marks, [r]: { ...marks[r], [field]: v } });
  }
  async function submit(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    if (!list.length) return fail("Enter at least one score.");
    if (Object.values(marks).some((m) => m.points === "" && m.feedback.trim()))
      return fail("Enter a score for each feedback entry.");
    if (
      list.some((m) => Number(m.points) < 0 || Number(m.points) > Number(max))
    )
      return fail("A score is outside the maximum.");
    const removed = c.people.filter(
      (p) =>
        p.results.some((r) => r.test_id === test.id) &&
        marks[p.roll].points === "",
    ).length;
    if (removed && !confirm("Clear " + removed + " previously saved marks?"))
      return;
    setBusy(true);
    fail("");
    try {
      await erp("/progress", {
        ...f,term:test.term,component:test.component,category:test.component?test.category:f.category,
        id: test.id,
        revision: test.revision,
        section: c.section,
        subject: c.subject,
        maximum: Number(max),
        marks: list.map((m) => ({ ...m, points: Number(m.points) })),
      });
      close();
      await reload("Marks published to student reports.");
    } catch (e) {
      fail(e.message);
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit}>
      <fieldset disabled={busy}>
        <article>
          <div className="pg-row">
            <button
              type="button"
              onClick={() => {
                if (confirm("Leave without saving changes?")) close();
              }}
            >
              <ArrowLeft />
              Cancel
            </button>
            <h2>
              {test.id ? "Edit" : "New"} assessment · CSE {c.section}
            </h2>
          </div>
          <p>
            {c.subject} · Blank scores stay unmarked. Enter 0 for a zero score.
            Saving publishes marks and feedback immediately.
          </p>
          <div className="pg-inputs">
            <label>
              Title
              <input
                name="title" readOnly={!!test.component}
                required
                maxLength={90}
                placeholder="e.g. Unit 2 test"
                defaultValue={test.title}
              />
            </label>
            <label>
              Type
              <select name="category" disabled={!!test.component} defaultValue={test.category}>
                {["Quiz", "Internal", "Practical", "Midterm", "Final"].map(
                  (k) => (
                    <option key={k}>{k}</option>
                  ),
                )}
              </select>
            </label>
            <label>
              Date
              <input
                name="held"
                type="date"
                required
                max={today}
                defaultValue={test.held || today}
              />
            </label>
            <label>
              Out of
              <input
                aria-label="Maximum"
                type="number"
                min="1"
                max="1000"
                value={max}
                required
                onChange={(e) => limit(e.target.value)}
              />
            </label>
          </div>
          <div className="pg-sticky">
            <div className="pg-row">
              <input
                placeholder="Search name or ID"
                value={query}
                onChange={(e) => filter(e.target.value)}
              />
              <b>
                {list.length} / {c.people.length} marked
              </b>
              <button className="primary">
                {busy ? "Publishing…" : "Publish marks"}
              </button>
            </div>
            {error && (
              <p role="alert" className="warn">
                {error}
              </p>
            )}
          </div>
          {c.people
            .filter((x) =>
              (x.name + " " + x.roll)
                .toLowerCase()
                .includes(query.toLowerCase()),
            )
            .map((p) => (
              <div className="pg-mark pg-line" key={p.roll}>
                <div>
                  <b>{p.name}</b>
                  <small>{p.roll}</small>
                </div>
                <input
                  type="number"
                  aria-label={"Marks " + p.roll}
                  min="0"
                  step="0.01"
                  max={max}
                  placeholder={"/ " + max}
                  value={marks[p.roll].points}
                  onChange={(e) => update(p.roll, "points", e.target.value)}
                />
                <input
                  aria-label={"Feedback " + p.roll}
                  maxLength={300}
                  placeholder="Feedback (optional)"
                  value={marks[p.roll].feedback}
                  onChange={(e) => update(p.roll, "feedback", e.target.value)}
                />
              </div>
            ))}
        </article>
      </fieldset>
    </form>
  );
}
function csv(c, students) {
  const rows = [
    [
      "ID",
      "Student",
      "Section",
      "Subject",
      "Attendance",
      "Submitted",
      "Total assignments",
      "Assignment average",
      "Test average",
      "Score",
      "Flags",
      ...c.tests.map((t) => t.title + " / " + t.maximum),
    ],
    ...students.map((s) => [
      s.roll,
      s.name,
      c.section,
      c.subject,
      fmt(s.attendance),
      s.done,
      s.tasks.length,
      fmt(s.assignment),
      fmt(s.exam),
      fmt(s.score),
      why(s).join(", "),
      ...c.tests.map(
        (t) => s.results.find((x) => x.test_id === t.id)?.points ?? "",
      ),
    ]),
  ];
  const data = rows
    .map((row) =>
      row
        .map(
          (x) =>
            '"' +
            String(x)
              .replace(/^\s*[=+@-]/, "'$&")
              .replaceAll('"', '""') +
            '"',
        )
        .join(","),
    )
    .join("\r\n");
  const a = document.createElement("a");
  a.download = "Performance-" + c.section + ".csv";
  a.href = URL.createObjectURL(
    new Blob(["\uFEFF" + data], { type: "text/csv" }),
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function Faculty({ d, edit }) {
  const [sec, pick] = useState(""),
    [search, find] = useState(""),
    [filter, F] = useState("All students"),
    [sort, S] = useState("Roll number"),
    [detail, open] = useState("");
  const c = d.classes.find((x) => x.section === sec) || d.classes[0];
  if (!c)
    return <article>No subjects assigned to this faculty account.</article>;
  const p = c.people,
    rows = p.filter(
      (x) =>
        (x.name + " " + x.roll).toLowerCase().includes(search.toLowerCase()) &&
        {
          "All students": true,
          "Follow up": why(x).length,
          "Attendance < 75%": x.attendance != null && x.attendance < 75,
          "Score < 60%": x.score != null && x.score < 60,
          Overdue: x.overdue,
          "No scores": x.score == null,
        }[filter],
    );
  if (sort !== "Roll number")
    rows.sort((a, b) =>
      a.score == null
        ? 1
        : b.score == null
          ? -1
          : (a.score - b.score) * (sort === "Highest score" ? -1 : 1),
    );
  const distribution = [
    ["Below 60", 0, 60],
    ["60–74", 60, 75],
    ["75–89", 75, 90],
    ["90–100", 90, 101],
  ].map(([l, a, b]) => [
    l,
    p.filter((x) => x.score != null && x.score >= a && x.score < b).length,
  ]);
  return (
    <>
      <div className="pg-row">
        <select
          aria-label="Class"
          value={c.section}
          onChange={(e) => {
            pick(e.target.value);
            find("");
            F("All students");
            open("");
          }}
        >
          {d.classes.map((g) => (
            <option key={g.section} value={g.section}>
              CSE {g.section} · {g.subject}
            </option>
          ))}
        </select>
        <button className="primary" onClick={() => edit({ c, test: {} })}>
          <Plus />
          New assessment
        </button>
      </div>
      <Tiles
        list={[
          ["Students", p.length, "Section " + c.section, Users],
          [
            "Class average",
            fmt(c.average),
            p.filter((x) => x.score != null).length + " students graded",
            GraduationCap,
          ],
          [
            "Mean attendance",
            fmt(avg(p.map((x) => x.attendance))),
            "Students with records",
            CalendarCheck,
          ],
          [
            "Follow up",
            p.filter((x) => why(x).length).length,
            "Low marks, absences or overdue",
            AlertCircle, SlidersHorizontal,LayoutGrid,
          ],
        ]}
      />
      <div className="pg-split">
        <article>
          <h2>Score distribution</h2>
          <small>Students by average score · ungraded excluded</small>
          {distribution.map(([l, n]) => (
            <div className="pg-dist" key={l}>
              <span>{l}</span>
              <Bar n={(100 * n) / (p.length || 1)} />
              <b>{n}</b>
            </div>
          ))}
        </article>
        <article>
          <h2>Assessments</h2>
          <small>Select a test to review or update marks.</small>
          <div className="pg-scroll">
            {!c.tests.length && (
              <p>
                No tests yet. Assignment marks already count toward the class
                results.
              </p>
            )}
            {c.tests.map((t) => (
              <button
                className="pg-sub"
                key={t.id}
                onClick={() => edit({ c, test: t })}
              >
                <div className="pg-row">
                  <b>{t.title}</b>
                  <ChevronRight />
                </div>
                <small>
                  {date(t.held)} · {t.category} ·{" "}
                  {
                    p.filter((s) => s.results.some((x) => x.test_id === t.id))
                      .length
                  }
                  /{p.length} marked
                </small>
              </button>
            ))}
          </div>
          <a href="/faculty/assignments">Grade assignments ↗</a>
        </article>
      </div>
      <article>
        <div className="pg-row">
          <h2>Student register · {rows.length}</h2>
          <button onClick={() => csv(c, rows)}>
            <Download />
            Export CSV
          </button>
        </div>
        <div className="pg-row pg-filter">
          <input
            placeholder="Search name or student ID"
            value={search}
            onChange={(e) => find(e.target.value)}
          />
          <select
            aria-label="Filter"
            value={filter}
            onChange={(e) => F(e.target.value)}
          >
            {[
              "All students",
              "Follow up",
              "Attendance < 75%",
              "Score < 60%",
              "Overdue",
              "No scores",
            ].map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
          <select
            aria-label="Sort"
            value={sort}
            onChange={(e) => S(e.target.value)}
          >
            {["Roll number", "Highest score", "Lowest score"].map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        </div>
        <small>
          Select a student to see marks and feedback. Rows marked for follow-up
          include overdue work, attendance below 75% or scores below 60%.
        </small>
        <div className="pg-table">
          <div className="pg-student pg-label">
            <span>Student</span>
            <span>Attendance</span>
            <span>Submitted</span>
            <span>Coursework</span>
            <span>Tests</span>
            <span>Score</span>
          </div>
          {!rows.length && <p>No matching students.</p>}
          {rows.map((s) => (
            <div key={s.roll}>
              <button
                className="pg-student"
                aria-expanded={detail === s.roll}
                onClick={() => open(detail === s.roll ? "" : s.roll)}
              >
                <div>
                  <b>{s.name}</b>
                  <small>
                    {s.roll} {why(s).length > 0 && <em>Follow up</em>}
                  </small>
                </div>
                <span>{fmt(s.attendance)}</span>
                <span>
                  {s.done} / {s.tasks.length}
                </span>
                <span>{fmt(s.assignment)}</span>
                <span>{fmt(s.exam)}</span>
                <b className={tone(s.score)}>{fmt(s.score)}</b>
              </button>
              {detail === s.roll && <Details s={s} c={c} today={d.today} />}
            </div>
          ))}
        </div>
      </article>
    </>
  );
}
const codes={'Database Management':'DBMS','Operating Systems':'OS','Deep Learning':'DL','Advanced Java':'AJ','Computer Networks':'CN','Software Engineering':'SE'}
const sessionOf=day=>+day.slice(4,7).replace('-','')>=7?day.slice(0,4)+'-ODD':(Number(day.slice(0,4))-1)+'-EVEN'
const sessionLabel=t=>t.endsWith('ODD')?'Odd semester · Dec '+t.slice(0,4):'Even semester · June '+(+t.slice(0,4)+1)
const yearLabel=y=>y+'–'+(+y+1)
const sessionFor=t=>t.term||sessionOf(t.held)
const components=['CE 1','CE 2','Midterm','CE 3','CE 4','End semester']
function componentFor(t){
 if(t.component)return t.component
 const match=t.title.trim().match(/^CE\s*[-.]?\s*([1-4])?$/i)
 if(match)return 'CE '+(match[1]||1)
 return t.category==='Final'?'End semester':t.category==='Midterm'?'Midterm':null
}
function SubjectCard({c,index,d,term,kind,roll,edit,expanded,toggle}){
 const tests=c.tests.filter(t=>sessionFor(t)===term)
 const person=c.people.find(p=>p.roll===roll)
 const result=t=>person?.results.find(r=>r.test_id===t?.id)
 const assigned=new Set()
 const buttons=components.map(component=>{
 const t=tests.find(x=>componentFor(x)===component)
 if(t)assigned.add(t.id)
 return {component,t,external:component==='End semester'}
 })
 for(const t of tests)if(!assigned.has(t.id))buttons.push({component:t.title,t,external:t.category==='Final'})
 function block(external){
 const entries=buttons.filter(x=>x.external===external)
 return <section className="rc-block"><h3>{external?'External exam · End semester':'Internal exam'}</h3>
 {entries.map(({component,t},i)=>{
 const r=result(t),count=t?c.people.filter(p=>p.results.some(x=>x.test_id===t.id)).length:0
 const name=component==='Midterm'?'Midterm examination':component==='End semester'?'End semester examination':component
 const test=t||{term,component,title:component+' · '+sessionLabel(term),category:external?'Final':component==='Midterm'?'Midterm':'Internal',maximum:external?100:component==='Midterm'?40:15}
 return <div className="rc-item" key={i}><div><span>{name}</span>{t&&<small>{!t.component&&t.title!==component?t.title+' · ':''}{date(t.held)}</small>}{r?.feedback&&<p>{r.feedback}</p>}</div>
 <strong>{person?(r?r.points.toFixed(2)+' / '+t.maximum.toFixed(2):'—'):t?count+' / '+c.people.length+' marked':'—'}</strong>
 {d.faculty&&<button className="rc-action" aria-label={(t?'Edit ':'Enter ')+component} onClick={()=>edit({c,test,initial:person?.roll||''})}>{t?'Edit marks':'Enter marks'}</button>}</div>
 })}</section>
 }
 const tasks=person?.tasks.filter(x=>sessionOf(x.due)===term)||[]
 return <article className="rc-card"><button className="rc-title" aria-expanded={expanded} onClick={toggle}><span>{index+1}. {c.subject}</span><ChevronRight/></button>
 {<div hidden={!expanded} className="rc-body"><div className="rc-meta">Subject code <b>{codes[c.subject]||c.subject}</b><span>{c.teacher} · CSE {c.section}</span></div>
 {kind!=='External exam'&&block(false)}
 {kind!=='Internal exam'&&block(true)}
 {kind!=='External exam'&&tasks.length>0&&<section className="rc-block"><h3>Assignment marks</h3>{tasks.map(t=><div className="rc-item" key={t.id}><div>{t.title}{t.feedback&&<p>{t.feedback}</p>}</div><strong>{t.score==null?(t.submitted?'In review':'—'):Number(t.score).toFixed(2)+' / 100.00'}</strong></div>)}</section>}
 </div>}</article>
}
function ReportCard({d,edit}){
 const termNow=sessionOf(d.today),start=termNow.slice(0,4)
 const [term,T]=useState(termNow),[sec,S]=useState(d.classes[0]?.section),[roll,R]=useState(''),[kind,K]=useState('Both exams'),[filters,F]=useState(false),[opened,O]=useState([0])
 if(!d.classes.length)return <article>No assigned classes available.</article>
 const years=[...new Set([start,String(+start-1),'2026',...d.classes.flatMap(c=>[...c.tests.map(t=>sessionFor(t).slice(0,4)),...c.people.flatMap(p=>p.tasks.map(t=>sessionOf(t.due).slice(0,4)))])])].sort().reverse()
 const groups=d.classes.filter(x=>x.section===sec)
 const student=groups[0]?.people.find(p=>p.roll===roll)
 const year=term.slice(0,4)
 function apply(e){
 e.preventDefault();const values=Object.fromEntries(new FormData(e.currentTarget))
 T(values.year+'-'+values.session);S(values.division);K(values.kind);if(values.division!==sec)R('');O([0]);F(false)
 }
 return <div className={d.faculty?"rc":"rc rc-student-navy"}>{!d.faculty&&<style>{"@media screen {\n.dark-theme .evpg .rc.rc-student-navy{background:#020617;color:#f1f5ff;padding:0}\n.dark-theme .evpg .rc-student-navy :is(.rc-card,.rc-summary,.rc-form,.rc-person,.rc-foot,.rc-title,.rc-band){background:#0f172a;color:#f1f5ff;border-color:#25334b;box-shadow:none}\n.dark-theme .evpg .rc-student-navy .rc-band{padding:18px 20px;border:1px solid #34346a;border-radius:16px;background:linear-gradient(110deg,#191c40,#10192e)}\n.dark-theme .evpg .rc-student-navy :is(.rc-band button,.rc-search){background:#5542ed;border-color:#6856fa;color:white}\n.dark-theme .evpg .rc-student-navy :is(.rc-summary button,.rc-meta b){background:#272450;color:#d5ceff;border-color:#7060ed}\n.dark-theme .evpg .rc-student-navy :is(.rc-body,.rc-item){border-color:#25334b}\n.dark-theme .evpg .rc-student-navy :is(.rc-block,select,input){background:#060e20;color:#edf2ff;color-scheme:dark;border-color:#354360}\n.dark-theme .evpg .rc-student-navy .rc-block{border-left-color:#7768ff}\n.dark-theme .evpg .rc-student-navy :is(.rc-block h3,.rc-band small,.rc-title svg){color:#b4aaff}\n.dark-theme .evpg .rc-student-navy :is(.rc-meta,.rc-foot,small,p){color:#adbed8}\n.dark-theme .evpg .rc-student-navy .rc-item strong{color:#f8fafc}\n.dark-theme .evpg .rc-student-navy .rc-title:hover{background:#192545}\n}"}</style>}
 <div className="rc-band"><div><small>{d.faculty?'FACULTY REGISTER':'STUDENT RECORD'}</small><h2>Report Card</h2></div><button onClick={()=>F(!filters)} aria-expanded={filters}><SlidersHorizontal/>Filters</button></div>
 {filters&&<form className="rc-form" onSubmit={apply}>
 <label>Academic Year<select name="year" defaultValue={year}>{years.map(y=><option key={y} value={y}>{yearLabel(y)}</option>)}</select></label>
 <label>Exam Session<select name="session" defaultValue={term.slice(5)}><option value="ODD">Odd semester · December</option><option value="EVEN">Even semester · June</option></select></label>
 <label>Class<input readOnly value="B.Tech CSE · Sem 5"/></label>
 <label>Division<select name="division" defaultValue={sec}>{[...new Set(d.classes.map(x=>x.section))].map(s=><option key={s}>{s}</option>)}</select></label>
 <label>Exam Name<select name="kind" defaultValue={kind}><option>Both exams</option><option>Internal exam</option><option>External exam</option></select></label>
 <button className="rc-search">Search</button></form>}
 <div className="rc-summary"><div><b>{yearLabel(year)} · {sessionLabel(term)}</b><small>B.Tech CSE · Sem 5 · Division {sec} · {kind}</small></div>
 <button aria-label="Toggle all subjects" onClick={()=>O(opened.length===groups.length?[]:groups.map((_,i)=>i))}><LayoutGrid/>{opened.length===groups.length?'Collapse all':'Expand all'}</button></div>
 {d.faculty&&<div className="rc-summary rc-controls"><label>Teaching class<select value={sec} onChange={e=>{S(e.target.value);R('');O([0])}}>{d.classes.map(c=><option key={c.section} value={c.section}>CSE {c.section} · {c.subject}</option>)}</select></label>
 <label>Report for<select value={roll} onChange={e=>R(e.target.value)}><option value="">Class register</option>{groups[0]?.people.map(p=><option key={p.roll} value={p.roll}>{p.roll} · {p.name}</option>)}</select></label></div>}
 <div className="rc-person"><b>{d.faculty?student?.name||'Class register':d.name}</b> · {d.faculty?student?.roll||groups[0]?.people.length+' students':d.roll}</div>
 {groups.map((c,i)=><SubjectCard key={c.subject} {...{c,d,term,kind,edit}} roll={d.faculty?roll:d.roll} index={i} expanded={opened.includes(i)} toggle={()=>O(opened.includes(i)?opened.filter(n=>n!==i):[...opened,i])}/>)}
 <small className="rc-foot">— Unmarked · Scores show marks obtained / maximum marks.{!d.faculty&&' Checks for published changes every 5 seconds while this page is visible.'}</small>
 </div>
}

export default function Progress() {
 const [facultyAnalytics,tab]=useState(false)
 const checking=useRef(false)

  const [d, set] = useState(),
    [draft, edit] = useState(),
    [error, fail] = useState(""),
    [msg, notify] = useState(""),
    [loading, wait] = useState(false);
  const analytics = !!d?.faculty && facultyAnalytics
  const seq = useRef(0);
  async function load(message = "") {
    const id = ++seq.current;
    wait(true);
    fail("");
    notify("");
    try {
      const data = await erp("/progress");
      if (id === seq.current) {
        if (!Array.isArray(data?.classes))
          throw Error("Restart backend/erp.cjs");
        set(data);
        notify(message);
      }
    } catch (e) {
      if (id === seq.current) fail(e.message);
    } finally {
      if (id === seq.current) wait(false);
    }
  }
  useEffect(() => {
    load();
  }, []);
  useEffect(() => {
    if (draft) {
      window.scrollTo(0, 0);
      const guard = (e) => {
        e.preventDefault();
        e.returnValue = "";
      };
      window.addEventListener("beforeunload", guard);
      return () => window.removeEventListener("beforeunload", guard);
    }
    const update = () => load();
    const check=async()=>{
      if(document.hidden||!d||d.faculty||checking.current||loading)return
      checking.current=true
      const prev=seq.current
      try{
        const v=await erp('/progress',{checkReport:true})
        if(prev===seq.current && (v.stamp!==d.stamp||error))await load(v.stamp!==d.stamp?'Report updated with the latest published records.':'')
      }catch(e){if(prev===seq.current)fail(e.message)}
      finally{checking.current=false}
    }
    const timer=setInterval(check,5000)
    document.addEventListener('visibilitychange',check)

    window.addEventListener("focus", update);
    return () => {clearInterval(timer);document.removeEventListener("visibilitychange",check); window.removeEventListener("focus", update)}
  }, [draft,d,loading,error]);
  return (
    <div className="evpg">
      {!draft && (
        <div className="pg-row">
          <div className="pg-grow">
            <small className="pg-cap">
              {d?.faculty ? "Teaching workspace" : "Academic records"}
            </small>
            <h1>
              {d?.faculty ? "Student Performance" : "Performance"}
            </h1>
            {d && (
              <p>
                {d.name} · {d.roll} · {date(d.today)}
              </p>
            )}
          </div>
          <button disabled={loading} onClick={() => load()}>
            <RefreshCw />
            {loading ? "Loading…" : "Refresh"}
          </button>
          {d && !d.faculty && (
            <button onClick={() => window.print()}>
              <Printer />
              Print report
            </button>
          )}
        </div>
      )}
      {error && (
        <p role="alert" className="warn">
          {error} · Check the ERP backend on port 5055 and refresh.
        </p>
      )}
      {msg && (
        <p role="status" className="green">
          {msg}
        </p>
      )}
      {d?.faculty && !draft && <div className="pg-row rc-tabs"><button className={!analytics?'primary':''} onClick={()=>tab(false)}>Report Card</button><button className={analytics?'primary':''} onClick={()=>tab(true)}>Analytics · All records</button></div>}
      {d&&!analytics&&<div hidden={!!draft}><ReportCard d={d} edit={edit}/></div>}
      {d &&
        (draft ? (
          <Editor
            {...draft}
            today={d.today}
            close={() => {
              edit(null);
              window.scrollTo(0, 0);
            }}
            reload={load}
          />
        ) : !analytics?null:d.faculty ? (
          <Faculty d={d} edit={edit} />
        ) : (
          <Student d={d} />
        ))}
      {!draft && analytics && <small>{metrics}</small>}
    </div>
  );
}
