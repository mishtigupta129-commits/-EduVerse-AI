import { useEffect, useState, useRef } from "react";
import { erp } from "./erp";
import {
  Bookmark,
  FileText,
  PlayCircle,
  BookOpen,
  Download,
  ExternalLink,
  Plus,
} from "lucide-react";
const card =
    "theme-card theme-modal-border border rounded-2xl p-5 space-y-4 min-w-0",
  line = "flex flex-wrap gap-3 items-center",
  field =
    "theme-select border theme-modal-border rounded-xl p-3 text-sm max-w-full",
  btn =
    "inline-flex gap-2 items-center bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-xl px-4 py-2",
  link = "text-blue-400 text-sm font-semibold inline-flex gap-2 items-center";
const yr = (n) => n + "–" + (+n + 1);
const unit = (n) => (n ? "Unit " + n : "General");
function Filter({ label, options, state }) {
  return (
    <select
      className={field}
      aria-label={label}
      value={state[0]}
      onChange={(e) => state[1](e.target.value)}
    >
      <option value="">{label}</option>
      {[...new Set(options)].map((v) => (
        <option key={v}>{v}</option>
      ))}
    </select>
  );
}
async function encode(file) {
  if (!file.size) return null;
  if (file.size > 6291456)
    throw Error("File exceeds 6 MB. Use a shareable link for larger files.");
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve({ name: file.name, data: r.result.split(",")[1] });
    r.onerror = () => reject(Error("Unable to read file"));
    r.readAsDataURL(file);
  });
}
export default function Library({ admin = false, compact = false }) {
  const [data, set] = useState(),
    [draft, edit] = useState(),
    [key, access] = useState(""),
    [error, fail] = useState(""),
    [busy, wait] = useState(false),
    [preview, view] = useState(),
    [search, Q] = useState(""),
    [saved, save] = useState(false),
    [recommended, rec] = useState(false);
  const subject = useState(""),
    type = useState(""),
    period = useState(""),
    chapter = useState(""),
    section = useState(""),
    lock = useRef(false);
  function call(action, body = {}, token = key) {
    return erp(admin ? "/library-admin" : "/library", {
      action,
      ...body,
      ...(admin ? { access: token } : {}),
    });
  }
  async function load(token = key) {
    set(await call("list", {}, token));
  }
  async function run(job) {
    if (lock.current) return;
    lock.current = true;
    wait(true);
    fail("");
    try {
      await job();
    } catch (e) {
      fail(e.message);
      if (!compact) window.scrollTo(0, 0);
    } finally {
      wait(false);
      lock.current = false;
    }
  }
  useEffect(() => {
    if (!admin) run(() => load());
  }, [admin]);
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview.url);
    },
    [preview],
  );
  if (!data)
    return compact ? null : (
      <div className={card}>
        {error && (
          <p role="alert" className="text-red-400">
            {error}
          </p>
        )}
        {admin ? (
          <form
            className={line}
            onSubmit={(e) => {
              e.preventDefault();
              const k = e.target.elements.secret.value;
              run(async () => {
                await load(k);
                access(k);
              });
            }}
          >
            <h2 className="text-xl font-bold">Learning resources</h2>
            <input
              type="password"
              required
              name="secret"
              className={field}
              placeholder="Resource admin key"
            />
            <button className={btn}>Unlock</button>
          </form>
        ) : busy ? (
          "Loading resources…"
        ) : (
          <button onClick={() => run(() => load())}>Retry</button>
        )}
      </div>
    );
  const { rows, weak, role, courses, types } = data;
  const student = role === "Student",
    faculty = role === "Faculty";
  const low = (x) => weak.find((w) => w.subject === x.subject);
  const items = rows.filter(
    (x) =>
      [
        [subject, x.subject],
        [period, yr(x.year_start)],
        [chapter, unit(x.unit_no)],
        [type, x.kind],
        [section, x.section],
      ].every(([s, v]) => !s[0] || s[0] === v) &&
      (!saved || x.saved) &&
      (!(recommended || compact) || low(x)) &&
      [x.title, x.teacher, x.subject, x.description]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  function reset() {
    Q("");
    save(false);
    rec(false);
    for (const s of [subject, period, chapter, type, section]) s[1]("");
  }
  async function open(x, download) {
    const f = await call("open", { id: x.id });
    const video = /\.mp4$/i.test(f.name);
    const blob = new Blob(
      [Uint8Array.from(atob(f.data), (c) => c.charCodeAt(0))],
      {
        type: video
          ? "video/mp4"
          : /\.pdf$/i.test(f.name)
            ? "application/pdf"
            : "application/octet-stream",
      },
    );
    const url = URL.createObjectURL(blob);
    if (download) {
      const el = document.createElement("a");
      el.href = url;
      el.download = f.name;
      el.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } else view({ url, video, name: f.name });
  }
  function publish(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    run(async () => {
      await call("publish", {
        ...f,
        id: draft.id,
        file: await encode(f.file),
        year: +f.year,
        unit: +f.unit,
      });
      edit(null);
      reset();
      await load();
    });
  }
  const now = new Date().toLocaleDateString("sv-SE", {
    timeZone: "Asia/Kolkata",
  });
  if (compact && !items.length) return null;
  return (
    <fieldset disabled={busy} className="space-y-5 min-w-0 theme-text">
      <div className={line}>
        <div className="grow">
          <h1 className="text-2xl font-bold">
            {compact ? "Recommended resources" : "Learning Resources"}
          </h1>
          <p className="theme-muted text-sm">
            {compact
              ? "Based on graded subject averages below 60%."
              : student
                ? "Study material from your teachers and academic office."
                : faculty
                  ? "Publish to your assigned classes."
                  : "Manage all materials and publish university-wide resources."}
          </p>
        </div>
        {!compact && (
          <button className={link} onClick={() => run(() => load())}>
            Refresh
          </button>
        )}
        {admin && (
          <button
            onClick={() => {
              access("");
              set(null);
              edit(null);
              view(null);
            }}
          >
            Lock
          </button>
        )}
        {!student && !draft && (admin || Object.keys(courses).length > 0) && (
          <button className={btn} onClick={() => edit({})}>
            <Plus size={16} />
            Add resource
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="text-red-400">
          {error}
        </p>
      )}
      {draft && (
        <form className={card} onSubmit={publish}>
          <h2 className="text-lg font-semibold">
            {draft.id ? "Edit resource" : "Publish material"}
          </h2>
          <div className={line}>
            {faculty ? (
              <select
                className={field}
                name="section"
                aria-label="Class"
                defaultValue={draft.section}
              >
                {Object.entries(courses)
                  .filter(([s]) => !draft.id || draft.section === s)
                  .map(([s, c]) => (
                    <option value={s} key={s}>
                      CSE {s} · {c}
                    </option>
                  ))}
              </select>
            ) : (
              <b>All students</b>
            )}
            <label>
              Academic year starts{" "}
              <input
                className={field}
                type="number"
                name="year"
                min="2000"
                max="2100"
                defaultValue={
                  draft.year_start ?? +now.slice(0, 4) - (+now.slice(5, 7) < 7)
                }
                required
              />
            </label>
            <select
              className={field}
              name="unit"
              aria-label="Unit"
              defaultValue={draft.unit_no}
            >
              {Array.from({ length: 21 }, (_, i) => (
                <option value={i} key={i}>
                  {unit(i)}
                </option>
              ))}
            </select>
            <select
              className={field}
              name="kind"
              aria-label="Type"
              defaultValue={draft.kind}
            >
              {types.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <input
            name="title"
            className={field + " w-full"}
            placeholder="Resource title"
            maxLength={140}
            defaultValue={draft.title}
            required
          />
          <textarea
            name="description"
            className={field + " w-full"}
            placeholder="What will students learn?"
            maxLength={2000}
            defaultValue={draft.description}
          />
          <p className="theme-muted text-sm">
            PDF, PPT, PPTX or MP4 up to 6 MB, or one HTTPS link.{" "}
            {draft.id && "Leave both blank to keep the current material."}
          </p>
          <div className={line}>
            <input
              className={field}
              name="file"
              type="file"
              accept=".pdf,.ppt,.pptx,.mp4"
            />
            <input
              className={field + " grow"}
              name="url"
              type="url"
              maxLength={1600}
              placeholder="https://…"
            />
          </div>
          <div className={line}>
            <button className={btn}>
              {draft.id ? "Save changes" : "Publish"}
            </button>
            <button type="button" onClick={() => edit(null)}>
              Cancel
            </button>
          </div>
        </form>
      )}
      {!compact && (
        <div className={card}>
          <div className={line}>
            <input
              className={field + " grow"}
              value={search}
              onChange={(e) => Q(e.target.value)}
              placeholder="Search topics or teachers"
            />
            {!student && (
              <Filter
                label="All sections"
                options={rows.map((x) => x.section)}
                state={section}
              />
            )}
            <Filter
              label="All subjects"
              options={rows.map((x) => x.subject)}
              state={subject}
            />
            <Filter
              label="All units"
              options={rows.map((x) => unit(x.unit_no))}
              state={chapter}
            />
            <Filter
              label="All types"
              options={rows.map((x) => x.kind)}
              state={type}
            />
            <Filter
              label="All years"
              options={rows.map((x) => yr(x.year_start))}
              state={period}
            />
          </div>
          <div className={line}>
            <b className="grow">{items.length} resources</b>
            {student && (
              <>
                <button
                  className={saved ? btn : link}
                  onClick={() => save(!saved)}
                >
                  Saved
                </button>
                <button
                  className={recommended ? btn : link}
                  onClick={() => rec(!recommended)}
                >
                  Recommended
                </button>
              </>
            )}
            <button onClick={reset}>Clear filters</button>
          </div>
          {recommended && (
            <p>
              Recommendations use subject averages below 60% from graded
              assignments.
            </p>
          )}
        </div>
      )}
      {!items.length && (
        <p className={card}>
          {faculty && !Object.keys(courses).length
            ? "No classes assigned."
            : "No matching resources."}
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {(compact ? items.slice(0, 3) : items).map((x) => (
          <article key={x.id} className={card + " flex flex-col break-words"}>
            <div className={line}>
              <span className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
                {x.kind === "Video" ? (
                  <PlayCircle />
                ) : x.url ? (
                  <BookOpen />
                ) : (
                  <FileText />
                )}
              </span>
              <span className="text-blue-400 text-sm font-semibold grow">
                {x.kind} · {unit(x.unit_no)}
              </span>
              {student && (
                <button
                  title={x.saved ? "Remove bookmark" : "Save resource"}
                  onClick={() =>
                    run(async () => {
                      await call("bookmark", { id: x.id, saved: !x.saved });
                      await load();
                    })
                  }
                >
                  <Bookmark
                    size={19}
                    fill={x.saved ? "currentColor" : "none"}
                  />
                </button>
              )}
            </div>
            <div>
              <p className="text-sm theme-muted">
                {x.subject} ·{" "}
                {x.section === "*" ? "All sections" : "CSE " + x.section}
              </p>
              <h2 className="text-lg font-bold my-1">{x.title}</h2>
              <p className="text-sm whitespace-pre-wrap">{x.description}</p>
            </div>
            <div className="grow text-sm theme-muted">
              {x.teacher} · {String(x.created_at).slice(0, 10)}
              <br />
              {yr(x.year_start)}{" "}
              {x.bytes ? " · " + Math.ceil(x.bytes / 1024) + " KB" : ""}
              {!student && " · " + x.readers + " students opened"}
              {low(x) && (
                <p className="text-amber-500">
                  Recommended · Average {low(x).average_score}%
                </p>
              )}
            </div>
            <div className={line}>
              {x.url ? (
                <a
                  className={link}
                  href={x.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    call("open", { id: x.id }).catch((e) => fail(e.message))
                  }
                >
                  <ExternalLink size={16} />
                  {x.kind === "Video" ? "Watch lecture" : "Open link"}
                </a>
              ) : (
                <>
                  {/\.(pdf|mp4)$/i.test(x.filename) && (
                    <button
                      className={link}
                      onClick={() => run(() => open(x, false))}
                    >
                      View
                    </button>
                  )}
                  <button
                    className={link}
                    onClick={() => run(() => open(x, true))}
                  >
                    <Download size={15} />
                    Download
                  </button>
                </>
              )}
              {!student && (
                <>
                  {(faculty || !x.owner) && (
                    <button
                      onClick={() => {
                        edit(x);
                        window.scrollTo(0, 0);
                      }}
                    >
                      Edit
                    </button>
                  )}
                  <button
                    className="text-red-400"
                    onClick={() =>
                      confirm("Remove " + x.title + " for all its readers?") &&
                      run(async () => {
                        await call("remove", { id: x.id });
                        edit(null);
                        await load();
                      })
                    }
                  >
                    Remove
                  </button>
                </>
              )}
            </div>
          </article>
        ))}
      </div>
      {preview && (
        <div
          role="dialog"
          className="fixed inset-0 z-[100] bg-slate-950/95 p-5"
        >
          <button className={btn} onClick={() => view(null)}>
            Close preview
          </button>
          {preview.video ? (
            <video className="w-full h-[82vh]" controls src={preview.url} />
          ) : (
            <iframe
              title={preview.name}
              className="w-full h-[82vh] mt-3"
              src={preview.url}
            />
          )}
        </div>
      )}
    </fieldset>
  );
}
