import {NoticeBell} from "../Central";
import {
  Menu,
  X,
  Bell,
  Sun,
  Moon,
} from "lucide-react";

function AdminTopbar({
  sidebarOpen,
  setSidebarOpen,
  darkMode,
  toggleTheme,
}) {
  return (
    <header className="theme-header h-20 border-b flex items-center justify-between px-4 sm:px-6 lg:px-8">

      <div className="flex items-center gap-4">

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="theme-button w-11 h-11 rounded-xl border flex items-center justify-center"
        >
          {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <div>
          <h2 className="theme-text text-xl font-semibold">
            Admin Portal
          </h2>

          <p className="theme-muted text-sm hidden sm:block">
            EduVerse AI Administration
          </p>
        </div>

      </div>

      <div className="flex items-center gap-4">

        <button
          onClick={toggleTheme}
          className="theme-button w-10 h-10 rounded-xl border flex items-center justify-center"
        >
          {darkMode ? (
            <Sun size={20} className="text-yellow-400" />
          ) : (
            <Moon size={20} className="text-blue-600" />
          )}
        </button>

        <NoticeBell/>

        <div className="flex items-center gap-3">

          <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold">
            A
          </div>

          <div className="hidden md:block">
            <p className="theme-text text-sm font-medium">
              Administrator
            </p>

            <p className="theme-muted text-xs">
              Super Admin
            </p>
          </div>

        </div>

      </div>

    </header>
  );
}

export default AdminTopbar;