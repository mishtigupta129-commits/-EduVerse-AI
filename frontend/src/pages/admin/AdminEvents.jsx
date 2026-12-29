import { useMemo, useState } from "react";
import {
  Search,
  Plus,
  CalendarDays,
  Clock3,
  MapPin,
  CheckCircle2,
  XCircle,
  Hourglass,
  Pencil,
  X,
  RotateCcw,
} from "lucide-react";

const initialEvents = [
  {
    id: "EVT001",
    title: "AI & Innovation Summit",
    category: "Conference",
    organizer: "Computer Science",
    date: "2026-10-20",
    time: "10:00",
    venue: "Auditorium",
    status: "Pending",
    description: "A student-focused summit on AI, emerging technology and innovation.",
  },
  {
    id: "EVT002",
    title: "CodeSprint Hackathon",
    category: "Competition",
    organizer: "Computer Science",
    date: "2026-10-24",
    time: "09:30",
    venue: "Innovation Lab",
    status: "Approved",
    description: "A team coding challenge for students.",
  },
  {
    id: "EVT003",
    title: "Circuit Design Workshop",
    category: "Workshop",
    organizer: "Electronics",
    date: "2026-10-28",
    time: "11:00",
    venue: "ECE Lab 2",
    status: "Pending",
    description: "Hands-on introduction to circuit design and testing.",
  },
  {
    id: "EVT004",
    title: "Career Readiness Talk",
    category: "Seminar",
    organizer: "Training & Placement",
    date: "2026-11-02",
    time: "14:00",
    venue: "Seminar Hall",
    status: "Rejected",
    description: "A session on interview preparation and career planning.",
  },
];

const emptyForm = {
  title: "",
  category: "Workshop",
  organizer: "Computer Science",
  date: "",
  time: "10:00",
  venue: "",
  description: "",
};

const statusStyles = {
  Pending: "bg-amber-100 text-amber-800",
  Approved: "bg-emerald-100 text-emerald-800",
  Rejected: "bg-rose-100 text-rose-800",
};

