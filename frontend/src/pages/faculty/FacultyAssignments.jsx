import { useMemo, useState } from "react";
import {
  Plus, Search, ClipboardList, Clock3, CheckCircle2, FileCheck2,
  Pencil, Trash2, Eye, X, Download, BookOpen, Users, CalendarDays,
  Send, LockKeyhole, RotateCcw
} from "lucide-react";

// Demo roster for UI preview. Replace with the course roster from the backend later.
const demoStudentNames = [
  "Aarav Sharma", "Aditi Verma", "Kabir Singh", "Meera Gupta", "Arjun Rao",
  "Ishita Kapoor", "Vivaan Mehta", "Ananya Joshi", "Reyansh Malhotra", "Saanvi Khanna",
  "Advik Bansal", "Myra Chawla", "Krish Arora", "Kiara Sethi", "Dhruv Nair",
  "Pari Sinha", "Rudra Das", "Navya Jain", "Atharv Mishra", "Sara Khan",
  "Yuvaan Patel", "Diya Iyer", "Aditya Rao", "Riya Malhotra", "Shaurya Gupta",
  "Tanya Kapoor", "Manav Bhatia", "Simran Kaur", "Harsh Vardhan", "Nisha Reddy",
  "Kunal Shah", "Pooja Yadav", "Rohan Das", "Kavya Menon", "Aryan Saxena",
];

const initialAssignments = [
  {
    id: "ASN-1001", title: "Binary Search Tree Implementation", course: "Data Structures & Algorithms",
    semester: "3rd", dueDate: "2026-10-18", maxMarks: 20, status: "Published",
    instructions: "Implement insertion, search and deletion operations. Attach source code and a short explanation.",
    submissions: 24, totalStudents: 32, pendingReviews: 8,
  },
  {
    id: "ASN-1002", title: "SQL Joins and Query Practice", course: "Database Management Systems",
    semester: "4th", dueDate: "2026-10-20", maxMarks: 25, status: "Published",
    instructions: "Solve the supplied SQL problems and submit one .sql file with query outputs.",
    submissions: 28, totalStudents: 35, pendingReviews: 12,
  },
  {
    id: "ASN-1003", title: "Python Data Analysis", course: "Python Programming",
    semester: "2nd", dueDate: "2026-10-25", maxMarks: 30, status: "Draft",
    instructions: "Use pandas to clean the dataset and provide three meaningful observations.",
    submissions: 0, totalStudents: 30, pendingReviews: 0,
  },
  {
    id: "ASN-1004", title: "Normalisation Case Study", course: "Database Management Systems",
    semester: "4th", dueDate: "2026-10-08", maxMarks: 15, status: "Closed",
    instructions: "Convert the provided relation into 1NF, 2NF and 3NF with reasoning.",
    submissions: 31, totalStudents: 35, pendingReviews: 5,
  },
];

const assignmentCourses = [
  "Data Structures & Algorithms",
  "Database Management Systems",
  "Python Programming",
  "Operating Systems",
  "Artificial Intelligence",
];
const semesters = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];
const emptyForm = {
  title: "", course: assignmentCourses[0], semester: "3rd", dueDate: "2026-10-20",
  maxMarks: "20", status: "Published", instructions: "",
};

