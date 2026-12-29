import {AccountName} from "../../EduAccount";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ClipboardCheck,
  FileText,
  MapPin,
  Users,
} from "lucide-react";

const stats = [
  { title: "My Courses", value: "4", note: "Assigned this semester", icon: BookOpen, iconClass: "bg-blue-500/10 text-blue-500" },
  { title: "Total Students", value: "186", note: "Across all my classes", icon: Users, iconClass: "bg-violet-500/10 text-violet-500" },
  { title: "Classes Today", value: "3", note: "1 class remaining", icon: CalendarCheck, iconClass: "bg-emerald-500/10 text-emerald-500" },
  { title: "Pending Evaluation", value: "12", note: "Assignments to review", icon: ClipboardCheck, iconClass: "bg-orange-500/10 text-orange-500" },
];

const timetable = [
  { time: "09:00 – 10:00 AM", course: "Data Structures & Algorithms", group: "B.Tech CSE · Semester 3", room: "Block B · Room 204", status: "Completed", tone: "text-emerald-500 bg-emerald-500/10" },
  { time: "11:00 – 12:00 PM", course: "Database Management Systems", group: "B.Tech CSE · Semester 5", room: "Block A · Room 108", status: "Next class", tone: "text-blue-500 bg-blue-500/10" },
  { time: "02:00 – 03:00 PM", course: "Introduction to Python", group: "BCA · Semester 1", room: "Computer Lab 2", status: "Upcoming", tone: "text-orange-500 bg-orange-500/10" },
];

const tasks = [
  { title: "DSA Assignment 3", group: "B.Tech CSE · Sem 3", count: "6 submissions", due: "Today" },
  { title: "DBMS Lab Evaluation", group: "B.Tech CSE · Sem 5", count: "4 submissions", due: "Tomorrow" },
  { title: "Python Practice Set", group: "BCA · Sem 1", count: "2 submissions", due: "14 Oct" },
];

const classHealth = [
  { course: "Data Structures & Algorithms", group: "Semester 3 · 62 students", attendance: 88, score: 79 },
  { course: "Database Management Systems", group: "Semester 5 · 54 students", attendance: 81, score: 84 },
  { course: "Introduction to Python", group: "Semester 1 · 70 students", attendance: 92, score: 76 },
];

