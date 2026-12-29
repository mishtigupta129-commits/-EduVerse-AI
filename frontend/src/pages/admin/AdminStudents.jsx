import { useMemo, useState } from "react";
import {
  Search,
  Plus,
  Users,
  UserCheck,
  UserX,
  Pencil,
  Trash2,
  X,
  FileText,
  Download,
  Upload,
  Filter,
} from "lucide-react";

const DEPARTMENTS = ["CSE", "ECE", "IT", "Mechanical", "Computer Applications"];
const SEMESTERS = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];
const COURSES = ["B.Tech CSE", "B.Tech ECE", "B.Tech IT", "B.Tech Mechanical", "BCA", "MCA"];

const initialStudents = [
  {
    id: "STU001",
    name: "Rahul Sharma",
    phone: "9876543210",
    personalEmail: "rahul.sharma@example.com",
    collegeEmail: "rahul.sharma@eduverse.edu",
    fatherName: "Rajesh Sharma",
    motherName: "Sunita Sharma",
    fatherPhone: "9876500011",
    motherPhone: "9876500012",
    parentsEmail: "rajesh.sharma@example.com",
    marksheet10: { name: "rahul_10th_marksheet.pdf", dataUrl: "" },
    marksheet12: { name: "rahul_12th_marksheet.pdf", dataUrl: "" },
    attendance: "86%",
    result: "8.2 CGPA",
    mentorName: "Dr. Anjali Verma",
    mentorPhone: "9876500101",
    department: "CSE",
    course: "B.Tech CSE",
    semester: "4th",
    courseRegistration: "Registered",
    grievanceStatus: "No Grievance",
    status: "Active",
  },
  {
    id: "STU002",
    name: "Priya Verma",
    phone: "9876543211",
    personalEmail: "priya.verma@example.com",
    collegeEmail: "priya.verma@eduverse.edu",
    fatherName: "Amit Verma",
    motherName: "Neelam Verma",
    fatherPhone: "9876500021",
    motherPhone: "9876500022",
    parentsEmail: "amit.verma@example.com",
    marksheet10: { name: "priya_10th_marksheet.pdf", dataUrl: "" },
    marksheet12: { name: "priya_12th_marksheet.pdf", dataUrl: "" },
    attendance: "92%",
    result: "9.0 CGPA",
    mentorName: "Dr. Anjali Verma",
    mentorPhone: "9876500101",
    department: "CSE",
    course: "B.Tech CSE",
    semester: "2nd",
    courseRegistration: "Registered",
    grievanceStatus: "In Progress",
    status: "Active",
  },
  {
    id: "STU003",
    name: "Aman Singh",
    phone: "9876543212",
    personalEmail: "aman.singh@example.com",
    collegeEmail: "aman.singh@eduverse.edu",
    fatherName: "Vijay Singh",
    motherName: "Kavita Singh",
    fatherPhone: "9876500031",
    motherPhone: "9876500032",
    parentsEmail: "vijay.singh@example.com",
    marksheet10: { name: "aman_10th_marksheet.pdf", dataUrl: "" },
    marksheet12: { name: "aman_12th_marksheet.pdf", dataUrl: "" },
    attendance: "61%",
    result: "6.1 CGPA",
    mentorName: "Prof. Rohit Mehra",
    mentorPhone: "9876500102",
    department: "ECE",
    course: "B.Tech ECE",
    semester: "6th",
    courseRegistration: "Pending",
    grievanceStatus: "Open",
    status: "Inactive",
  },
  {
    id: "STU004",
    name: "Sneha Gupta",
    phone: "9876543213",
    personalEmail: "sneha.gupta@example.com",
    collegeEmail: "sneha.gupta@eduverse.edu",
    fatherName: "Sanjay Gupta",
    motherName: "Poonam Gupta",
    fatherPhone: "9876500041",
    motherPhone: "9876500042",
    parentsEmail: "sanjay.gupta@example.com",
    marksheet10: { name: "sneha_10th_marksheet.pdf", dataUrl: "" },
    marksheet12: { name: "sneha_12th_marksheet.pdf", dataUrl: "" },
    attendance: "79%",
    result: "7.8 CGPA",
    mentorName: "Prof. Neha Kapoor",
    mentorPhone: "9876500103",
    department: "Computer Applications",
    course: "BCA",
    semester: "3rd",
    courseRegistration: "Registered",
    grievanceStatus: "Resolved",
    status: "Active",
  },
];

