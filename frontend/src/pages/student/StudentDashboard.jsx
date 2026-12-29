import {AccountName} from "../../EduAccount";
import {
  TrendingUp,
  TrendingDown,
  CalendarCheck,
  ClipboardList,
  Brain,
  Bell,
  ArrowUpRight,
  Clock,
  BookOpen,
  AlertTriangle,
  CheckCircle2,
  Target,
  Flame,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

const performanceData = [
  { week: "Week 1", score: 68 },
  { week: "Week 2", score: 72 },
  { week: "Week 3", score: 76 },
  { week: "Week 4", score: 74 },
  { week: "Week 5", score: 81 },
  { week: "Week 6", score: 86 },
];

const subjects = [
  { name: "Data Structures", score: 88 },
  { name: "DBMS", score: 82 },
  { name: "Operating Systems", score: 76 },
  { name: "Advanced Java", score: 84 },
  { name: "Deep Learning", score: 68 },
];

const assignments = [
  {
    title: "CNN Implementation",
    subject: "Deep Learning",
    due: "Today",
    priority: "High",
  },
  {
    title: "CPU Scheduling",
    subject: "Operating Systems",
    due: "Tomorrow",
    priority: "Medium",
  },
  {
    title: "Spring Boot Project",
    subject: "Advanced Java",
    due: "05 Oct",
    priority: "Low",
  },
];

const notifications = [
  {
    title: "Deep Learning assignment due today",
    time: "20 min ago",
    type: "assignment",
  },
  {
    title: "Attendance dropped below 80% in OS",
    time: "2 hours ago",
    type: "warning",
  },
  {
    title: "New study material uploaded",
    time: "Yesterday",
    type: "academic",
  },
];

function StatCard({ title, value, subtitle, icon: Icon, trend }) {
  return (
    <div className="theme-card rounded-2xl border p-5 transition hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-start justify-between">
        <div>
          <p className="theme-muted text-sm">{title}</p>

          <h3 className="theme-text text-2xl font-bold mt-2">
            {value}
          </h3>

          <p className="theme-muted text-xs mt-2">
            {subtitle}
          </p>
        </div>

        <div className="w-11 h-11 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
          <Icon size={21} />
        </div>
      </div>

      {trend && (
        <div className="flex items-center gap-1 mt-4 text-sm text-green-500">
          <TrendingUp size={15} />
          {trend}
        </div>
      )}
    </div>
  );
}

function StudentDashboard() {
  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">

        <div>
          <p className="theme-muted text-sm">
            Saturday, 3 October 2026
          </p>

          <h1 className="theme-text text-3xl font-bold mt-1">Good morning, <AccountName /> 👋</h1>

          <p className="theme-muted mt-2">
            Here's your academic overview for today.
          </p>
        </div>

        <div className="theme-card border rounded-2xl px-5 py-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center">
            <Flame size={21} />
          </div>

          <div>
            <p className="theme-muted text-xs">
              Study Streak
            </p>

            <p className="theme-text font-bold">
              7 Days 🔥
            </p>
          </div>
        </div>

      </div>


      {/* STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

        <StatCard
          title="Current CGPA"
          value="8.42"
          subtitle="Last semester: 8.18"
          icon={TrendingUp}
          trend="+0.24 improvement"
        />

        <StatCard
          title="Attendance"
          value="86%"
          subtitle="Overall attendance"
          icon={CalendarCheck}
          trend="+3% this month"
        />

        <StatCard
          title="Assignments"
          value="92%"
          subtitle="Completion rate"
          icon={ClipboardList}
          trend="18 of 20 completed"
        />

        <StatCard
          title="AI Risk Level"
          value="Low"
          subtitle="Academic performance"
          icon={Brain}
        />

      </div>


      {/* MAIN GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* PERFORMANCE CHART */}
        <div className="theme-card xl:col-span-2 border rounded-2xl p-5">

          <div className="flex items-center justify-between mb-6">

            <div>
              <h2 className="theme-text font-semibold text-lg">
                Performance Overview
              </h2>

              <p className="theme-muted text-sm mt-1">
                Your academic performance over the last 6 weeks
              </p>
            </div>

            <div className="flex items-center gap-2 text-green-500 text-sm">
              <TrendingUp size={16} />
              +18%
            </div>

          </div>

          <div className="h-72">

            <ResponsiveContainer width="100%" height="100%">

              <LineChart data={performanceData}>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#334155"
                  opacity={0.3}
                />

                <XAxis
                  dataKey="week"
                  stroke="#94a3b8"
                  fontSize={12}
                />

                <YAxis
                  domain={[50, 100]}
                  stroke="#94a3b8"
                  fontSize={12}
                />

                <Tooltip />

                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  dot={{
                    r: 4,
                    fill: "#3b82f6",
                  }}
                />

              </LineChart>

            </ResponsiveContainer>

          </div>

        </div>


        {/* AI INSIGHT */}
        <div className="rounded-2xl p-6 bg-gradient-to-br from-blue-600 to-indigo-700 text-white">

          <div className="flex items-center gap-3">

            <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center">
              <Brain size={23} />
            </div>

            <div>
              <h2 className="font-semibold text-lg">
                AI Academic Insight
              </h2>

              <p className="text-blue-100 text-xs">
                Updated today
              </p>
            </div>

          </div>


          <div className="mt-6">

            <p className="text-sm text-blue-100">
              Your performance is improving consistently.
            </p>

            <h3 className="text-2xl font-bold mt-2">
              Keep the momentum 🚀
            </h3>

          </div>


          <div className="mt-6 space-y-3">

            <div className="bg-white/10 rounded-xl p-3">

              <div className="flex gap-3">

                <CheckCircle2
                  size={18}
                  className="mt-0.5"
                />

                <div>
                  <p className="text-sm font-medium">
                    Strong Area
                  </p>

                  <p className="text-xs text-blue-100 mt-1">
                    Data Structures — 88%
                  </p>
                </div>

              </div>

            </div>


            <div className="bg-white/10 rounded-xl p-3">

              <div className="flex gap-3">

                <AlertTriangle
                  size={18}
                  className="mt-0.5"
                />

                <div>
                  <p className="text-sm font-medium">
                    Needs Attention
                  </p>

                  <p className="text-xs text-blue-100 mt-1">
                    Deep Learning — 68%
                  </p>
                </div>

              </div>

            </div>

          </div>


          <button className="mt-6 w-full bg-white text-blue-700 rounded-xl py-3 text-sm font-semibold hover:bg-blue-50 transition flex items-center justify-center gap-2">
            View AI Recommendations
            <ArrowUpRight size={17} />
          </button>

        </div>

      </div>


      {/* SECOND ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">


        {/* SUBJECT PERFORMANCE */}
        <div className="theme-card border rounded-2xl p-5">

          <div className="flex items-center justify-between mb-5">

            <div>
              <h2 className="theme-text font-semibold text-lg">
                Subject Performance
              </h2>

              <p className="theme-muted text-sm">
                Current academic scores
              </p>
            </div>

            <button className="text-blue-500 text-sm flex items-center gap-1">
              Details
              <ArrowUpRight size={15} />
            </button>

          </div>


          <div className="space-y-5">

            {subjects.map((subject) => (

              <div key={subject.name}>

                <div className="flex justify-between mb-2">

                  <span className="theme-text text-sm">
                    {subject.name}
                  </span>

                  <span className="theme-muted text-sm">
                    {subject.score}%
                  </span>

                </div>

                <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">

                  <div
                    className={`h-full rounded-full ${
                      subject.score >= 85
                        ? "bg-green-500"
                        : subject.score >= 75
                        ? "bg-blue-500"
                        : "bg-orange-500"
                    }`}
                    style={{
                      width: `${subject.score}%`,
                    }}
                  />

                </div>

              </div>

            ))}

          </div>

        </div>


        {/* ATTENDANCE */}
        <div className="theme-card border rounded-2xl p-5">

          <div className="flex items-center justify-between mb-5">

            <div>
              <h2 className="theme-text font-semibold text-lg">
                Attendance Overview
              </h2>

              <p className="theme-muted text-sm">
                Current attendance status
              </p>
            </div>

            <div className="text-right">

              <p className="text-2xl font-bold text-green-500">
                86%
              </p>

              <p className="theme-muted text-xs">
                Overall
              </p>

            </div>

          </div>


          <div className="space-y-4">

            {[
              ["DBMS", 91],
              ["Operating Systems", 78],
              ["Advanced Java", 87],
              ["Deep Learning", 74],
            ].map(([subject, percentage]) => (

              <div
                key={subject}
                className="flex items-center gap-4"
              >

                <div className="flex-1">

                  <div className="flex justify-between mb-1">

                    <span className="theme-text text-sm">
                      {subject}
                    </span>

                    <span
                      className={`text-sm font-medium ${
                        percentage < 75
                          ? "text-red-500"
                          : "text-green-500"
                      }`}
                    >
                      {percentage}%
                    </span>

                  </div>

                  <div className="h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">

                    <div
                      className={`h-full rounded-full ${
                        percentage < 75
                          ? "bg-red-500"
                          : "bg-green-500"
                      }`}
                      style={{
                        width: `${percentage}%`,
                      }}
                    />

                  </div>

                </div>

              </div>

            ))}

          </div>


          <div className="mt-5 rounded-xl bg-orange-500/10 border border-orange-500/20 p-3 flex gap-3">

            <AlertTriangle
              size={18}
              className="text-orange-500 mt-0.5"
            />

            <p className="text-orange-500 text-xs">
              Deep Learning attendance is below 75%.
              Attend the upcoming classes to improve your percentage.
            </p>

          </div>

        </div>

      </div>


      {/* THIRD ROW */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">


        {/* ASSIGNMENTS */}
        <div className="theme-card xl:col-span-2 border rounded-2xl p-5">

          <div className="flex items-center justify-between mb-5">

            <div>
              <h2 className="theme-text font-semibold text-lg">
                Upcoming Assignments
              </h2>

              <p className="theme-muted text-sm">
                Don't miss your deadlines
              </p>
            </div>

            <ClipboardList
              size={21}
              className="theme-muted"
            />

          </div>


          <div className="space-y-3">

            {assignments.map((assignment) => (

              <div
                key={assignment.title}
                className="theme-item rounded-xl p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >

                <div className="flex items-center gap-3">

                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
                    <BookOpen size={18} />
                  </div>

                  <div>

                    <p className="theme-text text-sm font-medium">
                      {assignment.title}
                    </p>

                    <p className="theme-muted text-xs mt-1">
                      {assignment.subject}
                    </p>

                  </div>

                </div>


                <div className="flex items-center gap-4">

                  <div className="flex items-center gap-1 theme-muted text-xs">
                    <Clock size={14} />
                    {assignment.due}
                  </div>

                  <span
                    className={`text-xs px-2.5 py-1 rounded-full ${
                      assignment.priority === "High"
                        ? "bg-red-500/10 text-red-500"
                        : assignment.priority === "Medium"
                        ? "bg-orange-500/10 text-orange-500"
                        : "bg-green-500/10 text-green-500"
                    }`}
                  >
                    {assignment.priority}
                  </span>

                </div>

              </div>

            ))}

          </div>

        </div>


        {/* NOTIFICATIONS */}
        <div className="theme-card border rounded-2xl p-5">

          <div className="flex items-center justify-between mb-5">

            <div>
              <h2 className="theme-text font-semibold text-lg">
                Recent Notifications
              </h2>

              <p className="theme-muted text-sm">
                Latest academic updates
              </p>
            </div>

            <Bell
              size={20}
              className="theme-muted"
            />

          </div>


          <div className="space-y-4">

            {notifications.map((notification, index) => (

              <div
                key={index}
                className="flex gap-3"
              >

                <div
                  className={`w-9 h-9 shrink-0 rounded-xl flex items-center justify-center ${
                    notification.type === "warning"
                      ? "bg-orange-500/10 text-orange-500"
                      : notification.type === "assignment"
                      ? "bg-blue-500/10 text-blue-500"
                      : "bg-green-500/10 text-green-500"
                  }`}
                >
                  {notification.type === "warning" ? (
                    <AlertTriangle size={17} />
                  ) : notification.type === "assignment" ? (
                    <ClipboardList size={17} />
                  ) : (
                    <Bell size={17} />
                  )}
                </div>


                <div>

                  <p className="theme-text text-sm">
                    {notification.title}
                  </p>

                  <p className="theme-muted text-xs mt-1">
                    {notification.time}
                  </p>

                </div>

              </div>

            ))}

          </div>


          <button className="mt-5 w-full text-blue-500 text-sm font-medium hover:text-blue-400 transition">
            View All Notifications →
          </button>

        </div>

      </div>


      {/* WEEKLY GOAL */}
      <div className="theme-card border rounded-2xl p-5">

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

          <div className="flex items-center gap-4">

            <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
              <Target size={23} />
            </div>

            <div>

              <h2 className="theme-text font-semibold">
                Weekly Learning Goal
              </h2>

              <p className="theme-muted text-sm mt-1">
                Complete 10 hours of focused study this week
              </p>

            </div>

          </div>


          <div className="flex items-center gap-5">

            <div className="w-48">

              <div className="flex justify-between mb-2">

                <span className="theme-muted text-xs">
                  Progress
                </span>

                <span className="theme-text text-xs font-semibold">
                  7.5 / 10 hrs
                </span>

              </div>

              <div className="h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">

                <div
                  className="h-full bg-purple-500 rounded-full"
                  style={{ width: "75%" }}
                />

              </div>

            </div>

            <span className="text-purple-500 font-bold">
              75%
            </span>

          </div>

        </div>

      </div>

    </div>
  );
}

export default StudentDashboard;