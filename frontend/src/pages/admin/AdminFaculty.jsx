import { useState } from "react";
import {
  Search,
  Plus,
  Users,
  UserCheck,
  UserX,
  Pencil,
  Trash2,
  X,
  GraduationCap,
} from "lucide-react";

const initialFaculty = [
  {
    id: "FAC001",
    name: "Dr. Ananya Mehta",
    email: "ananya.mehta@eduverse.ai",
    department: "Computer Science",
    designation: "Associate Professor",
    status: "Active",
  },
  {
    id: "FAC002",
    name: "Prof. Rohan Kapoor",
    email: "rohan.kapoor@eduverse.ai",
    department: "Electronics",
    designation: "Assistant Professor",
    status: "Active",
  },
  {
    id: "FAC003",
    name: "Dr. Neha Sharma",
    email: "neha.sharma@eduverse.ai",
    department: "Mathematics",
    designation: "Professor",
    status: "Inactive",
  },
  {
    id: "FAC004",
    name: "Prof. Arjun Malhotra",
    email: "arjun.malhotra@eduverse.ai",
    department: "Computer Science",
    designation: "Assistant Professor",
    status: "Active",
  },
];

const emptyForm = {
  name: "",
  email: "",
  department: "Computer Science",
  designation: "Assistant Professor",
};

