import {NoticeBell} from "../Central";
import {AccountName,AccountBadge} from "../EduAccount";
import {
  Bell,
  Search,
  Menu,
  X,
  Sun,
  Moon,
} from "lucide-react";

import { useNavigate } from "react-router-dom";


function Topbar({
  sidebarOpen,
  setSidebarOpen,
  darkMode,
  toggleTheme,
}) {

  const navigate = useNavigate();


  return (
    <header className="theme-header h-20 border-b flex items-center justify-between px-4 sm:px-6 lg:px-8">


      {/* LEFT SIDE */}

      <div className="flex items-center gap-4">


        {/* MENU */}

        <button
          onClick={() =>
            setSidebarOpen(!sidebarOpen)
          }
          className="theme-button w-11 h-11 rounded-xl border flex items-center justify-center transition"
        >

          {sidebarOpen ? (
            <X size={22} />
          ) : (
            <Menu size={22} />
          )}

        </button>


        {/* TITLE */}

        <div>

          <h2 className="theme-text text-xl font-semibold">

            EduVerse AI

          </h2>


          <p className="theme-muted text-sm hidden sm:block">

            Academic Intelligence Platform

          </p>

        </div>

      </div>


      {/* RIGHT SIDE */}

      <div className="flex items-center gap-3 sm:gap-5">


        {/* SEARCH */}

        <div className="theme-input hidden md:flex items-center border rounded-lg px-3">

          <Search
            size={17}
            className="theme-muted"
          />

          <input
            placeholder="Search..."
            className="bg-transparent outline-none px-3 py-2 text-sm theme-text w-40"
          />

        </div>


        {/* THEME BUTTON */}

        <button
          onClick={toggleTheme}
          className="theme-button w-10 h-10 rounded-xl border flex items-center justify-center transition"
          title={
            darkMode
              ? "Switch to Light Mode"
              : "Switch to Dark Mode"
          }
        >

          {darkMode ? (
            <Sun
              size={20}
              className="text-yellow-400"
            />
          ) : (
            <Moon
              size={20}
              className="text-blue-600"
            />
          )}

        </button>


        {/* NOTIFICATION */}

        <NoticeBell/>


        {/* PROFILE */}

        <button
          onClick={() =>
            navigate(
              "/student/dashboard"
            )
          }
          className="flex items-center gap-3"
        >

          <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold"><AccountBadge /></div>


          <div className="hidden md:block text-left">

            <p className="theme-text text-sm font-medium"><AccountName /></p>


            <p className="theme-muted text-xs">

              B.Tech CSE

            </p>

          </div>

        </button>

      </div>

    </header>
  );
}


export default Topbar;
