import { useMemo, useState } from "react";
import {
  Search,
  Plus,
  BookOpen,
  BookCheck,
  Archive,
  Pencil,
  ArchiveRestore,
  X,
  Users,
} from "lucide-react";

const initialCourses = [
  {
    id: "CRS001",
    code: "CSE204",
    name: "Data Structures & Algorithms",
    department: "Computer Science",
    faculty: "Dr. Ananya Mehta",
    semester: "4th",
    credits: 4,
    status: "Active",
  },
  {
    id: "CRS002",
    code: "CSE210",
    name: "Database Management Systems",
    department: "Computer Science",
    faculty: "Prof. Arjun Malhotra",
    semester: "4th",
    credits: 3,
    status: "Active",
  },
  {
    id: "CRS003",
    code: "ECE202",
    name: "Digital Electronics",
    department: "Electronics",
    faculty: "Prof. Rohan Kapoor",
    semester: "2nd",
    credits: 4,
    status: "Active",
  },
  {
    id: "CRS004",
    code: "MAT301",
    name: "Applied Mathematics III",
    department: "Mathematics",
    faculty: "Dr. Neha Sharma",
    semester: "3rd",
    credits: 3,
    status: "Archived",
  },
];

const emptyForm = {
  code: "",
  name: "",
  department: "Computer Science",
  faculty: "",
  semester: "1st",
  credits: 3,
};