export default function AdminFaculty() {
  const [faculty, setFaculty] = useState(initialFaculty);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const filteredFaculty = faculty.filter((member) => {
    const term = search.toLowerCase();
    const matchesSearch =
      member.name.toLowerCase().includes(term) ||
      member.email.toLowerCase().includes(term) ||
      member.id.toLowerCase().includes(term) ||
      member.department.toLowerCase().includes(term) ||
      member.designation.toLowerCase().includes(term);

    const matchesStatus =
      statusFilter === "All" || member.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const activeCount = faculty.filter((member) => member.status === "Active").length;
  const inactiveCount = faculty.length - activeCount;

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (member) => {
    setEditingId(member.id);
    setForm({
      name: member.name,
      email: member.email,
      department: member.department,
      designation: member.designation,
    });
    setShowModal(true);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (editingId) {
      setFaculty((current) =>
        current.map((member) =>
          member.id === editingId ? { ...member, ...form } : member
        )
      );
    } else {
      setFaculty((current) => [
        {
          id: `FAC${String(Date.now()).slice(-6)}`,
          ...form,
          status: "Active",
        },
        ...current,
      ]);
    }

    setShowModal(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const toggleStatus = (id) => {
    setFaculty((current) =>
      current.map((member) =>
        member.id === id
          ? {
              ...member,
              status: member.status === "Active" ? "Inactive" : "Active",
            }
          : member
      )
    );
  };

  const deleteFaculty = (id) => {
    if (window.confirm("Are you sure you want to delete this faculty member?")) {
      setFaculty((current) => current.filter((member) => member.id !== id));
    }
  };

  const exportCSV = () => {
    const headers = ["Faculty ID", "Name", "Email", "Department", "Designation", "Status"];
    const rows = filteredFaculty.map((member) => [
      member.id,
      member.name,
      member.email,
      member.department,
      member.designation,
      member.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "faculty.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold theme-text">Faculty Management</h1>
          <p className="mt-1 text-sm theme-muted">
            Manage faculty profiles, departments and account status.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 font-medium text-white transition hover:bg-indigo-700"
        >
          <Plus size={18} />
          Add Faculty
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Faculty"
          value={faculty.length}
          icon={<GraduationCap size={22} />}
          color="bg-indigo-100 text-indigo-700"
        />
        <StatCard
          title="Active Faculty"
          value={activeCount}
          icon={<UserCheck size={22} />}
          color="bg-emerald-100 text-emerald-700"
        />
        <StatCard
          title="Inactive Faculty"
          value={inactiveCount}
          icon={<UserX size={22} />}
          color="bg-rose-100 text-rose-700"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border theme-modal-border theme-card">
        <div className="flex flex-col gap-3 border-b theme-modal-border p-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-semibold theme-text">All Faculty</h2>
            <p className="mt-1 text-sm theme-muted">
              {filteredFaculty.length} faculty members found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 theme-muted"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search faculty..."
                className="w-full rounded-xl border theme-modal-border theme-search py-2.5 pl-10 pr-3 outline-none focus:ring-2 focus:ring-indigo-500 sm:w-64"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-xl border theme-modal-border theme-select px-3 py-2.5 outline-none"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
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
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="theme-item">
              <tr>
                <th className="px-5 py-4 font-semibold">Faculty Member</th>
                <th className="px-5 py-4 font-semibold">Faculty ID</th>
                <th className="px-5 py-4 font-semibold">Department</th>
                <th className="px-5 py-4 font-semibold">Designation</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y theme-modal-border">
              {filteredFaculty.map((member) => (
                <tr key={member.id} className="transition hover:bg-black/[0.025]">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                        {member.name
                          .split(" ")
                          .filter((part) => !["Dr.", "Prof."].includes(part))
                          .map((part) => part[0])
                          .join("")
                          .slice(0, 2)}
                      </div>
                      <div>
                        <p className="font-semibold theme-text">{member.name}</p>
                        <p className="mt-1 text-xs theme-muted">{member.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 theme-muted">{member.id}</td>
                  <td className="px-5 py-4 theme-text">{member.department}</td>
                  <td className="px-5 py-4 theme-text">{member.designation}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        member.status === "Active"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-rose-100 text-rose-700"
                      }`}
                    >
                      {member.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        title="Edit faculty"
                        onClick={() => openEditModal(member)}
                        className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-50"
                      >
                        <Pencil size={17} />
                      </button>
                      <button
                        title={member.status === "Active" ? "Deactivate faculty" : "Activate faculty"}
                        onClick={() => toggleStatus(member.id)}
                        className="rounded-lg p-2 text-amber-600 hover:bg-amber-50"
                      >
                        {member.status === "Active" ? <UserX size={17} /> : <UserCheck size={17} />}
                      </button>
                      <button
                        title="Delete faculty"
                        onClick={() => deleteFaculty(member.id)}
                        className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredFaculty.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-5 py-12 text-center theme-muted">
                    No faculty found. Try another search or add a faculty member.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border theme-modal-border theme-card p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold theme-text">
                  {editingId ? "Edit Faculty" : "Add New Faculty"}
                </h2>
                <p className="mt-1 text-sm theme-muted">
                  Enter the faculty member's details.
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 theme-muted hover:bg-black/5"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <FormField label="Full Name">
                <input
                  required
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  placeholder="e.g. Dr. Aditi Sharma"
                  className="w-full rounded-xl border theme-modal-border theme-search px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </FormField>

              <FormField label="Email Address">
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                  placeholder="faculty@example.com"
                  className="w-full rounded-xl border theme-modal-border theme-search px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </FormField>

              <FormField label="Department">
                <select
                  value={form.department}
                  onChange={(event) => setForm({ ...form, department: event.target.value })}
                  className="w-full rounded-xl border theme-modal-border theme-select px-3 py-3 outline-none"
                >
                  <option>Computer Science</option>
                  <option>Electronics</option>
                  <option>Mechanical Engineering</option>
                  <option>Mathematics</option>
                  <option>Physics</option>
                  <option>Management</option>
                </select>
              </FormField>

              <FormField label="Designation">
                <select
                  value={form.designation}
                  onChange={(event) => setForm({ ...form, designation: event.target.value })}
                  className="w-full rounded-xl border theme-modal-border theme-select px-3 py-3 outline-none"
                >
                  <option>Professor</option>
                  <option>Associate Professor</option>
                  <option>Assistant Professor</option>
                  <option>Lecturer</option>
                </select>
              </FormField>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 rounded-xl border theme-modal-border px-4 py-3 font-medium theme-text"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-indigo-600 px-4 py-3 font-medium text-white hover:bg-indigo-700"
                >
                  {editingId ? "Save Changes" : "Add Faculty"}
                </button>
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

function FormField({ label, children }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium theme-text">{label}</label>
      {children}
    </div>
  );
}
