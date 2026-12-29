import { useMemo, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import FacultySidebar from "./FacultySidebar";
import FacultyTopbar from "./FacultyTopbar";

const pageTitles = [
  ["/faculty/dashboard", "Faculty Dashboard"],
  ["/faculty/classes", "My Classes & Courses"],
  ["/faculty/attendance", "Attendance Management"],
  ["/faculty/assignments", "Assignments"],
  ["/faculty/performance", "Student Performance"],
  ["/faculty/notifications", "Notifications"],
  ["/faculty/profile", "My Profile"],
];

export default function FacultyLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const pageTitle = useMemo(() => {
    const match = pageTitles.find(([path]) =>
      path === "/faculty/dashboard"
        ? location.pathname === path
        : location.pathname === path ||
          location.pathname.startsWith(`${path}/`)
    );

    return match?.[1] ?? "Faculty Portal";
  }, [location.pathname]);

  // Supports nested routes and children-based routes.
  const pageContent = children ?? <Outlet />;

  return (
    <div className="min-h-screen bg-slate-50">
      <FacultySidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="min-h-screen lg:pl-64">
        <FacultyTopbar
          title={pageTitle}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="min-w-0 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-[1600px]">
            {pageContent}
          </div>
        </main>
      </div>
    </div>
  );
}