const emptyForm = {
  name: "",
  phone: "",
  personalEmail: "",
  collegeEmail: "",
  fatherName: "",
  motherName: "",
  fatherPhone: "",
  motherPhone: "",
  parentsEmail: "",
  marksheet10: { name: "", dataUrl: "" },
  marksheet12: { name: "", dataUrl: "" },
  attendance: "",
  result: "",
  mentorName: "",
  mentorPhone: "",
  department: "CSE",
  course: "B.Tech CSE",
  semester: "1st",
  courseRegistration: "Registered",
  grievanceStatus: "No Grievance",
};

const departmentForCourse = {
  "B.Tech CSE": "CSE",
  "B.Tech ECE": "ECE",
  "B.Tech IT": "IT",
  "B.Tech Mechanical": "Mechanical",
  BCA: "Computer Applications",
  MCA: "Computer Applications",
};

const studentColumns = [
  { label: "Student", key: "name" },
  { label: "Student ID", key: "id" },
  { label: "Phone No.", key: "phone" },
  { label: "Personal Email", key: "personalEmail" },
  { label: "College Email", key: "collegeEmail" },
  { label: "Father Name", key: "fatherName" },
  { label: "Mother Name", key: "motherName" },
  { label: "Father Phone", key: "fatherPhone" },
  { label: "Mother Phone", key: "motherPhone" },
  { label: "Parents Email", key: "parentsEmail" },
  { label: "10th Marksheet", key: "marksheet10" },
  { label: "12th Marksheet", key: "marksheet12" },
  { label: "Attendance", key: "attendance" },
  { label: "Result", key: "result" },
  { label: "Mentor Name", key: "mentorName" },
  { label: "Mentor Phone", key: "mentorPhone" },
  { label: "Department", key: "department" },
  { label: "Course Name", key: "course" },
  { label: "Semester", key: "semester" },
  { label: "Course Registration", key: "courseRegistration" },
  { label: "Grievance Status", key: "grievanceStatus" },
  { label: "Status", key: "status" },
];

