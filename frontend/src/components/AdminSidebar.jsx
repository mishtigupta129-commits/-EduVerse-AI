import { Bell as PortalInboxIcon } from "lucide-react";
import {
  LayoutDashboard,
  Users,
  UserCog,
  BookOpen,
  CalendarDays,
  BarChart3,
  Settings,
  LogOut,
  X,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

function AdminSidebar({ open, setOpen }) {
  const navigate = useNavigate();
  const location = useLocation();

  const menu = [
    {
      name: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Students",
      path: "/admin/students",
      icon: Users,
    },
    {
      name: "Faculty",
      path: "/admin/faculty",
      icon: UserCog,
    },
    {
      name: "Courses",
      path: "/admin/courses",
      icon: BookOpen,
    },
    {
      name: "Events",
      path: "/admin/events",
      icon: CalendarDays,
    },
    {
      name: "Reports",
      path: "/admin/reports",
      icon: BarChart3,
    },
    {
      name: "Notifications",
      path: "/admin/notifications",
      icon: PortalInboxIcon,
    },
{
      name: "Settings",
      path: "/admin/settings",
      icon: Settings,
    },
  ];

  const handleNavigate = (path) => {
    navigate(path);
    setOpen(false);
  };

  return (
    <>
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 bg-black/60 z-40"
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 h-screen w-64 border-r flex flex-col transition-transform duration-300 theme-sidebar ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >

        {/* Logo */}
        <div className="h-20 flex items-center px-6 border-b theme-sidebar-border">

          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-xl">
            🎓
          </div>

          <div className="ml-3">
            <h1 className="font-bold text-lg theme-text">
              Edu<span className="text-blue-400">Verse</span>
            </h1>

            <p className="text-xs theme-muted">
              Admin Panel
            </p>
          </div>

          <button
            onClick={() => setOpen(false)}
            className="ml-auto theme-muted"
          >
            <X size={20} />
          </button>

        </div>

        {/* Menu */}
        <nav className="flex-1 px-3 py-6 space-y-2">

          {menu.map((item) => {

            const Icon = item.icon;
            const active = location.pathname === item.path;

            return (
              <button
                key={item.name}
                onClick={() => handleNavigate(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition ${
                  active
                    ? "bg-blue-600 text-white"
                    : "theme-sidebar-item"
                }`}
              >
                <Icon size={19} />
                {item.name}
              </button>
            );
          })}

        </nav>

        {/* Logout */}
        <div className="p-3 border-t theme-sidebar-border">

          <button
            onClick={() => navigate("/login")}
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

export default AdminSidebar;