export default function AdminEvents() {
  const [events, setEvents] = useState(initialEvents);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [notice, setNotice] = useState("");

  const categories = useMemo(
    () => [...new Set(events.map((event) => event.category))],
    [events]
  );

  const filteredEvents = events.filter((event) => {
    const term = search.toLowerCase();
    const matchesSearch =
      event.title.toLowerCase().includes(term) ||
      event.organizer.toLowerCase().includes(term) ||
      event.venue.toLowerCase().includes(term) ||
      event.id.toLowerCase().includes(term);
    const matchesStatus = statusFilter === "All" || event.status === statusFilter;
    const matchesCategory = categoryFilter === "All" || event.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const pendingCount = events.filter((event) => event.status === "Pending").length;
  const approvedCount = events.filter((event) => event.status === "Approved").length;
  const rejectedCount = events.filter((event) => event.status === "Rejected").length;

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (event) => {
    setEditingId(event.id);
    setForm({
      title: event.title,
      category: event.category,
      organizer: event.organizer,
      date: event.date,
      time: event.time,
      venue: event.venue,
      description: event.description,
    });
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setNotice("");

    if (editingId) {
      setEvents((current) =>
        current.map((event) =>
          event.id === editingId ? { ...event, ...form } : event
        )
      );
    } else {
      setEvents((current) => [
        {
          id: `EVT${String(Date.now()).slice(-6)}`,
          ...form,
          status: "Pending",
        },
        ...current,
      ]);
    }

    setShowModal(false);
    setEditingId(null);
    setForm(emptyForm);
    setNotice(editingId ? "Event details updated." : "Event created and sent for approval.");
  };

  const updateStatus = (id, status) => {
    setEvents((current) =>
      current.map((event) => (event.id === id ? { ...event, status } : event))
    );
    setNotice(`Event ${status.toLowerCase()}.`);
  };

  const exportCSV = () => {
    const headers = ["Event ID", "Title", "Category", "Organizer", "Date", "Time", "Venue", "Status"];
    const rows = filteredEvents.map((event) => [
      event.id,
      event.title,
      event.category,
      event.organizer,
      event.date,
      event.time,
      event.venue,
      event.status,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "events.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold theme-text">Events Management</h1>
          <p className="mt-1 text-sm theme-muted">
            Review event requests, manage approvals and maintain the event calendar.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 font-medium text-white transition hover:bg-indigo-700"
        >
          <Plus size={18} />
          Add Event
        </button>
      </div>

      {notice && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-800">
          <span>{notice}</span>
          <button onClick={() => setNotice("")} aria-label="Dismiss notice">
            <X size={16} />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard title="Pending Approval" value={pendingCount} icon={<Hourglass size={22} />} color="bg-amber-100 text-amber-700" />
        <StatCard title="Approved Events" value={approvedCount} icon={<CheckCircle2 size={22} />} color="bg-emerald-100 text-emerald-700" />
        <StatCard title="Rejected Events" value={rejectedCount} icon={<XCircle size={22} />} color="bg-rose-100 text-rose-700" />
      </div>

      <div className="overflow-hidden rounded-2xl border theme-modal-border theme-card">
        <div className="flex flex-col gap-3 border-b theme-modal-border p-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h2 className="font-semibold theme-text">Event Requests</h2>
            <p className="mt-1 text-sm theme-muted">{filteredEvents.length} events found</p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 theme-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search events..."
                className="w-full rounded-xl border theme-modal-border theme-search py-2.5 pl-10 pr-3 outline-none focus:ring-2 focus:ring-indigo-500 sm:w-56"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border theme-modal-border theme-select px-3 py-2.5 outline-none"
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl border theme-modal-border theme-select px-3 py-2.5 outline-none"
            >
              <option value="All">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>

            <button
              onClick={exportCSV}
              className="rounded-xl border theme-modal-border px-4 py-2.5 text-sm font-medium theme-text hover:bg-black/5"
            >
              Export CSV
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="theme-item">
              <tr>
                <th className="px-5 py-4 font-semibold">Event</th>
                <th className="px-5 py-4 font-semibold">Organizer</th>
                <th className="px-5 py-4 font-semibold">Date & Time</th>
                <th className="px-5 py-4 font-semibold">Venue</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y theme-modal-border">
              {filteredEvents.map((event) => (
                <tr key={event.id} className="transition hover:bg-black/[0.025]">
                  <td className="px-5 py-4">
                    <p className="font-semibold theme-text">{event.title}</p>
                    <p className="mt-1 text-xs theme-muted">{event.id} · {event.category}</p>
                  </td>
                  <td className="px-5 py-4 theme-text">{event.organizer}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 theme-text"><CalendarDays size={15} />{event.date}</div>
                    <div className="mt-1 flex items-center gap-2 text-xs theme-muted"><Clock3 size={14} />{event.time}</div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 theme-text"><MapPin size={15} />{event.venue}</div>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[event.status]}`}>
                      {event.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        title="Edit event"
                        onClick={() => openEditModal(event)}
                        className="inline-flex items-center gap-1.5 rounded-lg border theme-modal-border px-3 py-2 text-xs font-semibold theme-text hover:bg-black/5"
                      >
                        <Pencil size={15} />
                        Edit
                      </button>

                      {event.status !== "Approved" && (
                        <button
                          type="button"
                          onClick={() => updateStatus(event.id, "Approved")}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <CheckCircle2 size={15} />
                          Approve
                        </button>
                      )}

                      {event.status !== "Rejected" && (
                        <button
                          type="button"
                          onClick={() => updateStatus(event.id, "Rejected")}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                        >
                          <XCircle size={15} />
                          Reject
                        </button>
                      )}

                      {event.status !== "Pending" && (
                        <button
                          type="button"
                          onClick={() => updateStatus(event.id, "Pending")}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 px-3 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-50"
                        >
                          <RotateCcw size={15} />
                          Reopen
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredEvents.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-5 py-12 text-center theme-muted">
                    No events found. Try another search or filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-xl rounded-2xl border theme-modal-border theme-card p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold theme-text">{editingId ? "Edit Event" : "Add New Event"}</h2>
                <p className="mt-1 text-sm theme-muted">
                  New events are sent for admin approval.
                </p>
              </div>
              <button onClick={() => setShowModal(false)} className="rounded-lg p-2 theme-muted hover:bg-black/5" aria-label="Close modal">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Field label="Event Title">
                <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Enter event title" className="w-full rounded-xl border theme-modal-border theme-search px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500" />
              </Field>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Category">
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-xl border theme-modal-border theme-select px-3 py-3 outline-none">
                    <option>Workshop</option><option>Conference</option><option>Competition</option><option>Seminar</option><option>Cultural</option><option>Sports</option><option>Other</option>
                  </select>
                </Field>
                <Field label="Organizer / Department">
                  <select value={form.organizer} onChange={(e) => setForm({ ...form, organizer: e.target.value })} className="w-full rounded-xl border theme-modal-border theme-select px-3 py-3 outline-none">
                    <option>Computer Science</option><option>Electronics</option><option>Mechanical Engineering</option><option>Mathematics</option><option>Training & Placement</option><option>Student Council</option><option>IEEE Student Branch</option>
                  </select>
                </Field>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Date">
                  <input required type="date" min="2026-01-01" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="w-full rounded-xl border theme-modal-border theme-search px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500" />
                </Field>
                <Field label="Time">
                  <input required type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} className="w-full rounded-xl border theme-modal-border theme-search px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500" />
                </Field>
              </div>

              <Field label="Venue">
                <input required value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} placeholder="e.g. Auditorium" className="w-full rounded-xl border theme-modal-border theme-search px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500" />
              </Field>

              <Field label="Description">
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows="3" placeholder="Short event description" className="w-full rounded-xl border theme-modal-border theme-search px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500" />
              </Field>

              <div className="flex gap-3 pt-3">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 rounded-xl border theme-modal-border px-4 py-3 font-medium theme-text">Cancel</button>
                <button type="submit" className="flex-1 rounded-xl bg-indigo-600 px-4 py-3 font-medium text-white hover:bg-indigo-700">{editingId ? "Save Changes" : "Create Event"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, icon, color }) {
  return (
    <div className="rounded-2xl border theme-modal-border theme-card p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm theme-muted">{title}</p>
          <p className="mt-2 text-3xl font-bold theme-text">{value}</p>
        </div>
        <div className={`rounded-xl p-3 ${color}`}>{icon}</div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium theme-text">{label}</label>
      {children}
    </div>
  );
}
