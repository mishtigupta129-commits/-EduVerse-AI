import { Link } from "react-router-dom";
import { Menu, Bell, ChevronDown } from "lucide-react";

export default function FacultyTopbar({
  title = "Faculty Dashboard",
  onMenuClick = () => {},
}) {
  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between gap-3 border-b theme-modal-border theme-card px-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="rounded-xl border theme-modal-border p-2 theme-text hover:bg-black/5 lg:hidden"
        >
          <Menu size={21} />
        </button>

        <div className="min-w-0">
          <p className="theme-muted hidden text-[11px] font-semibold uppercase tracking-[0.15em] sm:block">
            Faculty Portal
          </p>

          <h1 className="truncate text-lg font-bold theme-text sm:mt-1 sm:text-xl">
            {title}
          </h1>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <Link
          to="/faculty/notifications"
          aria-label="Notifications"
          title="Notifications"
          className="relative rounded-xl border theme-modal-border p-2.5 theme-text transition hover:bg-black/5"
        >
          <Bell size={19} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
        </Link>

        <Link
          to="/faculty/profile"
          className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-black/5"
          aria-label="Open faculty profile"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
            FM
          </div>

          <div className="hidden