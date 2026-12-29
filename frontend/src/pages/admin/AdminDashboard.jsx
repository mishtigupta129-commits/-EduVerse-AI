import { useNavigate } from "react-router-dom";
import {

  Users,

  GraduationCap,

  BookOpen,

  CalendarDays,

  AlertTriangle,

  ClipboardCheck,

  TrendingUp,

  UserPlus,

  UserCog,

  PlusCircle,

  BarChart3,

} from "lucide-react";



function AdminDashboard() {
  const navigate = useNavigate();

  const stats = [

    {

      title: "Total Students",

      value: "1,248",

      change: "+12.5%",

      icon: Users,

    },

    {

      title: "Total Faculty",

      value: "86",

      change: "+4.2%",

      icon: UserCog,

    },

    {

      title: "Active Courses",

      value: "42",

      change: "+8.1%",

      icon: BookOpen,

    },

    {

      title: "Total Events",

      value: "28",

      change: "+6.7%",

      icon: CalendarDays,

    },

  ];



  const activities = [

    {

      title: "New student registered",

      description: "Rahul Sharma joined B.Tech CSE",

      time: "10 min ago",

    },

    {

      title: "Faculty profile updated",

      description: "Dr. Anjali Verma updated her profile",

      time: "32 min ago",

    },

    {

      title: "New course created",

      description: "Artificial Intelligence & ML",

      time: "1 hour ago",

    },

    {

      title: "Event approval requested",

      description: "Tech Fest 2026 requires approval",

      time: "2 hours ago",

    },

  ];



  const departments = [

    { name: "Computer Science", students: 486, percentage: 88 },

    { name: "Information Technology", students: 312, percentage: 72 },

    { name: "Electronics", students: 238, percentage: 58 },

    { name: "Mechanical", students: 212, percentage: 48 },

  ];



  return (

    <div className="space-y-6">



      {/* Header */}

      <div>

        <h1 className="text-2xl sm:text-3xl font-bold theme-text">

          Admin Dashboard

        </h1>



        <p className="theme-muted mt-1">

          Welcome back, Administrator. Here's what's happening today.

        </p>

      </div>



      {/* Stats */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        {stats.map((stat) => {

          const Icon = stat.icon;



          return (

            <div

              key={stat.title}

              className="theme-card border rounded-2xl p-5"

            >

              <div className="flex items-center justify-between">



                <div>

                  <p className="theme-muted text-sm">

                    {stat.title}

                  </p>



                  <h2 className="theme-text text-2xl font-bold mt-2">

                    {stat.value}

                  </h2>



                  <div className="flex items-center gap-1 mt-2 text-sm text-green-500">

                    <TrendingUp size={15} />

                    {stat.change}

                  </div>

                </div>



                <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">

                  <Icon size={24} />

                </div>



              </div>

            </div>

          );

        })}

      </div>



      {/* Quick Actions */}

      <div className="theme-card border rounded-2xl p-5">



        <div className="flex items-center justify-between mb-5">

          <div>

            <h2 className="theme-text text-lg font-semibold">

              Quick Actions

            </h2>



            <p className="theme-muted text-sm mt-1">

              Manage your academic platform quickly.

            </p>

          </div>

        </div>



        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">



          <button type="button" onClick={() => navigate("/admin/students")} className="theme-item border rounded-xl p-4 text-left hover:border-blue-500 transition">

            <UserPlus className="text-blue-500 mb-3" size={22} />

            <p className="theme-text font-medium">

              Add Student

            </p>

            <p className="theme-muted text-xs mt-1">

              Create student account

            </p>

          </button>



          <button type="button" onClick={() => navigate("/admin/faculty")} className="theme-item border rounded-xl p-4 text-left hover:border-blue-500 transition">

            <UserCog className="text-purple-500 mb-3" size={22} />

            <p className="theme-text font-medium">

              Add Faculty

            </p>

            <p className="theme-muted text-xs mt-1">

              Create faculty account

            </p>

          </button>



          <button type="button" onClick={() => navigate("/admin/courses")} className="theme-item border rounded-xl p-4 text-left hover:border-blue-500 transition">

            <PlusCircle className="text-green-500 mb-3" size={22} />

            <p className="theme-text font-medium">

              Add Course

            </p>

            <p className="theme-muted text-xs mt-1">

              Create new course

            </p>

          </button>



          <button type="button" onClick={() => navigate("/admin/reports")} className="theme-item border rounded-xl p-4 text-left hover:border-blue-500 transition">

            <BarChart3 className="text-orange-500 mb-3" size={22} />

            <p className="theme-text font-medium">

              View Reports

            </p>

            <p className="theme-muted text-xs mt-1">

              Academic reports

            </p>

          </button>



        </div>

      </div>



      {/* Main Grid */}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">



        {/* Department Overview */}

        <div className="theme-card border rounded-2xl p-5">



          <div className="flex items-center justify-between mb-6">

            <div>

              <h2 className="theme-text text-lg font-semibold">

                Department Overview

              </h2>



              <p className="theme-muted text-sm">

                Student distribution

              </p>

            </div>



            <GraduationCap className="text-blue-500" size={24} />

          </div>



          <div className="space-y-5">



            {departments.map((department) => (

              <div key={department.name}>



                <div className="flex justify-between mb-2">



                  <span className="theme-text text-sm font-medium">

                    {department.name}

                  </span>



                  <span className="theme-muted text-sm">

                    {department.students} students

                  </span>



                </div>



                <div className="h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">



                  <div

                    className="h-full bg-blue-600 rounded-full"

                    style={{

                      width: `${department.percentage}%`,

                    }}

                  />



                </div>



              </div>

            ))}



          </div>

        </div>



        {/* System Overview */}

        <div className="theme-card border rounded-2xl p-5">



          <div className="flex items-center justify-between mb-6">



            <div>

              <h2 className="theme-text text-lg font-semibold">

                System Overview

              </h2>



              <p className="theme-muted text-sm">

                Platform performance

              </p>

            </div>



            <BarChart3 className="text-blue-500" size={24} />



          </div>



          <div className="grid grid-cols-2 gap-4">



            <div className="theme-item border rounded-xl p-4">

              <p className="theme-muted text-sm">

                Average Attendance

              </p>



              <p className="theme-text text-2xl font-bold mt-2">

                86%

              </p>



              <p className="text-green-500 text-xs mt-1">

                +3.4% this month

              </p>

            </div>



            <div className="theme-item border rounded-xl p-4">

              <p className="theme-muted text-sm">

                Avg. Performance

              </p>



              <p className="theme-text text-2xl font-bold mt-2">

                78.6%

              </p>



              <p className="text-green-500 text-xs mt-1">

                +5.2% this semester

              </p>

            </div>



            <div className="theme-item border rounded-xl p-4">

              <p className="theme-muted text-sm">

                At-Risk Students

              </p>



              <p className="text-orange-500 text-2xl font-bold mt-2">

                74

              </p>



              <p className="text-orange-500 text-xs mt-1">

                Needs attention

              </p>

            </div>



            <div className="theme-item border rounded-xl p-4">

              <p className="theme-muted text-sm">

                Pending Approvals

              </p>



              <p className="text-red-500 text-2xl font-bold mt-2">

                12

              </p>



              <p className="text-red-500 text-xs mt-1">

                Requires action

              </p>

            </div>



          </div>

        </div>



      </div>



      {/* Bottom Grid */}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">



        {/* At Risk */}

        <div className="theme-card border rounded-2xl p-5">



          <div className="flex items-center gap-3 mb-5">



            <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center">

              <AlertTriangle size={20} />

            </div>



            <div>

              <h2 className="theme-text font-semibold">

                Students Requiring Attention

              </h2>



              <p className="theme-muted text-sm">

                AI identified high-risk students

              </p>

            </div>



          </div>



          <div className="space-y-3">



            {[

              ["Aman Kumar", "CSE", "Attendance 61%"],

              ["Priya Singh", "CSE", "Performance 54%"],

              ["Rohit Verma", "IT", "Attendance 65%"],

            ].map((student) => (



              <div

                key={student[0]}

                className="theme-item border rounded-xl p-4 flex items-center justify-between"

              >



                <div>

                  <p className="theme-text font-medium">

                    {student[0]}

                  </p>



                  <p className="theme-muted text-xs mt-1">

                    {student[1]}

                  </p>

                </div>



                <span className="text-xs text-orange-500 bg-orange-500/10 px-3 py-1 rounded-full">

                  {student[2]}

                </span>



              </div>



            ))}



          </div>

        </div>



        {/* Recent Activity */}

        <div className="theme-card border rounded-2xl p-5">



          <div className="flex items-center gap-3 mb-5">



            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">

              <ClipboardCheck size={20} />

            </div>



            <div>

              <h2 className="theme-text font-semibold">

                Recent Activity

              </h2>



              <p className="theme-muted text-sm">

                Latest platform activities

              </p>

            </div>



          </div>



          <div className="space-y-4">



            {activities.map((activity) => (



              <div

                key={activity.title}

                className="flex gap-3"

              >



                <div className="w-2 h-2 rounded-full bg-blue-500 mt-2 shrink-0" />



                <div className="flex-1">



                  <p className="theme-text text-sm font-medium">

                    {activity.title}

                  </p>



                  <p className="theme-muted text-xs mt-1">

                    {activity.description}

                  </p>



                  <p className="theme-muted text-xs mt-1">

                    {activity.time}

                  </p>



                </div>



              </div>



            ))}



          </div>



        </div>



      </div>



    </div>

  );

}



export default AdminDashboard;