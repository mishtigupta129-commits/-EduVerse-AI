import { useState } from "react";

import {
  Bell,
  ClipboardList,
  AlertTriangle,
  BookOpen,
  TrendingUp,
  CalendarDays,
  CheckCircle2,
  Trash2,
  Check,
  Filter,
} from "lucide-react";

const initialNotifications = [
  {
    id: 1,
    title: "Deep Learning Assignment Due Today",
    description:
      "Your CNN Implementation assignment is due today. Make sure you submit it before the deadline.",
    category: "Assignments",
    type: "assignment",
    priority: "High",
    time: "20 min ago",
    read: false,
  },
  {
    id: 2,
    title: "Low Attendance Warning",
    description:
      "Your attendance in Deep Learning has dropped to 74%. Consider attending upcoming classes regularly.",
    category: "Academic",
    type: "warning",
    priority: "High",
    time: "2 hours ago",
    read: false,
  },
  {
    id: 3,
    title: "New Study Material Available",
    description:
      "Your faculty has uploaded new study material for Operating Systems.",
    category: "Academic",
    type: "resource",
    priority: "Normal",
    time: "Yesterday",
    read: true,
  },
  {
    id: 4,
    title: "Performance Improved",
    description:
      "Your overall academic performance has improved by 8% compared to the previous month.",
    category: "Performance",
    type: "performance",
    priority: "Normal",
    time: "Yesterday",
    read: true,
  },
  {
    id: 5,
    title: "Upcoming Assignment",
    description:
      "CPU Scheduling assignment is due tomorrow. Don't forget to complete and submit it.",
    category: "Assignments",
    type: "assignment",
    priority: "Medium",
    time: "2 days ago",
    read: true,
  },
  {
    id: 6,
    title: "Class Schedule Updated",
    description:
      "Your Advanced Java class schedule has been updated. Check the latest timetable.",
    category: "Academic",
    type: "calendar",
    priority: "Normal",
    time: "3 days ago",
    read: true,
  },
  {
    id: 7,
    title: "Weekly Performance Report",
    description:
      "Your weekly academic performance report is now available.",
    category: "Performance",
    type: "performance",
    priority: "Normal",
    time: "4 days ago",
    read: true,
  },
  {
    id: 8,
    title: "New Learning Resource",
    description:
      "A new Deep Learning video resource has been added to your recommended resources.",
    category: "Resources",
    type: "resource",
    priority: "Normal",
    time: "5 days ago",
    read: true,
  },
];

function getIcon(type) {
  switch (type) {
    case "assignment":
      return ClipboardList;

    case "warning":
      return AlertTriangle;

    case "resource":
      return BookOpen;

    case "performance":
      return TrendingUp;

    case "calendar":
      return CalendarDays;

    default:
      return Bell;
  }
}

function getIconStyle(type) {
  switch (type) {
    case "assignment":
      return "bg-blue-500/10 text-blue-500";

    case "warning":
      return "bg-orange-500/10 text-orange-500";

    case "resource":
      return "bg-purple-500/10 text-purple-500";

    case "performance":
      return "bg-green-500/10 text-green-500";

    case "calendar":
      return "bg-cyan-500/10 text-cyan-500";

    default:
      return "bg-slate-500/10 text-slate-500";
  }
}

