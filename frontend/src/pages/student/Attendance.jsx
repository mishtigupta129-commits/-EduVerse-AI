import {erp} from "../../erp"
import React, { useState, useEffect } from "react";
const card = "rounded-2xl border border-slate-800 bg-slate-900 p-5";
const control =
  "rounded-xl bg-slate-950 border border-slate-700 px-4 py-2 text-sm text-white";
function Stats({ rows }) {
  const n = rows.reduce((sum, r) => sum + r.present, 0);
  const percent = (100 * n) / rows.length;
  return (
    <div className="flex flex-wrap items-center gap-3">
      <strong className={percent < 75 ? "text-red-400" : "text-green-400"}>
        {rows.length ? percent.toFixed(2) + "%" : "—"}
      </strong>
      <span className="text-sm text-slate-300">
        {n} / {rows.length} attended · {rows.length - n} absent
      </span>
    </div>
  );
}
export default function Attendance() {
  const [data, setData] = useState(null),
    [error, setError] = useState(false);
  const [tab, setTab] = useState("Subject wise"),
    [date, setDate] = useState(""),
    [month, setMonth] = useState("");
  useEffect(() => {
    let active = true;
    async function refresh() {
      try {
        const result=await erp("/student")
        if (active) {
          setData(result);
          setError(false);
        }
      } catch {
        if (active) setError(true);
      }
    }
    refresh();
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      window.removeEventListener("focus", refresh);
    };
  }, []);
  if (!data)
    return (
      <p className="text-slate-300">
        {error
          ? "Start backend/erp.cjs and reload this page."
          : "Loading attendance…"}
      </p>
    );
  const { student, rows, slots } = data;
  const day = date || rows[0]?.day || "";
  const period = month || rows[0]?.day.slice(0, 7) || "";
  const daily = tab === "Day wise",
    monthly = tab === "Month wise";
  const selected = rows.filter((r) =>
    daily ? r.day === day : monthly ? r.day.startsWith(period) : true,
  );
  const groups = !daily&&!monthly ? data.subjects : [
    ...new Set(selected.map((r) => (monthly ? r.day : r.subject))),
  ];
  return (
    <div className="space-y-6 text-white">
      <header>
        <h1 className="text-2xl font-bold">Attendance</h1>
        <p className="text-slate-400 mt-1">
          {student.name} · Roll {String((Number(student.roll.slice(3))-1)%50+1).padStart(2,"0")} · {student.roll} · CSE {student.section}
        </p>
      </header>
      {error && (
        <p role="alert" className="text-red-400">
          Refresh failed. Showing previous records.
        </p>
      )}
      <section className={card}>
        <p className="text-slate-400 mb-3">Overall attendance · All records</p>
        <div className="text-4xl font-bold">
          <Stats rows={rows} />
        </div>
      </section>
      <div className="flex flex-wrap gap-2">
        {["Subject wise", "Month wise", "Day wise"].map((t) => (
          <button
            type="button"
            key={t}
            aria-pressed={tab === t}
            onClick={() => setTab(t)}
            className={
              tab === t ? "rounded-xl bg-blue-600 px-4 py-2 text-sm" : control
            }
          >
            {t}
          </button>
        ))}
      </div>
      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-lg font-semibold">
            {daily
              ? "Lecture details"
              : monthly
                ? "Daily breakdown"
                : "Attendance by subject"}
          </h2>
          {(daily || monthly) && (
            <input
              key={tab}
              aria-label={tab}
              className={control + " [color-scheme:dark]"}
              type={daily ? "date" : "month"}
              value={daily ? day : period}
              onChange={(e) =>
                daily ? setDate(e.target.value) : setMonth(e.target.value)
              }
            />
          )}
        </div>
        {(daily || monthly) && (
          <div className="mb-4">
            <Stats rows={selected} />
          </div>
        )}
        {!selected.length && (
          <p className="text-slate-400">
            No attendance recorded for this period.
          </p>
        )}
        {daily
          ? selected.map((r) => (
              <div
                key={r.slot}
                className="flex justify-between items-center gap-3 border-t border-slate-800 py-4"
              >
                <div>
                  <p className="text-sm text-blue-400">
                    Slot {r.slot + 1} · {slots[r.slot]}
                  </p>
                  {r.subject}
                </div>
                <strong
                  className={r.present ? "text-green-400" : "text-red-400"}
                >
                  {r.late ? "Late" : r.present ? "Present" : "Absent"}
                </strong>
              </div>
            ))
          : groups.map((g) => (
              <div
                key={g}
                className="flex flex-wrap justify-between items-center gap-3 border-t border-slate-800 py-4"
              >
                {monthly ? (
                  <button
                    type="button"
                    className="text-blue-400"
                    onClick={() => {
                      setDate(g);
                      setTab("Day wise");
                    }}
                  >
                    {g} →
                  </button>
                ) : (
                  <span>{g}</span>
                )}
                <Stats
                  rows={selected.filter(
                    (r) => (monthly ? r.day : r.subject) === g,
                  )}
                />
              </div>
            ))}
      </section>
    </div>
  );
}
