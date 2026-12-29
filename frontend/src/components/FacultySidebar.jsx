import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  CalendarCheck,
  ClipboardList,
  BarChart3,
  Bell,
  UserCircle,
  GraduationCap,
  X,
} from "lucide-react";

const facultyLinks = [
  { label: "Dashboard", path: "/faculty/dashboard", icon: LayoutDashboard },
  { label: "My Classes & Courses", path: "/faculty/classes", icon: BookOpen },
  { label: "Attendance", path: "/faculty/attendance", icon: CalendarCheck },
  { label: "Assignments", path: "/faculty/assignments", icon: ClipboardList },
  { label: "Student Performance", path: "/faculty/performance", icon: BarChart3 },
  { label: "Notifications", path: "/faculty/notifications", icon: Bell },
  { label: "My Profile", path: "/faculty/profile", icon: UserCircle },
];

export default function FacultySidebar({
  isOpen = false,
  onClose = () => {},
}) {
  const location = useLocation();

  const isLinkActive = (path) => {
    if (path === "/faculty/dashboard") {
      return location.pathname === path;
    }

    return (
      location.pathname === path ||
      location.pathname.startsWith(`${path}/`)
    );
  };

  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r theme-modal-border theme-card transition-transform duration-200 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Faculty navigation"
      >
        <div className="flex h-[76px] items-center justify-between border-b theme-modal-border px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <GraduationCap size={23} />
            </div>

            <div>
              <p className="theme-text text-base font-bold">
                EduVerse AI
              </p>
              <p className="theme-muted mt-1 text-xs">
                Faculty Portal
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 theme-muted hover:bg-black/5 lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        <div className="px-4 pb-2 pt-6">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.16em] theme-muted">
            Workspace
          </p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-5">
          {facultyLinks.map(({ label, path, icon: Icon }) => {
            const active = isLinkActive(path);

            return (
              <NavLink
                key={path}
                to={path}
                onClick={onClose}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                  active
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "theme-text hover:bg-indigo-50 hover:text-indigo-700"
                }`}
              ></NavLink>