function loadAssignments() {
  try {
    const saved = localStorage.getItem("eduverse-faculty-assignments");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (error) {
    console.warn("Could not load saved faculty assignments:", error);
  }
  return initialAssignments;
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export default function FacultyAssignments() {
  const [assignments, setAssignments] = useState(loadAssignments);
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("All Courses");
  const [statusFilter, setStatusFilter] = useState("All Statuses");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [notice, setNotice] = useState("");

  const persist = (next) => {
    setAssignments(next);
    try { localStorage.setItem("eduverse-faculty-assignments", JSON.stringify(next)); }
    catch (error) { console.warn("Could not persist faculty assignments:", error); }
  };

  const filteredAssignments = useMemo(() => {
    const query = search.trim().toLowerCase();
    return assignments.filter((item) => {
      const matchesSearch = !query || [item.id, item.title, item.course, item.semester, item.status]
        .some((value) => String(value ?? "").toLowerCase().includes(query));
      const matchesCourse = courseFilter === "All Courses" || item.course === courseFilter;
      const matchesStatus = statusFilter === "All Statuses" || item.status === statusFilter;
      return matchesSearch && matchesCourse && matchesStatus;
    });
  }, [assignments, search, courseFilter, statusFilter]);

  const publishedCount = assignments.filter((item) => item.status === "Published").length;
  const pendingReviews = assignments.reduce((total, item) => total + Number(item.pendingReviews || 0), 0);
  const submissionsCount = assignments.reduce((total, item) => total + Number(item.submissions || 0), 0);

  const openCreate = () => { setEditingId(null); setForm({ ...emptyForm }); setShowForm(true); };
  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({ title: item.title, course: item.course, semester: item.semester, dueDate: item.dueDate,
      maxMarks: String(item.maxMarks), status: item.status, instructions: item.instructions || "" });
    setShowForm(true);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const cleanTitle = form.title.trim();
    if (!cleanTitle) return;
    const marks = Number(form.maxMarks);
    if (!Number.isFinite(marks) || marks < 1) {
      setNotice("Maximum marks must be at least 1.");
      return;
    }
    if (editingId) {
      const next = assignments.map((item) => item.id === editingId
        ? { ...item, ...form, title: cleanTitle, maxMarks: marks }
        : item);
      persist(next);
      setNotice("Assignment details updated.");
    } else {
      const newItem = {
        id: `ASN-${String(Date.now()).slice(-6)}`, ...form, title: cleanTitle, maxMarks: marks,
        submissions: 0, totalStudents: 32, pendingReviews: 0,
      };
      persist([newItem, ...assignments]);
      setNotice(form.status === "Published" ? "Assignment published." : "Assignment saved as draft.");
    }
    setShowForm(false);
    setEditingId(null);
  };

  const changeStatus = (item) => {
    const nextStatus = item.status === "Published" ? "Closed" : "Published";
    persist(assignments.map((current) => current.id === item.id ? { ...current, status: nextStatus } : current));
    setNotice(nextStatus === "Published" ? "Assignment published." : "Assignment closed.");
  };

  const deleteAssignment = (item) => {
    if (!window.confirm(`Delete assignment “${item.title}”?`)) return;
    persist(assignments.filter((current) => current.id !== item.id));
    setNotice("Assignment deleted.");
  };

  const exportCSV = () => {
    const headers = ["Assignment ID", "Title", "Course", "Semester", "Due Date", "Maximum Marks", "Status", "Submissions", "Total Students", "Pending Reviews"];
    const rows = filteredAssignments.map((item) => [item.id, item.title, item.course, item.semester, item.dueDate, item.maxMarks, item.status, item.submissions, item.totalStudents, item.pendingReviews]);
    const csv = [headers, ...rows].map((row) => row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" }));
    const link = document.createElement("a"); link.href = url; link.download = "faculty-assignments.csv"; link.click(); URL.revokeObjectURL(url);
  };

  const getDemoSubmissions = (item) => {
    const rosterSize = Math.min(demoStudentNames.length, Math.max(0, Number(item.totalStudents || 0)));
    const submittedCount = Math.min(rosterSize, Math.max(0, Number(item.submissions || 0)));
    return demoStudentNames.slice(0, rosterSize).map((name, index) => {
      const submitted = index < submittedCount;
      const rollNo = `MRU2024STU${String(index + 1).padStart(3, "0")}`;
      const email = `${name.toLowerCase().replace(/[^a-z ]/g, "").trim().replace(/\s+/g, ".")}@student.mru.edu.in`;
      const submittedDate = new Date(`${item.dueDate || "2026-10-20"}T00:00:00`);
      submittedDate.setDate(submittedDate.getDate() - 1 - (index % 4));
      return {
        name,
        rollNo,
        email,
        status: submitted ? "Submitted" : "Pending",
        submittedOn: submitted ? formatDate(submittedDate.toISOString().slice(0, 10)) : "—",
        fileName: submitted ? `submission_${String(index + 1).padStart(3, "0")}.pdf` : "Not submitted",
        evaluation: submitted ? "Pending evaluation" : "—",
      };
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-500">Faculty Workspace</p>
          <h1 className="mt-1 text-2xl font-bold theme-text sm:text-3xl">Assignments</h1>
          <p className="mt-1 text-sm theme-muted">Create coursework, track submissions and manage evaluation deadlines.</p>
        </div>
        <button onClick={openCreate} className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700">
          <Plus size={18} /> Create Assignment
        </button>
      </div>

      {notice && <div role="status" className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss message"><X size={16} /></button></div>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Assignments" value={assignments.length} icon={<ClipboardList size={21} />} tone="indigo" />
        <StatCard title="Published" value={publishedCount} icon={<Send size={21} />} tone="emerald" />
        <StatCard title="Submissions Received" value={submissionsCount} icon={<FileCheck2 size={21} />} tone="blue" />
        <StatCard title="Pending Reviews" value={pendingReviews} icon={<Clock3 size={21} />} tone="amber" />
      </div>

      <div className="overflow-hidden rounded-2xl border theme-modal-border theme-card">
        <div className="flex flex-col gap-4 border-b theme-modal-border p-4 lg:flex-row lg:items-center lg:justify-between">
          <div><h2 className="font-semibold theme-text">Assignment List</h2><p className="mt-1 text-sm theme-muted">Showing {filteredAssignments.length} of {assignments.length} assignments</p><p className="mt-1 text-xs theme-muted">Use “View Students” on an assignment to see student names, roll numbers, emails and submission status.</p></div>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <div className="relative min-w-0 sm:w-64"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 theme-muted" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search assignments..." className="w-full rounded-xl border theme-modal-border theme-search py-2.5 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500" /></div>
            <select aria-label="Filter by course" value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)} className="rounded-xl border theme-modal-border theme-select px-3 py-2.5 text-sm outline-none"><option>All Courses</option>{assignmentCourses.map((course) => <option key={course}>{course}</option>)}</select>
            <select aria-label="Filter by status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-xl border theme-modal-border theme-select px-3 py-2.5 text-sm outline-none"><option>All Statuses</option><option>Published</option><option>Draft</option><option>Closed</option></select>
            <button onClick={exportCSV} className="inline-flex items-center justify-center gap-2 rounded-xl border theme-modal-border px-3 py-2.5 text-sm font-medium theme-text hover:bg-black/5"><Download size={16} /> Export CSV</button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="theme-item"><tr>
              <th className="px-5 py-4 font-semibold">Assignment</th><th className="px-5 py-4 font-semibold">Course / Semester</th><th className="px-5 py-4 font-semibold">Due Date</th><th className="px-5 py-4 font-semibold">Submissions</th><th className="px-5 py-4 font-semibold">Review Queue</th><th className="px-5 py-4 font-semibold">Status</th><th className="px-5 py-4 text-right font-semibold">Actions</th>
            </tr></thead>
            <tbody className="divide-y theme-modal-border">
              {filteredAssignments.map((item) => {
                const percentage = item.totalStudents ? Math.min(100, Math.round((item.submissions / item.totalStudents) * 100)) : 0;
                const statusClass = item.status === "Published" ? "bg-emerald-500/10 text-emerald-600" : item.status === "Draft" ? "bg-amber-500/10 text-amber-600" : "bg-slate-500/10 theme-muted";
                return <tr key={item.id} className="transition hover:bg-black/[0.025]">
                  <td className="px-5 py-4"><div className="flex items-start gap-3"><div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500"><ClipboardList size={19} /></div><div className="max-w-[300px]"><p className="font-semibold theme-text">{item.title}</p><p className="mt-1 text-xs theme-muted">{item.id} · {item.maxMarks} marks</p></div></div></td>
                  <td className="px-5 py-4"><p className="font-medium theme-text">{item.course}</p><p className="mt-1 text-xs theme-muted">Semester {item.semester}</p></td>
                  <td className="px-5 py-4"><div className="flex items-center gap-2 theme-text"><CalendarDays size={15} className="theme-muted" />{formatDate(item.dueDate)}</div></td>
                  <td className="px-5 py-4"><p className="font-semibold theme-text">{item.submissions} <span className="font-normal theme-muted">/ {item.totalStudents}</span></p><div className="mt-2 h-1.5 w-28 overflow-hidden rounded-full bg-slate-500/15"><div className="h-full rounded-full bg-indigo-500" style={{ width: `${percentage}%` }} /></div><p className="mt-1 text-xs theme-muted">{percentage}% received</p></td>
                  <td className="px-5 py-4"><span className={`inline-flex items-center gap-1.5 ${item.pendingReviews ? "text-amber-600" : "text-emerald-600"}`}><Clock3 size={15} />{item.pendingReviews} pending</span></td>
                  <td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass}`}>{item.status}</span></td>
                  <td className="px-5 py-4"><div className="flex items-center justify-end gap-1.5">
                    <button title="View student submissions" onClick={() => setSelectedAssignment(item)} className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/25 px-2.5 py-2 text-xs font-semibold text-sky-600 hover:bg-sky-500/10"><Eye size={16} /><span>View Students</span></button>
                    <button title="Edit assignment" onClick={() => openEdit(item)} className="rounded-lg p-2 text-indigo-500 hover:bg-indigo-500/10"><Pencil size={16} /></button>
                    <button title={item.status === "Published" ? "Close assignment" : "Publish assignment"} onClick={() => changeStatus(item)} className="rounded-lg p-2 text-amber-600 hover:bg-amber-500/10">{item.status === "Published" ? <LockKeyhole size={16} /> : <RotateCcw size={16} />}</button>
                    <button title="Delete assignment" onClick={() => deleteAssignment(item)} className="rounded-lg p-2 text-rose-600 hover:bg-rose-500/10"><Trash2 size={16} /></button>
                  </div></td>
                </tr>;
              })}
              {filteredAssignments.length === 0 && <tr><td colSpan={7} className="px-5 py-12 text-center theme-muted"><BookOpen className="mx-auto mb-3 opacity-50" size={26} />No assignments found. Adjust your filters or create an assignment.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && <Modal onClose={() => setShowForm(false)} title={editingId ? "Edit Assignment" : "Create Assignment"} subtitle="Add instructions, due date and evaluation settings.">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Assignment Title"><input required maxLength={120} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Unit 3 programming task" className="field-input" /></Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Course"><select value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} className="field-input">{assignmentCourses.map((course) => <option key={course}>{course}</option>)}</select></Field>
            <Field label="Semester"><select value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} className="field-input">{semesters.map((semester) => <option key={semester}>{semester}</option>)}</select></Field>
            <Field label="Due Date"><input type="date" required value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="field-input" /></Field>
            <Field label="Maximum Marks"><input type="number" min="1" max="1000" required value={form.maxMarks} onChange={(e) => setForm({ ...form, maxMarks: e.target.value })} className="field-input" /></Field>
          </div>
          <Field label="Instructions"><textarea rows={3} value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} placeholder="Write submission guidelines and requirements..." className="field-input resize-y" /></Field>
          <Field label="Initial Status"><select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="field-input"><option>Published</option><option>Draft</option></select></Field>
          <div className="flex gap-3 pt-2"><button type="button" onClick={() => setShowForm(false)} className="flex-1 rounded-xl border theme-modal-border px-4 py-3 text-sm font-semibold theme-text">Cancel</button><button type="submit" className="flex-1 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700">{editingId ? "Save Changes" : form.status === "Published" ? "Publish Assignment" : "Save Draft"}</button></div>
        </form>
      </Modal>}

      {selectedAssignment && <Modal onClose={() => setSelectedAssignment(null)} title="Student Submissions" subtitle={`${selectedAssignment.title} · ${selectedAssignment.course} · Semester ${selectedAssignment.semester}`} wide>
        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3"><MiniMetric label="Submissions received" value={`${selectedAssignment.submissions} / ${selectedAssignment.totalStudents}`} /><MiniMetric label="Pending reviews" value={selectedAssignment.pendingReviews} /><MiniMetric label="Maximum marks" value={selectedAssignment.maxMarks} /></div>
        <div className="mb-4 flex items-start gap-2 rounded-xl bg-amber-500/10 p-3 text-xs leading-5 text-amber-600"><Users size={16} className="mt-0.5 shrink-0" /><span>Demo preview: the student names, college emails, submission dates and files below are sample records. Actual class-wise student records and uploaded files will appear after backend/database integration.</span></div>
        <div className="mb-3 flex items-center justify-between gap-3"><p className="text-sm font-semibold theme-text">Student list ({getDemoSubmissions(selectedAssignment).length})</p><p className="text-xs theme-muted">Scroll horizontally to see all details</p></div>
        <div className="overflow-x-auto rounded-xl border theme-modal-border"><table className="w-full min-w-[1050px] text-left text-sm"><thead className="theme-item"><tr><th className="px-4 py-3 font-semibold">Student Name</th><th className="px-4 py-3 font-semibold">Roll Number</th><th className="px-4 py-3 font-semibold">College Email</th><th className="px-4 py-3 font-semibold">Submission Status</th><th className="px-4 py-3 font-semibold">Submitted On</th><th className="px-4 py-3 font-semibold">File</th><th className="px-4 py-3 font-semibold">Evaluation</th></tr></thead><tbody className="divide-y theme-modal-border">{getDemoSubmissions(selectedAssignment).map((student) => <tr key={student.rollNo}><td className="px-4 py-3 font-medium theme-text">{student.name}</td><td className="px-4 py-3 theme-muted">{student.rollNo}</td><td className="px-4 py-3 theme-muted">{student.email}</td><td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${student.status === "Submitted" ? "bg-emerald-500/10 text-emerald-600" : "bg-amber-500/10 text-amber-600"}`}>{student.status}</span></td><td className="px-4 py-3 theme-muted">{student.submittedOn}</td><td className="px-4 py-3 theme-muted">{student.fileName}</td><td className="px-4 py-3"><span className={`text-xs font-medium ${student.status === "Submitted" ? "text-amber-600" : "theme-muted"}`}>{student.evaluation}</span></td></tr>)}</tbody></table></div>
        <div className="mt-5 flex justify-end"><button onClick={() => setSelectedAssignment(null)} className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white">Done</button></div>
      </Modal>}

      <style>{`.field-input { width:100%; border:1px solid var(--border, rgba(148,163,184,.35)); border-radius:.75rem; background:transparent; color:inherit; padding:.7rem .85rem; outline:none; } .field-input:focus { box-shadow:0 0 0 2px rgba(99,102,241,.4); } .field-input option { color:#0f172a; }`}</style>
    </div>
  );
}

function StatCard({ title, value, icon, tone }) {
  const tones = { indigo: "bg-indigo-500/10 text-indigo-500", emerald: "bg-emerald-500/10 text-emerald-600", blue: "bg-sky-500/10 text-sky-600", amber: "bg-amber-500/10 text-amber-600" };
  return <div className="rounded-2xl border theme-modal-border theme-card p-5"><div className="flex items-center justify-between gap-3"><div><p className="text-sm theme-muted">{title}</p><p className="mt-2 text-3xl font-bold theme-text">{value}</p></div><div className={`rounded-xl p-3 ${tones[tone]}`}>{icon}</div></div></div>;
}

function Field({ label, children }) { return <label className="block"><span className="mb-2 block text-sm font-medium theme-text">{label}</span>{children}</label>; }
function MiniMetric({ label, value }) { return <div className="rounded-xl border theme-modal-border theme-item p-3"><p className="text-xs theme-muted">{label}</p><p className="mt-1 text-lg font-bold theme-text">{value}</p></div>; }
function Modal({ title, subtitle, onClose, children, wide = false }) {
  return <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/60 p-3 sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><div className={`my-auto w-full ${wide ? "max-w-3xl" : "max-w-2xl"} rounded-2xl border theme-modal-border theme-card p-5 shadow-2xl sm:p-6`}><div className="mb-5 flex items-start justify-between gap-3"><div><h2 className="text-xl font-bold theme-text">{title}</h2><p className="mt-1 text-sm theme-muted">{subtitle}</p></div><button type="button" onClick={onClose} className="rounded-lg p-2 theme-muted hover:bg-black/5" aria-label="Close dialog"><X size={20} /></button></div>{children}</div></div>;
}