export default function AdminCourses() {
  const [courses, setCourses] = useState(initialCourses);
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [semesterFilter, setSemesterFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const departments = useMemo(
    () => [...new Set(courses.map((course) => course.department))],
    [courses]
  );

  const filteredCourses = courses.filter((course) => {
    const term = search.toLowerCase();
    const matchesSearch =
      course.code.toLowerCase().includes(term) ||
      course.name.toLowerCase().includes(term) ||
      course.department.toLowerCase().includes(term) ||
      course.faculty.toLowerCase().includes(term);

    const matchesDepartment =
      departmentFilter === "All" || course.department === departmentFilter;
    const matchesSemester =
      semesterFilter === "All" || course.semester === semesterFilter;
    const matchesStatus = statusFilter === "All" || course.status === statusFilter;

    return matchesSearch && matchesDepartment && matchesSemester && matchesStatus;
  });

  const activeCount = courses.filter((course) => course.status === "Active").length;
  const archivedCount = courses.length - activeCount;

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (course) => {
    setEditingId(course.id);
    setForm({
      code: course.code,
      name: course.name,
      department: course.department,
      faculty: course.faculty,
      semester: course.semester,
      credits: course.credits,
    });
    setShowModal(true);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const normalizedCode = form.code.trim().toUpperCase();
    const duplicateCode = courses.some(
      (course) =>
        course.id !== editingId &&
        course.code.trim().toUpperCase() === normalizedCode &&
        course.department === form.department
    );

    if (duplicateCode) {
      window.alert(
        "This course code already exists in this department. Please use a different code."
      );
      return;
    }

    const cleanedForm = {
      ...form,
      code: normalizedCode,
      name: form.name.trim(),
      faculty: form.faculty.trim(),
      credits: Number(form.credits),
    };

    if (editingId) {
      setCourses((current) =>
        current.map((course) =>
          course.id === editingId ? { ...course, ...cleanedForm } : course
        )
      );
    } else {
      setCourses((current) => [
        {
          id: `CRS${String(Date.now()).slice(-6)}`,
          ...cleanedForm,
          status: "Active",
        },
        ...current,
      ]);
    }

    setShowModal(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const toggleArchive = (id) => {
    setCourses((current) =>
      current.map((course) =>
        course.id === id
          ? {
              ...course,
              status: course.status === "Active" ? "Archived" : "Active",
            }
          : course
      )
    );
  };

  const exportCSV = () => {
    const headers = [
      "Course Code",
      "Course Name",
      "Department",
      "Faculty",
      "Semester",
      "Credits",
      "Status",
    ];
    const rows = filteredCourses.map((course) => [
      course.code,
      course.name,
      course.department,
      course.faculty,
      course.semester,
      course.credits,
      course.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "courses.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold theme-text">Course Management</h1>
          <p className="mt-1 text-sm theme-muted">
            Manage course catalogue, faculty assignments and course status.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 font-medium text-white transition hover:bg-indigo-700"
        >
          <Plus size={18} />
          Add Course
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Courses"
          value={courses.length}
          icon={<BookOpen size={22} />}
          color="bg-indigo-100 text-indigo-700"
        />
        <StatCard
          title="Active Courses"
          value={activeCount}
          icon={<BookCheck size={22} />}
          color="bg-emerald-100 text-emerald-700"
        />
        <StatCard
          title="Archived Courses"
          value={archivedCount}
          icon={<Archive size={22} />}
          color="bg-amber-100 text-amber-700"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border theme-modal-border theme-card">
        <div className="flex flex-col gap-3 border-b theme-modal-border p-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h2 className="font-semibold theme-text">Course Catalogue</h2>
            <p className="mt-1 text-sm theme-muted">
              {filteredCourses.length} courses found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 theme-muted"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search courses..."
                className="w-full rounded-xl border theme-modal-border theme-search py-2.5 pl-10 pr-3 outline-none focus:ring-2 focus:ring-indigo-500 sm:w-56"
              />
            </div>

            <select
              value={departmentFilter}
              onChange={(event) => setDepartmentFilter(event.target.value)}
              className="rounded-xl border theme-modal-border theme-select px-3 py-2.5 outline-none"
            >
              <option value="All">All Departments</option>
              {departments.map((department) => (
                <option key={department} value={department}>
                  {department}
                </option>
              ))}
            </select>

            <select
              value={semesterFilter}
              onChange={(event) => setSemesterFilter(event.target.value)}
              className="rounded-xl border theme-modal-border theme-select px-3 py-2.5 outline-none"
            >
              <option value="All">All Semesters</option>
              {["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"].map((semester) => (
                <option key={semester} value={semester}>{semester} Semester</option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-xl border theme-modal-border theme-select px-3 py-2.5 outline-none"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Archived">Archived</option>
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
          <table className="w-full min-w-[1000px] text-left text-sm">
            <thead className="theme-item">
              <tr>
                <th className="px-5 py-4 font-semibold">Course</th>
                <th className="px-5 py-4 font-semibold">Department</th>
                <th className="px-5 py-4 font-semibold">Faculty</th>
                <th className="px-5 py-4 font-semibold">Semester</th>
                <th className="px-5 py-4 font-semibold">Credits</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y theme-modal-border">
              {filteredCourses.map((course) => (
                <tr key={course.id} className="transition hover:bg-black/[0.025]">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                        <BookOpen size={19} />
                      </div>
                      <div>
                        <p className="font-semibold theme-text">{course.name}</p>
                        <p className="mt-1 text-xs theme-muted">
                          {course.code} · {course.id}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 theme-text">{course.department}</td>
                  <td className="px-5 py-4 theme-text">{course.faculty || "Not assigned"}</td>
                  <td className="px-5 py-4 theme-text">{course.semester}</td>
                  <td className="px-5 py-4 theme-text">{course.credits}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        course.status === "Active"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {course.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        title="Edit course"
                        onClick={() => openEditModal(course)}
                        className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-50"
                      >
                        <Pencil size={17} />
                      </button>
                      <button
                        title={course.status === "Active" ? "Archive course" : "Restore course"}
                        onClick={() => toggleArchive(course.id)}
                        className="rounded-lg p-2 text-amber-600 hover:bg-amber-50"
                      >
                        {course.status === "Active" ? (
                          <Archive size={17} />
                        ) : (
                          <ArchiveRestore size={17} />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredCourses.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-5 py-12 text-center theme-muted">
                    No courses found. Try changing filters or add a course.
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
                  {editingId ? "Edit Course" : "Add New Course"}
                </h2>
                <p className="mt-1 text-sm theme-muted">
                  Enter the course and academic details.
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
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="Course Code">
                  <input
                    required
                    value={form.code}
                    onChange={(event) => setForm({ ...form, code: event.target.value })}
                    placeholder="e.g. CSE305"
                    className="w-full rounded-xl border theme-modal-border theme-search px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </FormField>
                <FormField label="Credits">
                  <input
                    required
                    type="number"
                    min="1"
                    max="10"
                    value={form.credits}
                    onChange={(event) => setForm({ ...form, credits: event.target.value })}
                    className="w-full rounded-xl border theme-modal-border theme-search px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </FormField>
              </div>

              <FormField label="Course Name">
                <input
                  required
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  placeholder="Enter course name"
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

              <FormField label="Assigned Faculty">
                <input
                  value={form.faculty}
                  onChange={(event) => setForm({ ...form, faculty: event.target.value })}
                  placeholder="Enter faculty name"
                  className="w-full rounded-xl border theme-modal-border theme-search px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </FormField>

              <FormField label="Semester">
                <select
                  value={form.semester}
                  onChange={(event) => setForm({ ...form, semester: event.target.value })}
                  className="w-full rounded-xl border theme-modal-border theme-select px-3 py-3 outline-none"
                >
                  {["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"].map((semester) => (
                    <option key={semester}>{semester}</option>
                  ))}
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
                  {editingId ? "Save Changes" : "Add Course"}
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
