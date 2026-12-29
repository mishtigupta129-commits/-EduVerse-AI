import { useEffect, useState, useRef } from "react";
import { erp } from "./erp";
const path = "/coursework",
  box = "theme-card theme-modal-border border rounded-2xl p-5 space-y-4",
  row = "flex flex-wrap items-center gap-3",
  field =
    "theme-select theme-modal-border border rounded-xl p-3 text-sm max-w-full",
  btn =
    "rounded-xl bg-indigo-600 text-white font-semibold px-4 py-2 disabled:opacity-50",
  link = "text-blue-400 font-semibold text-sm";
const year = (d) => {
  const y = Number(d.slice(0, 4)) - (Number(d.slice(5, 7)) < 7 ? 1 : 0);
  return y + "–" + (y + 1);
};
const unique = (a) => [...new Set(a)];
async function upload(f) {
  if (!f?.size) return null;
  if (f.size > 3145728) throw Error("Choose a file up to 3 MB.");
  const data = await new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result.split(",")[1]);
    r.onerror = () => reject(Error("Cannot read file"));
    r.readAsDataURL(f);
  });
  return { name: f.name, data };
}
function FileField({ name, label }) {
  return (
    <label>
      {label} · PDF, JPG or PNG up to 3 MB
      <input
        className={field + " block w-full mt-2"}
        name={name}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg"
      />
    </label>
  );
}
export default function AssignmentRegister() {
  const [data, set] = useState(null),
    [draft, edit] = useState(null),
    [active, view] = useState(0),
    [people, roster] = useState([]),
    [notice, msg] = useState(""),
    [busy, wait] = useState(false),
    [yr, Y] = useState(""),
    [sub, S] = useState(""),
    [search, Q] = useState(""),
    [status, F] = useState(""),
    [sec, C] = useState("");
  const lock = useRef(false);
  async function load(id = 0) {
    const next = await erp(path);
    const list =
      id && next.faculty ? await erp(path + "/register?id=" + id) : [];
    set(next);
    roster(list);
    view(id);
  }
  useEffect(() => {
    load().catch((e) => msg(e.message));
  }, []);
  async function run(job) {
    if (lock.current) return;
    lock.current = true;
    wait(true);
    msg("");
    try {
      await job();
    } catch (e) {
      msg(e.message);
      alert(e.message);
    } finally {
      lock.current = false;
      wait(false);
    }
  }
  if (!data)
    return (
      <div className={box}>
        {notice || "Loading assignments…"}{" "}
        {notice && <button onClick={() => location.reload()}>Retry</button>}
      </div>
    );
  const { rows, courses, faculty, today } = data;
  const items = rows.filter(
    (a) =>
      (!yr || year(a.due) === yr) &&
      (!sub || sub === a.subject) &&
      (!sec || sec === a.section),
  );
  const a = rows.find((x) => x.id === active);
  const count = people.filter((x) => x.submitted).length;
  function download(x, k, name) {
    return (
      name && (
        <button
          type="button"
          className={link + " break-all"}
          onClick={() =>
            run(async () => {
              const f = await erp(
                path + "/file?id=" + x.id + "&key=" + encodeURIComponent(k),
              );
              const el = document.createElement("a");
              el.href = URL.createObjectURL(
                new Blob([
                  Uint8Array.from(atob(f.data), (c) => c.charCodeAt(0)),
                ]),
              );
              el.download = f.name;
              el.click();
              setTimeout(() => URL.revokeObjectURL(el.href), 10000);
            })
          }
        >
          ↓ {name}
        </button>
      )
    );
  }
  function work(x) {
    return x.submitted ? (
      <div className="space-y-2">
        <p className="text-emerald-500">
          Submitted ·{" "}
          {new Date(x.submitted).toLocaleString("en-IN", {
            timeZone: "Asia/Kolkata",
          })}{" "}
          IST
        </p>
        <p className="whitespace-pre-wrap break-words">{x.answer}</p>
        <div className={row}>
          {download(a, x.roll || data.roll, x.filename)}
          {x.url && /^https?:\/\//i.test(x.url) && (
            <a href={x.url} className={link} target="_blank" rel="noreferrer">
              Open answer link ↗
            </a>
          )}
        </div>
        {x.score != null && (
          <p>
            Marks {x.score}/100 · {x.feedback}
          </p>
        )}
      </div>
    ) : (
      <p className="text-amber-500">Not submitted</p>
    );
  }
  function submit(e, action) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    run(async () => {
      for (const k of ["brief", "reference", "file"])
        if (k in f) f[k] = await upload(f[k]);
      await action(f);
    });
  }
  return (
    <fieldset disabled={busy} className="space-y-5 min-w-0 theme-text">
      <div className={row}>
        <div className="grow">
          <h1 className="font-bold text-2xl">Assignments</h1>
          <p className="theme-muted text-sm">
            {faculty
              ? "Manage coursework and review submissions"
              : "Your section’s coursework and feedback"}{" "}
            · Deadlines at 11:59 PM IST
          </p>
        </div>
        <button className={link} onClick={() => run(() => load(active))}>
          Refresh
        </button>
        {faculty && !draft && !active && Object.keys(courses).length > 0 && (
          <button
            className={btn}
            onClick={() => edit({ section: Object.keys(courses)[0] })}
          >
            + New assignment
          </button>
        )}
        {(draft || active > 0) && (
          <button
            className={link}
            onClick={() => {
              edit(null);
              view(0);
              msg("");
            }}
          >
            ← All assignments
          </button>
        )}
      </div>
      {notice && (
        <p role="status" className="text-blue-400">
          {notice}
        </p>
      )}
      {draft ? (
        <form
          className={box}
          onSubmit={(e) =>
            submit(e, async (f) => {
              await erp(path, { ...f, section: draft.section, id: draft.id });
              await load();
              edit(null);
              Y("");
              S("");
              C("");
              msg("Assignment saved.");
            })
          }
        >
          <h2 className="text-lg font-bold">
            {draft.id ? "Edit assignment" : "Create assignment"}
          </h2>
          <div className={row}>
            <select
              aria-label="Section and subject"
              className={field}
              disabled={!!draft.id}
              value={draft.section}
              onChange={(e) => edit({ ...draft, section: e.target.value })}
            >
              {Object.entries(courses).map(([s, c]) => (
                <option value={s} key={s}>
                  CSE {s} · {c}
                </option>
              ))}
            </select>
            <label>
              Due date{" "}
              <input
                className={field}
                type="date"
                name="due"
                min={today}
                required
                defaultValue={draft.due}
              />
            </label>
          </div>
          <input
            className={field + " w-full"}
            name="title"
            placeholder="Assignment name"
            defaultValue={draft.title}
            required
            maxLength={150}
          />
          <textarea
            className={field + " w-full"}
            name="details"
            placeholder="Instructions"
            defaultValue={draft.details}
            maxLength={3000}
          />
          <div className="grid gap-4 md:grid-cols-2">
            <FileField name="brief" label="Assignment" />
            <FileField name="reference" label="Reference (optional)" />
          </div>
          {draft.id && <p>Leave uploads blank to keep previous files.</p>}
          <button className={btn}>
            {draft.id ? "Save changes" : "Publish assignment"}
          </button>
        </form>
      ) : a ? (
        <div className="space-y-5">
          <div className={box}>
            <p className="text-blue-400">
              {a.subject} · CSE {a.section}
            </p>
            <h2 className="text-xl font-bold">{a.title}</h2>
            <p>
              Assigned by {a.teacher} · Due {a.due}
            </p>
            <p className="whitespace-pre-wrap">{a.details}</p>
            <div className={row}>
              {a.brief && (
                <span>Assignment {download(a, "brief", a.brief)}</span>
              )}
              {a.referenceFile && (
                <span>
                  Reference {download(a, "reference", a.referenceFile)}
                </span>
              )}
              {faculty && (
                <button className={link} onClick={() => edit(a)}>
                  Edit assignment
                </button>
              )}
            </div>
          </div>
          {faculty ? (
            <>
              <div className={row}>
                <b>
                  {count} submitted · {people.length - count} pending
                </b>
                <input
                  className={field}
                  placeholder="Search name or roll"
                  value={search}
                  onChange={(e) => Q(e.target.value)}
                />
                <select
                  className={field}
                  aria-label="Submission status"
                  value={status}
                  onChange={(e) => F(e.target.value)}
                >
                  <option value="">All students</option>
                  <option>Submitted</option>
                  <option>Pending</option>
                </select>
              </div>
              {people
                .filter(
                  (x) =>
                    (!status ||
                      Boolean(x.submitted) === (status === "Submitted")) &&
                    (x.name + " " + x.roll)
                      .toLowerCase()
                      .includes(search.toLowerCase()),
                )
                .map((x) => (
                  <article key={x.roll} className={box}>
                    <b>
                      {x.name} · {x.roll}
                    </b>
                    {work(x)}
                    {x.submitted && (
                      <form
                        className={row}
                        key={x.submitted}
                        onSubmit={(e) =>
                          submit(e, async (f) => {
                            await erp(path + "/grade", {
                              id: a.id,
                              roll: x.roll,
                              submitted: x.submitted,
                              score: Number(f.score),
                              feedback: f.feedback,
                            });
                            await load(a.id);
                            msg("Marks saved for " + x.name);
                          })
                        }
                      >
                        <input
                          className={field + " w-28"}
                          name="score"
                          type="number"
                          placeholder="/100"
                          min="0"
                          max="100"
                          defaultValue={x.score ?? ""}
                          required
                        />
                        <input
                          name="feedback"
                          className={field + " grow"}
                          placeholder="Feedback"
                          maxLength={500}
                          defaultValue={x.feedback || ""}
                        />
                        <button className={btn}>Save marks</button>
                      </form>
                    )}
                  </article>
                ))}
            </>
          ) : (
            <section className={box}>
              <h2 className="font-bold">Your submission</h2>
              {work(a)}
              {a.due >= today && a.score == null ? (
                <form
                  className="space-y-4"
                  key={a.submitted}
                  onSubmit={(e) =>
                    submit(e, async (f) => {
                      await erp(path + "/submit", { ...f, id: a.id });
                      await load(a.id);
                      msg("Submitted successfully.");
                    })
                  }
                >
                  <textarea
                    className={field + " w-full"}
                    name="answer"
                    placeholder="Write an answer or attach your work"
                    maxLength={6000}
                    defaultValue={a.answer || ""}
                  />
                  <input
                    className={field + " w-full"}
                    type="url"
                    name="url"
                    placeholder="https://… (optional)"
                    defaultValue={a.url || ""}
                  />
                  <FileField
                    name="file"
                    label={
                      a.filename
                        ? "Replace attached file (optional)"
                        : "Your file"
                    }
                  />
                  <button className={btn}>
                    {a.submitted ? "Update submission" : "Submit assignment"}
                  </button>
                </form>
              ) : (
                <p>Submission closed</p>
              )}
            </section>
          )}
        </div>
      ) : (
        <>
          <div className={row}>
            <select
              className={field}
              aria-label="Academic year"
              value={yr}
              onChange={(e) => Y(e.target.value)}
            >
              <option value="">All academic years</option>
              {unique([year(today), ...rows.map((x) => year(x.due))]).map(
                (y) => (
                  <option key={y}>{y}</option>
                ),
              )}
            </select>
            <select
              className={field}
              aria-label="Subject"
              value={sub}
              onChange={(e) => S(e.target.value)}
            >
              <option value="">All subjects</option>
              {unique(rows.map((x) => x.subject)).map((y) => (
                <option key={y}>{y}</option>
              ))}
            </select>
            {faculty && (
              <select
                className={field}
                aria-label="Section"
                value={sec}
                onChange={(e) => C(e.target.value)}
              >
                <option value="">All sections</option>
                {Object.keys(courses).map((y) => (
                  <option key={y} value={y}>
                    CSE {y}
                  </option>
                ))}
              </select>
            )}
          </div>
          {!items.length && (
            <p className={box}>
              {faculty && !Object.keys(courses).length
                ? "No assigned classes."
                : "No assignments for this selection."}
            </p>
          )}
          <div className="grid gap-5 lg:grid-cols-2">
            {items.map((x) => (
              <article className={box + " break-words"} key={x.id}>
                <p className="text-blue-400">
                  {x.subject} · CSE {x.section}
                </p>
                <h2 className="font-bold text-xl">{x.title}</h2>
                <p>
                  Assigned by {x.teacher} · Due {x.due}
                </p>
                <p className="font-semibold">
                  {faculty
                    ? x.done + " / " + x.total + " submitted"
                    : x.score != null
                      ? "Graded · " + x.score + "/100"
                      : x.submitted
                        ? "✓ Submitted"
                        : x.due < today
                          ? "Overdue"
                          : "Pending"}
                </p>
                <button
                  className={btn}
                  onClick={() =>
                    run(async () => {
                      Q("");
                      F("");
                      await load(x.id);
                    })
                  }
                >
                  {faculty ? "View submissions" : "Detail view"}
                </button>
              </article>
            ))}
          </div>
        </>
      )}
    </fieldset>
  );
}