function Notifications() {
  const [notifications, setNotifications] =
    useState(initialNotifications);

  const [activeFilter, setActiveFilter] = useState("All");

  const filters = [
    "All",
    "Unread",
    "Academic",
    "Assignments",
    "Performance",
    "Resources",
  ];

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  const filteredNotifications = notifications.filter(
    (notification) => {
      if (activeFilter === "All") return true;

      if (activeFilter === "Unread") {
        return !notification.read;
      }

      return notification.category === activeFilter;
    }
  );

  const markAsRead = (id) => {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications((current) =>
      current.map((notification) => ({
        ...notification,
        read: true,
      }))
    );
  };

  const deleteNotification = (id) => {
    setNotifications((current) =>
      current.filter(
        (notification) => notification.id !== id
      )
    );
  };

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">

        <div>
          <p className="theme-muted text-sm">
            Stay updated with your academics
          </p>

          <div className="flex items-center gap-3 mt-1">

            <h1 className="theme-text text-3xl font-bold">
              Notifications
            </h1>

            {unreadCount > 0 && (
              <span className="bg-red-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                {unreadCount} unread
              </span>
            )}

          </div>

          <p className="theme-muted mt-2">
            Important updates, assignments and academic alerts.
          </p>
        </div>


        {/* MARK ALL READ */}
        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition"
          >
            <Check size={17} />
            Mark all as read
          </button>
        )}

      </div>


      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        <div className="theme-card border rounded-2xl p-5">

          <div className="flex items-center justify-between">

            <div>
              <p className="theme-muted text-sm">
                Total Notifications
              </p>

              <h2 className="theme-text text-2xl font-bold mt-2">
                {notifications.length}
              </h2>
            </div>

            <div className="w-11 h-11 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
              <Bell size={21} />
            </div>

          </div>

        </div>


        <div className="theme-card border rounded-2xl p-5">

          <div className="flex items-center justify-between">

            <div>
              <p className="theme-muted text-sm">
                Unread
              </p>

              <h2 className="text-red-500 text-2xl font-bold mt-2">
                {unreadCount}
              </h2>
            </div>

            <div className="w-11 h-11 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center">
              <Bell size={21} />
            </div>

          </div>

        </div>


        <div className="theme-card border rounded-2xl p-5">

          <div className="flex items-center justify-between">

            <div>
              <p className="theme-muted text-sm">
                High Priority
              </p>

              <h2 className="text-orange-500 text-2xl font-bold mt-2">
                {
                  notifications.filter(
                    (notification) =>
                      notification.priority === "High"
                  ).length
                }
              </h2>
            </div>

            <div className="w-11 h-11 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center">
              <AlertTriangle size={21} />
            </div>

          </div>

        </div>

      </div>


      {/* FILTER BAR */}
      <div className="theme-card border rounded-2xl p-3">

        <div className="flex items-center gap-2 mb-3 px-2">

          <Filter
            size={17}
            className="theme-muted"
          />

          <span className="theme-muted text-sm">
            Filter notifications
          </span>

        </div>


        <div className="flex gap-2 overflow-x-auto pb-1">

          {filters.map((filter) => (

            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`
                whitespace-nowrap px-4 py-2 rounded-xl text-sm font-medium transition
                ${
                  activeFilter === filter
                    ? "bg-blue-600 text-white"
                    : "theme-filter"
                }
              `}
            >
              {filter}

              {filter === "Unread" &&
                unreadCount > 0 && (
                  <span
                    className={`
                      ml-2 text-xs
                      ${
                        activeFilter === "Unread"
                          ? "text-white"
                          : "text-red-500"
                      }
                    `}
                  >
                    {unreadCount}
                  </span>
                )}
            </button>

          ))}

        </div>

      </div>


      {/* NOTIFICATIONS LIST */}
      <div className="space-y-3">

        {filteredNotifications.length === 0 ? (

          <div className="theme-card border rounded-2xl p-12 text-center">

            <div className="w-16 h-16 mx-auto rounded-2xl bg-green-500/10 text-green-500 flex items-center justify-center">
              <CheckCircle2 size={30} />
            </div>

            <h3 className="theme-text text-lg font-semibold mt-5">
              You're all caught up!
            </h3>

            <p className="theme-muted text-sm mt-2">
              No notifications found for this filter.
            </p>

          </div>

        ) : (

          filteredNotifications.map((notification) => {

            const Icon = getIcon(notification.type);

            return (
              <div
                key={notification.id}
                className={`
                  theme-card border rounded-2xl p-5 transition
                  ${
                    !notification.read
                      ? "border-blue-500/30"
                      : ""
                  }
                `}
              >

                <div className="flex gap-4">

                  {/* ICON */}
                  <div
                    className={`
                      w-12 h-12 shrink-0 rounded-xl
                      flex items-center justify-center
                      ${getIconStyle(notification.type)}
                    `}
                  >
                    <Icon size={21} />
                  </div>


                  {/* CONTENT */}
                  <div className="flex-1 min-w-0">

                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">

                      <div>

                        <div className="flex items-center gap-2 flex-wrap">

                          <h3
                            className={`
                              text-sm sm:text-base
                              ${
                                notification.read
                                  ? "theme-text font-medium"
                                  : "theme-text font-bold"
                              }
                            `}
                          >
                            {notification.title}
                          </h3>

                          {!notification.read && (
                            <span className="w-2 h-2 rounded-full bg-blue-500" />
                          )}

                        </div>

                        <p className="theme-muted text-xs mt-1">
                          {notification.time}
                        </p>

                      </div>


                      {/* PRIORITY */}
                      <span
                        className={`
                          self-start text-xs px-2.5 py-1 rounded-full
                          ${
                            notification.priority === "High"
                              ? "bg-red-500/10 text-red-500"
                              : notification.priority === "Medium"
                              ? "bg-orange-500/10 text-orange-500"
                              : "bg-green-500/10 text-green-500"
                          }
                        `}
                      >
                        {notification.priority}
                      </span>

                    </div>


                    <p className="theme-muted text-sm mt-3 leading-6">
                      {notification.description}
                    </p>


                    {/* CATEGORY + ACTIONS */}
                    <div className="flex flex-wrap items-center justify-between gap-3 mt-4">

                      <span className="text-xs bg-slate-500/10 theme-muted px-3 py-1.5 rounded-lg">
                        {notification.category}
                      </span>


                      <div className="flex items-center gap-2">

                        {!notification.read && (
                          <button
                            onClick={() =>
                              markAsRead(notification.id)
                            }
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-blue-500 hover:bg-blue-500/10 transition"
                          >
                            <Check size={14} />
                            Mark as read
                          </button>
                        )}

                        <button
                          onClick={() =>
                            deleteNotification(notification.id)
                          }
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition"
                          title="Delete notification"
                        >
                          <Trash2 size={15} />
                        </button>

                      </div>

                    </div>

                  </div>

                </div>

              </div>
            );
          })

        )}

      </div>


      {/* FOOTER */}
      <div className="text-center py-4">

        <p className="theme-muted text-xs">
          Showing {filteredNotifications.length} of{" "}
          {notifications.length} notifications
        </p>

      </div>

    </div>
  );
}

export default Notifications;