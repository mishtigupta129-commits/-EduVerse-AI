import {CalendarDays as CampusIcon} from "lucide-react";
import {
  LayoutDashboard,
  BarChart3,
  CalendarCheck,
  ClipboardList,
  Brain,
  BookOpen,
  Bell,
  LogOut,
} from "lucide-react";

import {
  useNavigate,
  useLocation,
} from "react-router-dom";


function Sidebar({
  open,
  setOpen,
}) {

  const navigate = useNavigate();

  const location = useLocation();


  const menu = [

    {
      name: "Dashboard",
      path: "/student/dashboard",
      icon: LayoutDashboard,
    },

    {
      name: "Performance",
      path: "/student/performance",
      icon: BarChart3,
    },

    {
      name: "Attendance",
      path: "/student/attendance",
      icon: CalendarCheck,
    },

    {
      name: "Assignments",
      path: "/student/assignments",
      icon: ClipboardList,
    },

    {
      name: "AI Recommendations",
      path: "/student/recommendations",
      icon: Brain,
    },

    {
      name: "Learning Resources",
      path: "/student/resources",
      icon: BookOpen,
    },

    {
      name: "Events",
      path: "/student/events",
      icon:CampusIcon,
    },
{
      name: "Notifications",
      path: "/student/notifications",
      icon: Bell,
    },

  ];


  const handleNavigate = (path) => {

    navigate(path);

    setOpen(false);

  };


  return (
    <>

      {/* BACKDROP */}

      {open && (

        <div
          onClick={() =>
            setOpen(false)
          }
          className="fixed inset-0 bg-black/60 z-40"
        />

      )}


      {/* SIDEBAR */}

      <aside
        className={`
          fixed
          top-0
          left-0
          z-50
          h-screen
          w-64
          border-r
          flex
          flex-col
          transition-transform
          duration-300
          ease-in-out
          theme-sidebar
          ${
            open
              ? "translate-x-0"
              : "-translate-x-full"
          }
        `}
      >


        {/* LOGO */}

        <div className="h-20 flex items-center px-6 border-b theme-sidebar-border">

          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">

            🎓

          </div>


          <div className="ml-3">

            <h1 className="font-bold text-lg theme-text">

              Edu
              <span className="text-blue-400">
                Verse
              </span>

            </h1>


            <p className="text-xs theme-muted">

              AI Platform

            </p>

          </div>

        </div>


        {/* MENU */}

        <nav className="flex-1 px-3 py-6 space-y-2">

          {menu.map((item) => {

            const Icon = item.icon;

            const active =
              location.pathname ===
              item.path;


            return (

              <button
                key={item.name}
                onClick={() =>
                  handleNavigate(
                    item.path
                  )
                }
                className={`
                  w-full
                  flex
                  items-center
                  gap-3
                  px-4
                  py-3
                  rounded-xl
                  text-sm
                  transition
                  ${
                    active
                      ? "bg-blue-600 text-white"
                      : "theme-sidebar-item"
                  }
                `}
              >

                <Icon size={19} />

                {item.name}

              </button>

            );

          })}

        </nav>


        {/* LOGOUT */}

        <div className="p-3 border-t theme-sidebar-border">

          <button
            onClick={() =>
              handleNavigate("/")
            }
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl theme-sidebar-item hover:text-red-400"
          >

            <LogOut size={19} />

            Logout

          </button>

        </div>

      </aside>

    </>
  );
}


export default Sidebar;