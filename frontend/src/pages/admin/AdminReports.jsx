import { useMemo, useState } from "react";
import { Search, Download, FileBarChart, Users, GraduationCap, ClipboardCheck, TrendingUp } from "lucide-react";

const reportRows = [
  { department: "Computer Science", students: 420, attendance: 87, averageScore: 78, atRisk: 24 },
  { department: "Electronics", students: 210, attendance: 84, averageScore: 74, atRisk: 18 },
  { department: "Mechanical Engineering", students: 185, attendance: 82, averageScore: 71, atRisk: 21 },
  { department: "Mathematics", students: 95, attendance: 91, averageScore: 81, atRisk: 5 },
  { department: "Management", students: 160, attendance: 89, averageScore: 76, atRisk: 9 },
];

const semesters = ["All Semesters", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];

export default function AdminReports() {
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All Departments");
  const [semesterFilter, setSemesterFilter] = useState("All Semesters");
  const [reportType, setReportType] = useState("Overview");

  const filteredRows = useMemo(() => {
    const term = search.toLowerCase();
    return reportRows.filter((row) =>
      row.department.toLowerCase().includes(term) &&
      (departmentFilter === "All Departments" || row.department === departmentFilter)
    );
  }, [search, departmentFilter]);

  const totalStudents = filteredRows.reduce((sum, row) => sum + row.students, 0);
  const averageAttendance = filteredRows.length ? Math.round(filteredRows.reduce((sum, row) => sum + row.attendance, 0) / filteredRows.length) : 0;
  const averageScore = filteredRows.length ? Math.round(filteredRows.reduce((sum, row) => sum + row.averageScore, 0) / filteredRows.length) : 0;
  const totalAtRisk = filteredRows.reduce((sum, row) => sum + row.atRisk, 0);

  const exportCSV = () => {
    const headers = ["Department", "Students", "Attendance %", "Average Score %", "At-Risk Students"];
    const rows = filteredRows.map((row) => [row.department, row.students, row.attendance, row.averageScore, row.atRisk]);
    const csv = [headers, ...rows].map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "eduverse-academic-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold theme-text">Academic Reports</h1>
          <p className="mt-1 text-sm theme-muted">Review department-level attendance, performance and academic risk.</p>
        </div>
        <button onClick={exportCSV} className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 font-medium text-white transition hover:bg-indigo-700">
          <Download size={18} /> Export Report
        </button>
      </div>

      <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        Demo report data: these figures are sample values and are not connected to the university database.
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Students in View" value={totalStudents.toLocaleString()} icon={<Users size={22} />} color="bg-indigo-100 text-indigo-700" />
        <StatCard title="Avg. Attendance" value={`${averageAttendance}%`} icon={<ClipboardCheck size={22} />} color="bg-emerald-100 text-emerald-700" />
        <StatCard title="Average Score" value={`${averageScore}%`} icon={<TrendingUp size={22} />} color="bg-sky-100 text-sky-700" />
        <StatCard title="Students At Risk" value={totalAtRisk} icon={<GraduationCap size={22} />} color="bg-rose-100 text-rose-700" />
      </div>

      <div className="rounded-2xl border theme-modal-border theme-card p-4 sm:p-5">
        <div className="flex items-center gap-2">
          <FileBarChart size={20} className="text-indigo-500" />
          <h2 className="font-semibold theme-text">Report Filters</h2>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 theme-muted" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search department..." className="w-full rounded-xl border theme-modal-border theme-search py-3 pl-10 pr-3 outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <select value={departmentFilter} onChange={(e) => setDepartmentFilter(e.target.value)} className="rounded-xl border theme-modal-border theme-select px-3 py-3 outline-none">
            <option>All Departments</option>
            {reportRows.map((row) => <option key={row.department}>{row.department}</option>)}
          </select>
          <select value={semesterFilter} onChange={(e) => setSemesterFilter(e.target.value)} className="rounded-xl border theme-modal-border theme-select px-3 py-3 outline-none">
            {semesters.map((semester) => <option key={semester}>{semester}</option>)}
          </select>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {["Overview", "Attendance", "Performance", "At-Risk Students"].map((type) => (
            <button key={type} onClick={() => setReportType(type)} className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${reportType === type ? "bg-indigo-600 text-white" : "border theme-modal-border theme-text hover:bg-black/5"}`}>
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border theme-modal-border theme-card">
        <div className="border-b theme-modal-border p-4">
          <h2 className="font-semibold theme-text">{reportType} Report by Department</h2>
          <p className="mt-1 text-sm theme-muted">{filteredRows.length} departments included · {semesterFilter}</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="theme-item">
              <tr>
                <th className="px-5 py-4 font-semibold">Department</th>
                <th className="px-5 py-4 font-semibold">Students</th>
                {(reportType === "Overview" || reportType === "Attendance") && <th className="px-5 py-4 font-semibold">Attendance</th>}
                {(reportType === "Overview" || reportType === "Performance") && <th className="px-5 py-4 font-semibold">Avg. Score</th>}
                {(reportType === "Overview" || reportType === "At-Risk Students") && <th className="px-5 py-4 font-semibold">At-Risk</th>}
              </tr>
            </thead>
            <tbody className="divide-y theme-modal-border">
              {filteredRows.map((row) => (
                <tr key={row.department} className="hover:bg-black/[0.025]">
                  <td className="px-5 py-4 font-medium theme-text">{row.department}</td>
                  <td className="px-5 py-4 theme-text">{row.students}</td>
                  {(reportType === "Overview" || reportType === "Attendance") && <td className="px-5 py-4"><div className="flex items-center gap-3"><div className="h-2 w-28 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${row.attendance}%` }} /></div><span className="theme-text">{row.attendance}%</span></div></td>}
                  {(reportType === "Overview" || reportType === "Performance") && <td className="px-5 py-4 theme-text">{row.averageScore}%</td>}
                  {(reportType === "Overview" || reportType === "At-Risk Students") && <td className="px-5 py-4"><span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700">{row.atRisk}</span></td>}
                </tr>
              ))}
              {filteredRows.length === 0 && <tr><td colSpan="5" className="px-5 py-12 text-center theme-muted">No departments match your search.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color }) {
  return <div className="rounded-2xl border theme-modal-border theme-card p-5"><div className="flex items-center justify-between"><div><p className="text-sm theme-muted">{title}</p><p className="mt-2 text-3xl font-bold theme-text">{value}</p></div><div className={`rounded-xl p-3 ${color}`}>{icon}</div></div></div>;
}