export default function FacultyDashboard() {
  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm font-medium text-indigo-500">FACULTY OVERVIEW</p>
          <h1 className="mt-1 text-2xl font-bold theme-text sm:text-3xl">Welcome back, <AccountName /></h1>
          <p className="mt-2 text-sm theme-muted">Here’s your teaching overview for today.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-xl border theme-modal-border theme-card px-3 py-2 text-sm theme-muted">Academic Year 2026–27</span>
          <span className="rounded-xl bg-indigo-600 px-3 py-2 text-sm font-medium text-white">Odd Semester</span>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.title} className="theme-card rounded-2xl border theme-modal-border p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm theme-muted">{stat.title}</p>
                  <p className="mt-2 text-3xl font-bold theme-text">{stat.value}</p>
                </div>
                <div className={`rounded-xl p-3 ${stat.iconClass}`}><Icon size={22} /></div>
              </div>
              <p className="mt-3 text-xs theme-muted">{stat.note}</p>
            </div>
          );
        })}
      </section>

      <section className="grid grid-cols-1 gap-6 2xl:grid-cols-[1.2fr_0.8fr]">
        <div className="theme-card rounded-2xl border theme-modal-border p-5">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold theme-text">Today's Schedule</h2>
              <p className="mt-1 text-sm theme-muted">Your classes and teaching sessions</p>
            </div>
            <div className="flex items-center gap-2 text-sm theme-muted"><CalendarDays size={17} /> Monday, 12 October</div>
          </div>
          <div className="space-y-3">
            {timetable.map((item) => (
              <div key={item.course} className="theme-item flex flex-col gap-3 rounded-xl border theme-modal-border p-4 sm:flex-row sm:items-center">
                <div className="min-w-36">
                  <p className="text-sm font-semibold theme-text">{item.time}</p>
                  <span className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${item.tone}`}>{item.status}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold theme-text">{item.course}</p>
                  <p className="mt-1 text-sm theme-muted">{item.group}</p>
                  <p className="mt-2 flex items-center gap-1.5 text-xs theme-muted"><MapPin size={13} />{item.room}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="theme-card rounded-2xl border theme-modal-border p-5">
          <div className="mb-5">
            <h2 className="text-lg font-semibold theme-text">Quick Actions</h2>
            <p className="mt-1 text-sm theme-muted">Jump to common teaching tasks</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-1">
            <QuickAction to="/faculty/attendance" icon={<CalendarCheck size={20} />} title="Mark Attendance" text="Record attendance for a class" color="text-blue-500 bg-blue-500/10" />
            <QuickAction to="/faculty/assignments" icon={<FileText size={20} />} title="Assignments" text="Create or review submissions" color="text-violet-500 bg-violet-500/10" />
            <QuickAction to="/faculty/performance" icon={<Users size={20} />} title="Student Performance" text="Review class progress" color="text-emerald-500 bg-emerald-500/10" />
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 2xl:grid-cols-2">
        <div className="theme-card rounded-2xl border theme-modal-border p-5">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold theme-text">Evaluation Queue</h2>
              <p className="mt-1 text-sm theme-muted">Submissions waiting for your review</p>
            </div>
            <Link to="/faculty/assignments" className="inline-flex items-center gap-1 text-sm font-medium text-indigo-500 hover:text-indigo-400">View all <ArrowRight size={15} /></Link>
          </div>
          <div className="divide-y theme-modal-border">
            {tasks.map((task) => (
              <div key={task.title} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 rounded-lg bg-indigo-500/10 p-2 text-indigo-500"><FileText size={18} /></div>
                  <div>
                    <p className="font-medium theme-text">{task.title}</p>
                    <p className="mt-1 text-xs theme-muted">{task.group} · {task.count}</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-xs theme-muted"><Clock3 size={13} />Due {task.due}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="theme-card rounded-2xl border theme-modal-border p-5">
          <div className="mb-5">
            <h2 className="text-lg font-semibold theme-text">Class Overview</h2>
            <p className="mt-1 text-sm theme-muted">Attendance and average marks by course</p>
          </div>
          <div className="space-y-5">
            {classHealth.map((item) => (
              <div key={item.course}>
                <div className="mb-2 flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold theme-text">{item.course}</p>
                    <p className="mt-1 text-xs theme-muted">{item.group}</p>
                  </div>
                  <p className="text-xs theme-muted">Avg. score {item.score}%</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"><div className="h-full rounded-full bg-indigo-600" style={{ width: `${item.attendance}%` }} /></div>
                  <span className="w-10 text-right text-xs font-semibold theme-text">{item.attendance}%</span>
                </div>
                <p className="mt-1 text-xs theme-muted">Attendance</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="flex items-start gap-3 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 text-sm">
        <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-blue-500" />
        <p className="theme-muted"><span className="font-semibold theme-text">Dashboard preview:</span> displayed courses, counts, timetable and evaluations are sample data for the UI. They are not connected to the database yet.</p>
      </div>
    </div>
  );
}

function QuickAction({ to, icon, title, text, color }) {
  return (
    <Link to={to} className="theme-item flex items-center gap-3 rounded-xl border theme-modal-border p-4 text-left transition hover:border-indigo-500/50">
      <div className={`shrink-0 rounded-xl p-3 ${color}`}>{icon}</div>
      <div className="min-w-0 flex-1">
        <p className="font-semibold theme-text">{title}</p>
        <p className="mt-1 text-xs theme-muted">{text}</p>
      </div>
      <ArrowRight size={16} className="shrink-0 theme-muted" />
    </Link>
  );
}