export default function AdminStudents() {
  const [students, setStudents] = useState(initialStudents);
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const filtersSelected = Boolean(departmentFilter && semesterFilter);

  const scopedStudents = useMemo(() => {
    if (!filtersSelected) return [];
    return students.filter((student) => {
      const matchesDepartment =
        departmentFilter === "ALL" || student.department === departmentFilter;
      const matchesSemester =
        semesterFilter === "ALL" || student.semester === semesterFilter;
      return matchesDepartment && matchesSemester;
    });
  }, [students, departmentFilter, semesterFilter, filtersSelected]);

  const filteredStudents = useMemo(() => {
    if (!filtersSelected) return [];
    const query = search.trim().toLowerCase();
    return scopedStudents.filter((student) => {
      const searchable = [
        student.name,
        student.id,
        student.phone,
        student.personalEmail,
        student.collegeEmail,
        student.fatherName,
        student.motherName,
        student.fatherPhone,
        student.motherPhone,
        student.parentsEmail,
        student.marksheet10?.name,
        student.marksheet12?.name,
        student.attendance,
        student.result,
        student.mentorName,
        student.mentorPhone,
        student.department,
        student.course,
        student.semester,
        student.courseRegistration,
        student.grievanceStatus,
        student.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      const matchesSearch = !query || searchable.includes(query);
      const matchesStatus = statusFilter === "All" || student.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [scopedStudents, search, statusFilter, filtersSelected]);

  const activeCount = scopedStudents.filter((student) => student.status === "Active").length;
  const inactiveCount = scopedStudents.length - activeCount;

  const openAddModal = () => {
    setEditingId(null);
    setForm({ ...emptyForm, marksheet10: { ...emptyForm.marksheet10 }, marksheet12: { ...emptyForm.marksheet12 } });
    setShowModal(true);
  };

  const openEditModal = (student) => {
    setEditingId(student.id);
    setForm({
      ...emptyForm,
      ...student,
      marksheet10: { name: "", dataUrl: "", ...(student.marksheet10 || {}) },
      marksheet12: { name: "", dataUrl: "", ...(student.marksheet12 || {}) },
    });
    setShowModal(true);
  };

  const handleFileUpload = (field, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((current) => ({
        ...current,
        [field]: { name: file.name, dataUrl: String(reader.result || "") },
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.name.trim()) return;

    if (editingId) {
      setStudents((current) =>
        current.map((student) => (student.id === editingId ? { ...student, ...form } : student))
      );
    } else {
      const newStudent = {
        id: `STU${String(Date.now()).slice(-6)}`,
        ...form,
        status: "Active",
      };
      setStudents((current) => [newStudent, ...current]);
      setDepartmentFilter(form.department || "ALL");
      setSemesterFilter(form.semester || "ALL");
      setSearch("");
      setStatusFilter("All");
    }

    setShowModal(false);
    setForm(emptyForm);
    setEditingId(null);
  };

  const toggleStatus = (id) => {
    setStudents((current) =>
      current.map((student) =>
        student.id === id
          ? { ...student, status: student.status === "Active" ? "Inactive" : "Active" }
          : student
      )
    );
  };

  const deleteStudent = (id) => {
    if (window.confirm("Are you sure you want to delete this student?")) {
      setStudents((current) => current.filter((student) => student.id !== id));
    }
  };

  const exportCSV = () => {
    if (!filtersSelected) return;
    const headers = [...studentColumns.map((column) => column.label)];
    const rows = filteredStudents.map((student) =>
      studentColumns.map((column) => {
        const value = student[column.key];
        if (column.key === "marksheet10" || column.key === "marksheet12") return value?.name || "";
        return value ?? "";
      })
    );
    const csv = [headers, ...rows]
      .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "eduverse-students.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const clearFilters = () => {
    setDepartmentFilter("");
    setSemesterFilter("");
    setSearch("");
    setStatusFilter("All");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold theme-text">Student Management</h1>
          <p className="mt-1 text-sm theme-muted">
            Manage student records, academic details, registration and grievance status.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 font-medium text-white transition hover:bg-indigo-700"
        >
          <Plus size={18} /> Add Student
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard title="Selected Students" value={filtersSelected ? scopedStudents.length : "—"} icon={<Users size={22} />} color="bg-indigo-100 text-indigo-700" />
        <StatCard title="Active Students" value={filtersSelected ? activeCount : "—"} icon={<UserCheck size={22} />} color="bg-emerald-100 text-emerald-700" />
        <StatCard title="Inactive Students" value={filtersSelected ? inactiveCount : "—"} icon={<UserX size={22} />} color="bg-rose-100 text-rose-700" />
      </div>

      <div className="overflow-hidden rounded-2xl border theme-modal-border theme-card">
        <div className="flex flex-col gap-4 border-b theme-modal-border p-4">
          <div className="flex items-center gap-2">
            <Filter size={18} className="theme-muted" />
            <div>
              <h2 className="font-semibold theme-text">Filter Students</h2>
              <p className="mt-1 text-sm theme-muted">
                Select both department and semester to display student records.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[minmax(180px,1fr)_minmax(180px,1fr)_minmax(220px,1.2fr)_minmax(130px,auto)_auto]">
            <select
              aria-label="Filter by department"
              value={departmentFilter}
              onChange={(event) => setDepartmentFilter(event.target.value)}
              className="rounded-xl border theme-modal-border theme-select px-3 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Select Department</option>
              {DEPARTMENTS.map((department) => <option key={department} value={department}>{department}</option>)}
              <option value="ALL">All Departments</option>
            </select>

            <select
              aria-label="Filter by semester"
              value={semesterFilter}
              onChange={(event) => setSemesterFilter(event.target.value)}
              className="rounded-xl border theme-modal-border theme-select px-3 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Select Semester</option>
              {SEMESTERS.map((semester) => <option key={semester} value={semester}>{semester} Semester</option>)}
              <option value="ALL">All Semesters</option>
            </select>

            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 theme-muted" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                disabled={!filtersSelected}
                placeholder={filtersSelected ? "Search any student detail..." : "Select department and semester first"}
                className="w-full rounded-xl border theme-modal-border theme-search py-2.5 pl-10 pr-3 outline-none focus:ring-2 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>

            <select
              aria-label="Filter by student status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              disabled={!filtersSelected}
              className="rounded-xl border theme-modal-border theme-select px-3 py-2.5 outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

            <div className="flex gap-2">
              <button onClick={clearFilters} className="rounded-xl border theme-modal-border px-3 py-2.5 text-sm font-medium theme-text hover:bg-black/5">
                Reset
              </button>
              <button
                onClick={exportCSV}
                disabled={!filtersSelected}
                className="flex items-center justify-center gap-2 rounded-xl border theme-modal-border px-4 py-2.5 text-sm font-medium theme-text hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Download size={16} /> Export CSV
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-semibold theme-text">All Students</h2>
          <p className="text-sm theme-muted">
            {filtersSelected ? `${filteredStudents.length} student${filteredStudents.length === 1 ? "" : "s"} found` : "No student records shown until both filters are selected"}
          </p>
        </div>

        {!filtersSelected ? (
          <div className="border-t theme-modal-border px-6 py-16 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-500">
              <Filter size={26} />
            </div>
            <h3 className="font-semibold theme-text">Choose Department and Semester</h3>
            <p className="mx-auto mt-2 max-w-lg text-sm theme-muted">
              Student details will appear here after you select both filters. Choose “All Departments” and “All Semesters” to view every student.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto border-t theme-modal-border">
            <table className="w-full min-w-[2600px] text-left text-sm">
              <thead className="theme-item">
                <tr>
                  {studentColumns.map((column) => <th key={column.key} className="whitespace-nowrap px-4 py-4 font-semibold">{column.label}</th>)}
                  <th className="sticky right-0 z-10 whitespace-nowrap px-4 py-4 text-right font-semibold theme-item">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y theme-modal-border">
                {filteredStudents.map((student) => (
                  <tr key={student.id} className="transition hover:bg-black/[0.025]">
                    <td className="whitespace-nowrap px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                          {student.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}
                        </div>
                        <span className="font-semibold theme-text">{student.name}</span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 theme-muted">{student.id}</td>
                    <td className="whitespace-nowrap px-4 py-4 theme-text">{student.phone || "—"}</td>
                    <td className="whitespace-nowrap px-4 py-4 theme-text">{student.personalEmail || "—"}</td>
                    <td className="whitespace-nowrap px-4 py-4 theme-text">{student.collegeEmail || "—"}</td>
                    <td className="whitespace-nowrap px-4 py-4 theme-text">{student.fatherName || "—"}</td>
                    <td className="whitespace-nowrap px-4 py-4 theme-text">{student.motherName || "—"}</td>
                    <td className="whitespace-nowrap px-4 py-4 theme-text">{student.fatherPhone || "—"}</td>
                    <td className="whitespace-nowrap px-4 py-4 theme-text">{student.motherPhone || "—"}</td>
                    <td className="whitespace-nowrap px-4 py-4 theme-text">{student.parentsEmail || "—"}</td>
                    <td className="whitespace-nowrap px-4 py-4"><MarksheetCell file={student.marksheet10} /></td>
                    <td className="whitespace-nowrap px-4 py-4"><MarksheetCell file={student.marksheet12} /></td>
                    <td className="whitespace-nowrap px-4 py-4 theme-text">{student.attendance || "—"}</td>
                    <td className="whitespace-nowrap px-4 py-4 theme-text">{student.result || "—"}</td>
                    <td className="whitespace-nowrap px-4 py-4 theme-text">{student.mentorName || "—"}</td>
                    <td className="whitespace-nowrap px-4 py-4 theme-text">{student.mentorPhone || "—"}</td>
                    <td className="whitespace-nowrap px-4 py-4 theme-text">{student.department}</td>
                    <td className="whitespace-nowrap px-4 py-4 theme-text">{student.course}</td>
                    <td className="whitespace-nowrap px-4 py-4 theme-text">{student.semester}</td>
                    <td className="whitespace-nowrap px-4 py-4"><StatusPill value={student.courseRegistration} kind="registration" /></td>
                    <td className="whitespace-nowrap px-4 py-4"><StatusPill value={student.grievanceStatus} kind="grievance" /></td>
                    <td className="whitespace-nowrap px-4 py-4"><StatusPill value={student.status} kind="status" /></td>
                    <td className="sticky right-0 z-10 whitespace-nowrap px-4 py-4 theme-card">
                      <div className="flex items-center justify-end gap-1">
                        <button title="Edit student" aria-label={`Edit ${student.name}`} onClick={() => openEditModal(student)} className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-50"><Pencil size={17} /></button>
                        <button title={student.status === "Active" ? "Deactivate student" : "Activate student"} aria-label={student.status === "Active" ? "Deactivate student" : "Activate student"} onClick={() => toggleStatus(student.id)} className="rounded-lg p-2 text-amber-600 hover:bg-amber-50">{student.status === "Active" ? <UserX size={17} /> : <UserCheck size={17} />}</button>
                        <button title="Delete student" aria-label={`Delete ${student.name}`} onClick={() => deleteStudent(student.id)} className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"><Trash2 size={17} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredStudents.length === 0 && (
                  <tr><td colSpan={studentColumns.length + 1} className="px-5 py-12 text-center theme-muted">No students found for the selected filters. Try another search or filter.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl border theme-modal-border theme-card p-5 shadow-2xl sm:p-6">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold theme-text">{editingId ? "Edit Student Details" : "Add New Student"}</h2>
                <p className="mt-1 text-sm theme-muted">Enter student, parent, academic and registration information.</p>
              </div>
              <button onClick={() => setShowModal(false)} className="rounded-lg p-2 theme-muted hover:bg-black/5" aria-label="Close modal"><X size={20} /></button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <FormSection title="Student Information">
                <FormField label="Full Name"><input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Enter full name" className={inputClass} /></FormField>
                <FormField label="Phone Number"><input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="Student phone number" className={inputClass} /></FormField>
                <FormField label="Personal Email"><input type="email" value={form.personalEmail} onChange={(event) => setForm({ ...form, personalEmail: event.target.value })} placeholder="student.personal@example.com" className={inputClass} /></FormField>
                <FormField label="College Email"><input type="email" value={form.collegeEmail} onChange={(event) => setForm({ ...form, collegeEmail: event.target.value })} placeholder="student@college.edu" className={inputClass} /></FormField>
              </FormSection>

              <FormSection title="Parent / Guardian Details">
                <FormField label="Father Name"><input value={form.fatherName} onChange={(event) => setForm({ ...form, fatherName: event.target.value })} className={inputClass} /></FormField>
                <FormField label="Mother Name"><input value={form.motherName} onChange={(event) => setForm({ ...form, motherName: event.target.value })} className={inputClass} /></FormField>
                <FormField label="Father Phone Number"><input value={form.fatherPhone} onChange={(event) => setForm({ ...form, fatherPhone: event.target.value })} className={inputClass} /></FormField>
                <FormField label="Mother Phone Number"><input value={form.motherPhone} onChange={(event) => setForm({ ...form, motherPhone: event.target.value })} className={inputClass} /></FormField>
                <FormField label="Parents Email ID"><input type="email" value={form.parentsEmail} onChange={(event) => setForm({ ...form, parentsEmail: event.target.value })} placeholder="parent@example.com" className={inputClass} /></FormField>
              </FormSection>

              <FormSection title="Academic Details">
                <FormField label="Department"><select value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })} className={inputClass}>{DEPARTMENTS.map((department) => <option key={department}>{department}</option>)}</select></FormField>
                <FormField label="Course Name"><select value={form.course} onChange={(event) => setForm({ ...form, course: event.target.value, department: departmentForCourse[event.target.value] || form.department })} className={inputClass}>{COURSES.map((course) => <option key={course}>{course}</option>)}</select></FormField>
                <FormField label="Semester"><select value={form.semester} onChange={(event) => setForm({ ...form, semester: event.target.value })} className={inputClass}>{SEMESTERS.map((semester) => <option key={semester}>{semester}</option>)}</select></FormField>
                <FormField label="Attendance"><input value={form.attendance} onChange={(event) => setForm({ ...form, attendance: event.target.value })} placeholder="e.g. 86%" className={inputClass} /></FormField>
                <FormField label="Result / CGPA"><input value={form.result} onChange={(event) => setForm({ ...form, result: event.target.value })} placeholder="e.g. 8.2 CGPA" className={inputClass} /></FormField>
                <FormField label="Mentor Name"><input value={form.mentorName} onChange={(event) => setForm({ ...form, mentorName: event.target.value })} className={inputClass} /></FormField>
                <FormField label="Mentor Phone Number"><input value={form.mentorPhone} onChange={(event) => setForm({ ...form, mentorPhone: event.target.value })} className={inputClass} /></FormField>
              </FormSection>

              <FormSection title="Marksheet Documents">
                <FileField label="10th Marksheet" file={form.marksheet10} onChange={(file) => handleFileUpload("marksheet10", file)} />
                <FileField label="12th Marksheet" file={form.marksheet12} onChange={(file) => handleFileUpload("marksheet12", file)} />
              </FormSection>

              <FormSection title="Registration & Grievance">
                <FormField label="Course Registration"><select value={form.courseRegistration} onChange={(event) => setForm({ ...form, courseRegistration: event.target.value })} className={inputClass}><option>Registered</option><option>Pending</option><option>Rejected</option></select></FormField>
                <FormField label="Grievance Status"><select value={form.grievanceStatus} onChange={(event) => setForm({ ...form, grievanceStatus: event.target.value })} className={inputClass}><option>No Grievance</option><option>Open</option><option>In Progress</option><option>Resolved</option></select></FormField>
              </FormSection>

              <div className="flex flex-col-reverse gap-3 border-t theme-modal-border pt-5 sm:flex-row sm:justify-end">
                <button type="button" onClick={() => setShowModal(false)} className="rounded-xl border theme-modal-border px-5 py-3 font-medium theme-text">Cancel</button>
                <button type="submit" className="rounded-xl bg-indigo-600 px-5 py-3 font-medium text-white hover:bg-indigo-700">{editingId ? "Save Changes" : "Add Student"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const inputClass = "w-full rounded-xl border theme-modal-border theme-select px-3 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500";

function StatCard({ title, value, icon, color }) {
  return (
    <div className="rounded-2xl border theme-modal-border theme-card p-5">
      <div className="flex items-center justify-between">
        <div><p className="text-sm theme-muted">{title}</p><p className="mt-2 text-3xl font-bold theme-text">{value}</p></div>
        <div className={`rounded-xl p-3 ${color}`}>{icon}</div>
      </div>
    </div>
  );
}

function FormSection({ title, children }) {
  return (
    <section className="rounded-2xl border theme-modal-border p-4">
      <h3 className="mb-4 font-semibold theme-text">{title}</h3>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">{children}</div>
    </section>
  );
}

function FormField({ label, children }) {
  return <div><label className="mb-2 block text-sm font-medium theme-text">{label}</label>{children}</div>;
}

function FileField({ label, file, onChange }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium theme-text">{label}</label>
      <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed theme-modal-border px-3 py-3 hover:border-indigo-500">
        <Upload size={18} className="shrink-0 theme-muted" />
        <span className="min-w-0 flex-1 truncate text-sm theme-muted">{file?.name || "Choose PDF or image file"}</span>
        <input type="file" accept=".pdf,.png,.jpg,.jpeg" className="hidden" onChange={(event) => onChange(event.target.files?.[0])} />
      </label>
      <p className="mt-1 text-xs theme-muted">Accepted: PDF, PNG, JPG, JPEG</p>
    </div>
  );
}

function MarksheetCell({ file }) {
  if (!file?.name) return <span className="theme-muted">Not uploaded</span>;
  if (file.dataUrl) {
    return <a href={file.dataUrl} download={file.name} className="inline-flex max-w-[180px] items-center gap-2 text-indigo-500 hover:underline" title={file.name}><FileText size={16} className="shrink-0" /><span className="truncate">{file.name}</span></a>;
  }
  return <span className="inline-flex max-w-[180px] items-center gap-2 theme-muted" title={file.name}><FileText size={16} className="shrink-0" /><span className="truncate">{file.name} (demo)</span></span>;
}

function StatusPill({ value, kind }) {
  let classes = "bg-slate-500/10 text-slate-500";
  if (kind === "status") classes = value === "Active" ? "bg-emerald-500/15 text-emerald-500" : "bg-rose-500/15 text-rose-500";
  if (kind === "registration") {
    if (value === "Registered") classes = "bg-emerald-500/15 text-emerald-500";
    else if (value === "Pending") classes = "bg-amber-500/15 text-amber-500";
    else classes = "bg-rose-500/15 text-rose-500";
  }
  if (kind === "grievance") {
    if (value === "No Grievance" || value === "Resolved") classes = "bg-emerald-500/15 text-emerald-500";
    else if (value === "In Progress") classes = "bg-amber-500/15 text-amber-500";
    else classes = "bg-rose-500/15 text-rose-500";
  }
  return <span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${classes}`}>{value || "—"}</span>;
}
