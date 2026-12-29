import { useMemo, useState, useEffect } from "react";
import {
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Download,
  Save,
  Search,
  Users,
  UserCheck,
  UserX,
  RotateCcw,
} from "lucide-react";

const STATUS_VALUES = ["Present", "Absent", "Late", "Not Marked"];
const getLocalToday = () =>
  new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Kolkata" });
const statusOf = (r) => (r.late ? "Late" : r.present ? "Present" : "Absent");
import { erp as api } from "../../erp";
export default function FacultyAttendance() {
  const [setup, setSetup] = useState(null),
    [error, setError] = useState(""),
    [attempt, retry] = useState(0);
  useEffect(() => {
    let active = true;
    api("/setup")
      .then((data) => {
        if (active) setSetup(data);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  if (setup && !setup.roster.length)
    return <p className="theme-text">No teaching sections assigned yet.</p>;
  if (setup) return <Register setup={setup} />;
  return (
    <section className="theme-card rounded-xl p-6 theme-text">
      <h1 className="text-xl font-bold">Attendance Management</h1>
      <p role="status" className="my-4">
        {error || "Loading register…"}
      </p>
      {error && (
        <button
          onClick={() => {
            setError("");
            retry((n) => n + 1);
          }}
          className="rounded-xl bg-indigo-600 px-4 py-2 text-white"
        >
          Retry
        </button>
      )}
    </section>
  );
}
function Register({ setup }) {
  const courses = setup.subjects.map((value) => ({
    value,
    label: value,
    group: "B.Tech CSE",
  }));

  const [selectedDate, setSelectedDate] = useState(getLocalToday);
  const [records, setRecords] = useState([]),
    [search, setSearch] = useState(""),
    [notice, setNotice] = useState("");
  const [section, setSection] = useState("All"),
    [slot, setSlot] = useState("0"),
    [previous, setPrevious] = useState([]);
  const [busy, setBusy] = useState(false),
    [dirty, setDirty] = useState(false),
    [report, setReport] = useState(null);
  const all = section === "All";
  const selectedCourse = setup.courses[section] || "";
  const locked = all || previous.some((x) => x.blocked);
  const saved =
    !dirty && previous.length > 0 && previous.length === records.length;
  const path = "/class?day=" + selectedDate + "&slot=" + slot + "&section=";
  useEffect(() => {
    let active = true;
    setBusy(true);
    setRecords([]);
    setPrevious([]);
    setNotice("");
    setSearch("");
    setReport(null);
    Promise.all(
      (section === "All"
        ? [...new Set(setup.roster.map((x) => x.section))]
        : [section]
      ).map((s) => api(path + s)),
    )
      .then((groups) => {
        if (!active) return;
        const rows = groups.flat();
        setPrevious(rows);
        if (section !== "All" && rows.some((x) => x.blocked))
          setNotice(
            "Another subject occupies this slot. Choose a different lecture slot.",
          );
        setRecords(
          setup.roster
            .filter((x) => section === "All" || section === x.section)
            .map((x) => {
              const r = rows.find((y) => y.roll === x.roll);
              return {
                ...x,
                id: x.roll,
                status: r ? statusOf(r) : "Not Marked",
                subject: r?.subject,
              };
            }),
        );
      })
      .catch((e) => {
        if (active) setNotice(e.message);
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
    };
  }, [path, section, setup]);
  function change(set, value) {
    if (!value || (dirty && !confirm("Discard unsaved changes?"))) return;
    setDirty(false);
    set(value);
  }
  function changeDate(value) {
    if (value <= getLocalToday()) change(setSelectedDate, value);
  }
  async function showReport(roll) {
    setBusy(true);
    try {
      setReport(await api("/student?roll=" + roll));
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function saveAttendance() {
    if (all || !records.length) return;
    if (counts.unmarked) return setNotice("Mark every student before saving.");
    if (
      !confirm(
        "Save " +
          selectedCourse +
          " for CSE " +
          section +
          " · " +
          selectedDate +
          " · " +
          setup.slots[slot] +
          "? " +
          (previous.length ? "This replaces the saved lecture." : ""),
      )
    )
      return;
    setBusy(true);
    try {
      const marks = Object.fromEntries(
        records.map((x) => [x.roll, Number(x.status !== "Absent")]),
      );
      const late = records
        .filter((x) => x.status === "Late")
        .map((x) => x.roll);
      await api(path + section, {
        marks,
        late,
        subject: selectedCourse,
        previous,
      });
      setPrevious(await api(path + section));
      setDirty(false);
      setReport(null);
      setNotice("Saved to MySQL · " + records.length + " students");
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function upload(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    try {
      const lines = (await file.text()).trim().split(/\r?\n/);
      if (lines.shift().trim().toLowerCase() !== "roll,status")
        throw Error("Use the header roll,status");
      const result = new Map();
      for (const line of lines) {
        const [roll, raw, ...rest] = line
          .toUpperCase()
          .split(",")
          .map((x) => x.trim());
        const status = STATUS_VALUES.slice(0, 3).find(
          (s) => s.toUpperCase() === raw,
        );
        if (
          rest.length ||
          !status ||
          result.has(roll) ||
          !records.some((r) => r.roll === roll)
        )
          throw Error("Invalid or duplicate row for " + roll);
        result.set(roll, status);
      }
      if (result.size !== records.length)
        throw Error("Include all students in this section.");
      setRecords(records.map((r) => ({ ...r, status: result.get(r.roll) })));
      setDirty(true);
      setNotice("CSV loaded. Review and save.");
    } catch (err) {
      setNotice(err.message);
    } finally {
      setBusy(false);
    }
  }
  const counts = useMemo(
    () => ({
      total: records.length,
      present: records.filter((student) => student.status === "Present").length,
      absent: records.filter((student) => student.status === "Absent").length,
      late: records.filter((student) => student.status === "Late").length,
      unmarked: records.filter((student) => student.status === "Not Marked")
        .length,
    }),
    [records],
  );

  const filteredRecords = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return records;
    return records.filter((student) =>
      [
        student.name,
        student.id,
        student.roll,
        student.section,
        student.status,
      ].some((value) => String(value).toLowerCase().includes(term)),
    );
  }, [records, search]);

  const markStudent = (studentId, status) => {
    setRecords((current) =>
      current.map((student) =>
        student.id === studentId ? { ...student, status } : student,
      ),
    );
    setDirty(true);
    setNotice("");
  };

  const markAll = (status) => {
    setRecords((current) => current.map((student) => ({ ...student, status })));
    setDirty(true);
    setNotice("");
  };

  const resetAttendance = () => {
    setRecords((current) =>
      current.map((student) => ({ ...student, status: "Not Marked" })),
    );
    setDirty(true);
    setNotice("Marks cleared locally. Mark everyone before saving.");
  };

  const exportCSV = () => {
    const csv = all
      ? [
          "roll,section,date,slot,subject,status",
          ...records.map((x) =>
            [
              x.roll,
              x.section,
              selectedDate,
              Number(slot) + 1,
              x.subject || "",
              x.status,
            ].join(","),
          ),
        ].join("\r\n")
      : ["roll,status", ...records.map((x) => x.roll + "," + x.status)].join(
          "\r\n",
        );
    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `attendance-${selectedDate}-${section}-slot${Number(slot) + 1}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const courseMeta = courses.find((course) => course.value === selectedCourse);
  const attendancePercent = counts.total
    ? Math.round(((counts.present + counts.late) / counts.total) * 100)
    : 0;

  return (
    <fieldset disabled={busy} className="space-y-6 min-w-0 theme-text">
      <section className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <p className="text-sm font-medium text-indigo-500">
            TEACHING WORKSPACE
          </p>
          <h1 className="mt-1 text-2xl font-bold theme-text sm:text-3xl">
            Attendance Management
          </h1>
          <p className="mt-2 text-sm theme-muted">
            Select your class, mark each student's status and save the
            attendance register.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-xl border theme-modal-border theme-card px-3 py-2 text-sm theme-muted">
            <CalendarDays size={16} /> Daily register
          </span>
          <span
            className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium ${saved ? "bg-emerald-500/10 text-emerald-500" : "bg-amber-500/10 text-amber-500"}`}
          >
            {saved ? <CheckCircle2 size={16} /> : <CircleAlert size={16} />}
            {saved
              ? "Saved"
              : dirty
                ? "Unsaved changes"
                : all
                  ? "Directory"
                  : "New register"}
          </span>
        </div>
      </section>
      <section className="theme-card theme-modal-border border rounded-2xl p-5 flex flex-wrap items-center gap-4">
        <label>
          Section{" "}
          <select
            aria-label="Section"
            className="theme-select rounded-xl p-3"
            value={section}
            onChange={(e) => change(setSection, e.target.value)}
          >
            <option value="All">My sections ({setup.roster.length})</option>
            {[...new Set(setup.roster.map((x) => x.section))].map((s) => (
              <option key={s} value={s}>
                CSE {s} · {setup.courses[s]} (
                {setup.roster.filter((x) => x.section === s).length})
              </option>
            ))}
          </select>
        </label>
        <label>
          Lecture{" "}
          <select
            aria-label="Slot"
            className="theme-select rounded-xl p-3"
            value={slot}
            onChange={(e) => change(setSlot, e.target.value)}
          >
            {setup.slots.map((s, i) => (
              <option key={s} value={i}>
                {i + 1} · {s}
              </option>
            ))}
          </select>
        </label>
        {all ? (
          <p className="theme-muted">
            Select a section to mark attendance. Click a name for saved history.
          </p>
        ) : (
          <label className="text-indigo-400 cursor-pointer">
            Import CSV (roll,status)
            <input
              hidden
              disabled={locked}
              type="file"
              accept=".csv"
              onChange={upload}
            />
          </label>
        )}
        {busy && "Loading…"}
      </section>
      {report && (
        <section className="theme-card rounded-2xl p-5">
          <button
            className="float-right text-indigo-400"
            onClick={() => setReport(null)}
          >
            Close
          </button>
          <strong>
            {report.student.name} · Roll {String((Number(report.student.roll.slice(3))-1)%50+1).padStart(2,"0")} · {report.student.roll} · Saved attendance
          </strong>
          {[setup.courses[report.student.section]].map((s) => {
            const rows = report.rows.filter(
              (r) => s === "Overall" || r.subject === s,
            );
            const n = rows.filter((r) => r.present).length;
            return (
              <p key={s}>
                {s} · {n}/{rows.length}{" "}
                {rows.length ? ((100 * n) / rows.length).toFixed(2) + "%" : "—"}
              </p>
            );
          })}
          <details>
            <summary>Lecture history</summary>
            <div className="max-h-60 overflow-auto">
              {report.rows.map((r) => (
                <p key={r.day + r.slot}>
                  {r.day} · {setup.slots[r.slot]} · {r.subject} · {statusOf(r)}
                </p>
              ))}
            </div>
          </details>
        </section>
      )}

      <section className="theme-card grid grid-cols-1 gap-4 rounded-2xl border theme-modal-border p-5 md:grid-cols-2 xl:grid-cols-[minmax(0,1.6fr)_minmax(220px,0.8fr)_auto] xl:items-end">
        <div>
          <label
            htmlFor="attendance-course"
            className="mb-2 block text-sm font-medium theme-text"
          >
            Course / Class
          </label>
          <select
            disabled
            id="attendance-course"
            value={all ? "" : selectedCourse}

            className="w-full rounded-xl border theme-modal-border theme-select px-3 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {all && <option value="">My subjects</option>}
            {courses.map((course) => (
              <option key={course.value} value={course.value}>
                {course.label} — {course.group}
              </option>
            ))}
          </select>
          <p className="mt-2 text-xs theme-muted">{courseMeta?.group || ""}</p>
        </div>
        <div>
          <label
            htmlFor="attendance-date"
            className="mb-2 block text-sm font-medium theme-text"
          >
            Attendance date
          </label>
          <input
            id="attendance-date"
            type="date"
            value={selectedDate}
            max={getLocalToday()}
            onChange={(e) => changeDate(e.target.value)}
            className="w-full rounded-xl border theme-modal-border theme-search px-3 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="flex flex-wrap gap-2 xl:justify-end">
          <button
            type="button"
            onClick={exportCSV}
            className="inline-flex items-center justify-center gap-2 rounded-xl border theme-modal-border px-4 py-3 text-sm font-medium theme-text transition hover:bg-black/5"
          >
            <Download size={16} /> Export CSV
          </button>
          <button
            type="button"
            disabled={locked || !records.length}
            onClick={saveAttendance}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            <Save size={16} /> Save Attendance
          </button>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-5">
        <StatCard
          title="Total Students"
          value={counts.total}
          icon={<Users size={20} />}
          accent="bg-indigo-500/10 text-indigo-500"
        />
        <StatCard
          title="Present"
          value={counts.present}
          icon={<UserCheck size={20} />}
          accent="bg-emerald-500/10 text-emerald-500"
        />
        <StatCard
          title="Absent"
          value={counts.absent}
          icon={<UserX size={20} />}
          accent="bg-rose-500/10 text-rose-500"
        />
        <StatCard
          title="Late"
          value={counts.late}
          icon={<Clock3 size={20} />}
          accent="bg-amber-500/10 text-amber-500"
        />
        <StatCard
          title="Not Marked"
          value={counts.unmarked}
          icon={<CircleAlert size={20} />}
          accent="bg-slate-500/10 text-slate-500"
        />
      </section>

      <section className="theme-card overflow-hidden rounded-2xl border theme-modal-border">
        <div className="flex flex-col gap-4 border-b theme-modal-border p-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-semibold theme-text">
              Student Attendance Register
            </h2>
            <p className="mt-1 text-sm theme-muted">
              {records.length} students · {selectedDate} · {attendancePercent}%
              present or late
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 theme-muted"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, roll no. or ID"
                aria-label="Search students"
                className="w-full rounded-xl border theme-modal-border theme-search py-2.5 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 sm:w-64"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={locked}
                onClick={() => markAll("Present")}
                className="rounded-xl border border-emerald-500/30 px-3 py-2.5 text-xs font-semibold text-emerald-500 transition hover:bg-emerald-500/10"
              >
                Mark All Present
              </button>
              <button
                type="button"
                disabled={locked}
                onClick={() => markAll("Absent")}
                className="rounded-xl border border-rose-500/30 px-3 py-2.5 text-xs font-semibold text-rose-500 transition hover:bg-rose-500/10"
              >
                Mark All Absent
              </button>
              <button
                type="button"
                disabled={locked}
                onClick={resetAttendance}
                title="Clear all marks"
                className="inline-flex items-center justify-center rounded-xl border theme-modal-border p-2.5 theme-muted transition hover:bg-black/5"
                aria-label="Reset attendance"
              >
                <RotateCcw size={16} />
              </button>
            </div>
          </div>
        </div>

        {notice && (
          <div
            role="status"
            className={`border-b theme-modal-border px-4 py-3 text-sm ${notice.startsWith("Could not") ? "text-rose-500" : "text-indigo-500"}`}
          >
            {notice}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="theme-item">
              <tr>
                <th className="px-5 py-4 font-semibold">Student</th>
                <th className="px-5 py-4 font-semibold">Class Roll · ID</th>
                <th className="px-5 py-4 font-semibold">Section</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 text-right font-semibold">
                  Mark Attendance
                </th>
              </tr>
            </thead>
            <tbody className="divide-y theme-modal-border">
              {filteredRecords.map((student) => (
                <tr
                  key={student.id}
                  className="transition hover:bg-black/[0.025]"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-500/10 text-sm font-bold text-indigo-500">
                        {student.name
                          .split(" ")
                          .map((part) => part[0])
                          .join("")
                          .slice(0, 2)}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold theme-text">
                          <button
                            className="hover:underline"
                            onClick={() => showReport(student.roll)}
                          >
                            {student.name}
                          </button>
                        </p>
                        <p className="mt-1 text-xs theme-muted">
                          {all ? student.subject : "View report"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 theme-muted">Roll {String((Number(student.roll.slice(3))-1)%50+1).padStart(2,"0")} · {student.roll}</td>
                  <td className="px-5 py-4 theme-muted">{student.section}</td>
                  <td className="px-5 py-4">
                    <StatusBadge status={student.status} />
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      {STATUS_VALUES.slice(0, 3).map((status) => (
                        <button
                          key={status}
                          type="button"
                          disabled={locked}
                          onClick={() => markStudent(student.id, status)}
                          aria-pressed={student.status === status}
                          className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition ${student.status === status ? (status === "Present" ? "border-emerald-500 bg-emerald-500 text-white" : status === "Absent" ? "border-rose-500 bg-rose-500 text-white" : "border-amber-500 bg-amber-500 text-white") : "border theme-modal-border theme-text hover:bg-black/5"}`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredRecords.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-12 text-center theme-muted"
                  >
                    No students match this search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t theme-modal-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs theme-muted">
            Changes are not saved until you click Save Attendance.
          </p>
          <button
            type="button"
            disabled={locked || !records.length}
            onClick={saveAttendance}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            <Save size={16} /> Save Attendance
          </button>
        </div>
      </section>

      <div className="flex items-start gap-3 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 text-sm">
        <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-blue-500" />
        <p className="theme-muted">
          <span className="font-semibold theme-text">MySQL</span> · Late counts
          as attended. Bulk actions include the entire selected section.
        </p>
      </div>
    </fieldset>
  );
}

function StatCard({ title, value, icon, accent }) {
  return (
    <div className="theme-card rounded-2xl border theme-modal-border p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm theme-muted">{title}</p>
          <p className="mt-2 text-2xl font-bold theme-text">{value}</p>
        </div>
        <div className={`rounded-xl p-2.5 ${accent}`}>{icon}</div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Present: "bg-emerald-500/10 text-emerald-500",
    Absent: "bg-rose-500/10 text-rose-500",
    Late: "bg-amber-500/10 text-amber-500",
    "Not Marked": "bg-slate-500/10 text-slate-500",
  };
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${styles[status] || styles["Not Marked"]}`}
    >
      {status}
    </span>
  );
}
