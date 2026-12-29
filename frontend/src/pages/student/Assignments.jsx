import { useState } from "react";

import {
  ClipboardList,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Search,
  Filter,
  CalendarDays,
  BookOpen,
  Upload,
  X,
  FileText,
  ArrowUpRight,
} from "lucide-react";


const initialAssignments = [
  {
    id: 1,
    title: "CNN Image Classification",
    subject: "Deep Learning",
    description:
      "Implement a Convolutional Neural Network for image classification using a suitable dataset.",
    dueDate: "03 Oct 2026",
    status: "Pending",
    priority: "High",
    marks: 20,
    submittedOn: null,
  },

  {
    id: 2,
    title: "CPU Scheduling Algorithms",
    subject: "Operating Systems",
    description:
      "Implement FCFS, SJF and Round Robin CPU scheduling algorithms and calculate waiting and turnaround time.",
    dueDate: "04 Oct 2026",
    status: "Pending",
    priority: "Medium",
    marks: 15,
    submittedOn: null,
  },

  {
    id: 3,
    title: "Spring Boot REST API",
    subject: "Advanced Java",
    description:
      "Create a REST API using Spring Boot with CRUD operations and database connectivity.",
    dueDate: "05 Oct 2026",
    status: "Pending",
    priority: "Medium",
    marks: 25,
    submittedOn: null,
  },

  {
    id: 4,
    title: "Normalization in DBMS",
    subject: "DBMS",
    description:
      "Solve normalization problems up to BCNF and explain functional dependencies.",
    dueDate: "28 Sep 2026",
    status: "Submitted",
    priority: "Low",
    marks: 10,
    submittedOn: "27 Sep 2026",
  },

  {
    id: 5,
    title: "Binary Search Tree",
    subject: "Data Structures",
    description:
      "Implement insertion, deletion and traversal operations for a Binary Search Tree.",
    dueDate: "25 Sep 2026",
    status: "Submitted",
    priority: "Medium",
    marks: 15,
    submittedOn: "24 Sep 2026",
  },

  {
    id: 6,
    title: "Process Synchronization",
    subject: "Operating Systems",
    description:
      "Explain semaphore, mutex and classical process synchronization problems.",
    dueDate: "20 Sep 2026",
    status: "Overdue",
    priority: "High",
    marks: 10,
    submittedOn: null,
  },
];


function Assignments() {

  const [assignments, setAssignments] =
    useState(initialAssignments);

  const [activeFilter, setActiveFilter] =
    useState("All");

  const [search, setSearch] =
    useState("");

  const [subjectFilter, setSubjectFilter] =
    useState("All Subjects");

  const [selectedAssignment, setSelectedAssignment] =
    useState(null);


  const filters = [
    "All",
    "Pending",
    "Submitted",
    "Overdue",
  ];


  const subjects = [
    "All Subjects",
    ...new Set(
      assignments.map(
        (assignment) => assignment.subject
      )
    ),
  ];


  const filteredAssignments =
    assignments.filter((assignment) => {

      const matchesStatus =
        activeFilter === "All" ||
        assignment.status === activeFilter;


      const matchesSubject =
        subjectFilter === "All Subjects" ||
        assignment.subject === subjectFilter;


      const matchesSearch =
        assignment.title
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        assignment.subject
          .toLowerCase()
          .includes(search.toLowerCase());


      return (
        matchesStatus &&
        matchesSubject &&
        matchesSearch
      );

    });


  const submitAssignment = (id) => {

    setAssignments((current) =>
      current.map((assignment) =>
        assignment.id === id
          ? {
              ...assignment,
              status: "Submitted",
              submittedOn: "Today",
            }
          : assignment
      )
    );


    setSelectedAssignment(null);

  };


  const total =
    assignments.length;


  const pending =
    assignments.filter(
      (a) => a.status === "Pending"
    ).length;


  const submitted =
    assignments.filter(
      (a) => a.status === "Submitted"
    ).length;


  const overdue =
    assignments.filter(
      (a) => a.status === "Overdue"
    ).length;


  return (

    <div className="space-y-6">


      {/* HEADER */}

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">

        <div>

          <p className="theme-muted text-sm">
            Manage your academic work
          </p>

          <h1 className="theme-text text-3xl font-bold mt-1">
            Assignments
          </h1>

          <p className="theme-muted mt-2">
            Track deadlines, submissions and assignment progress.
          </p>

        </div>


        <div className="flex items-center gap-2 text-sm theme-muted">

          <ClipboardList size={19} />

          {pending} assignments pending

        </div>

      </div>



      {/* STAT CARDS */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">


        {/* TOTAL */}

        <div className="theme-card border rounded-2xl p-5">

          <div className="flex items-center justify-between">

            <div>

              <p className="theme-muted text-sm">
                Total
              </p>

              <h2 className="theme-text text-2xl font-bold mt-2">
                {total}
              </h2>

            </div>

            <div className="w-11 h-11 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">

              <ClipboardList size={21} />

            </div>

          </div>

        </div>


        {/* PENDING */}

        <div className="theme-card border rounded-2xl p-5">

          <div className="flex items-center justify-between">

            <div>

              <p className="theme-muted text-sm">
                Pending
              </p>

              <h2 className="text-orange-500 text-2xl font-bold mt-2">
                {pending}
              </h2>

            </div>

            <div className="w-11 h-11 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center">

              <Clock size={21} />

            </div>

          </div>

        </div>


        {/* SUBMITTED */}

        <div className="theme-card border rounded-2xl p-5">

          <div className="flex items-center justify-between">

            <div>

              <p className="theme-muted text-sm">
                Submitted
              </p>

              <h2 className="text-green-500 text-2xl font-bold mt-2">
                {submitted}
              </h2>

            </div>

            <div className="w-11 h-11 rounded-xl bg-green-500/10 text-green-500 flex items-center justify-center">

              <CheckCircle2 size={21} />

            </div>

          </div>

        </div>


        {/* OVERDUE */}

        <div className="theme-card border rounded-2xl p-5">

          <div className="flex items-center justify-between">

            <div>

              <p className="theme-muted text-sm">
                Overdue
              </p>

              <h2 className="text-red-500 text-2xl font-bold mt-2">
                {overdue}
              </h2>

            </div>

            <div className="w-11 h-11 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center">

              <AlertTriangle size={21} />

            </div>

          </div>

        </div>

      </div>



      {/* SEARCH + FILTER */}

      <div className="theme-card border rounded-2xl p-4">

        <div className="flex flex-col lg:flex-row gap-3">


          {/* SEARCH */}

          <div className="relative flex-1">

            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 theme-muted"
            />

            <input
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              placeholder="Search assignments..."
              className="theme-search w-full pl-10 pr-4 py-3 rounded-xl border outline-none text-sm"
            />

          </div>


          {/* SUBJECT */}

          <div className="relative">

            <Filter
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 theme-muted pointer-events-none"
            />

            <select
              value={subjectFilter}
              onChange={(e) =>
                setSubjectFilter(e.target.value)
              }
              className="theme-select pl-10 pr-8 py-3 rounded-xl border outline-none text-sm w-full lg:w-48"
            >

              {subjects.map((subject) => (

                <option
                  key={subject}
                  value={subject}
                >
                  {subject}
                </option>

              ))}

            </select>

          </div>

        </div>



        {/* STATUS FILTERS */}

        <div className="flex gap-2 overflow-x-auto mt-4 pb-1">

          {filters.map((filter) => (

            <button
              key={filter}
              onClick={() =>
                setActiveFilter(filter)
              }
              className={`
                px-4 py-2 rounded-xl text-sm
                font-medium whitespace-nowrap
                transition
                ${
                  activeFilter === filter
                    ? "bg-blue-600 text-white"
                    : "theme-filter"
                }
              `}
            >

              {filter}

            </button>

          ))}

        </div>

      </div>



      {/* ASSIGNMENT LIST */}

      <div className="space-y-4">


        {filteredAssignments.length === 0 ? (

          <div className="theme-card border rounded-2xl p-12 text-center">

            <div className="w-16 h-16 mx-auto rounded-2xl bg-green-500/10 text-green-500 flex items-center justify-center">

              <CheckCircle2 size={30} />

            </div>

            <h3 className="theme-text text-lg font-semibold mt-5">
              No assignments found
            </h3>

            <p className="theme-muted text-sm mt-2">
              Try changing your search or filters.
            </p>

          </div>

        ) : (

          filteredAssignments.map(
            (assignment) => (

              <div
                key={assignment.id}
                className="theme-card border rounded-2xl p-5 hover:shadow-lg transition"
              >

                <div className="flex flex-col lg:flex-row lg:items-center gap-5">


                  {/* ICON */}

                  <div
                    className={`
                      w-12 h-12 shrink-0 rounded-xl
                      flex items-center justify-center
                      ${
                        assignment.status === "Overdue"
                          ? "bg-red-500/10 text-red-500"
                          : assignment.status === "Submitted"
                          ? "bg-green-500/10 text-green-500"
                          : "bg-blue-500/10 text-blue-500"
                      }
                    `}
                  >

                    <FileText size={22} />

                  </div>



                  {/* MAIN INFO */}

                  <div className="flex-1 min-w-0">

                    <div className="flex flex-wrap items-center gap-2">

                      <h3 className="theme-text font-semibold">
                        {assignment.title}
                      </h3>


                      <span
                        className={`
                          text-xs px-2.5 py-1 rounded-full
                          ${
                            assignment.priority === "High"
                              ? "bg-red-500/10 text-red-500"
                              : assignment.priority === "Medium"
                              ? "bg-orange-500/10 text-orange-500"
                              : "bg-green-500/10 text-green-500"
                          }
                        `}
                      >
                        {assignment.priority}
                      </span>

                    </div>


                    <div className="flex flex-wrap items-center gap-4 mt-2">

                      <span className="theme-muted text-xs flex items-center gap-1.5">

                        <BookOpen size={14} />

                        {assignment.subject}

                      </span>


                      <span className="theme-muted text-xs flex items-center gap-1.5">

                        <CalendarDays size={14} />

                        Due: {assignment.dueDate}

                      </span>


                      <span className="theme-muted text-xs">

                        {assignment.marks} Marks

                      </span>

                    </div>


                    <p className="theme-muted text-sm mt-3 line-clamp-2">

                      {assignment.description}

                    </p>

                  </div>



                  {/* STATUS + BUTTON */}

                  <div className="flex lg:flex-col items-center lg:items-end gap-3">


                    <span
                      className={`
                        text-xs font-medium px-3 py-1.5 rounded-full
                        ${
                          assignment.status === "Submitted"
                            ? "bg-green-500/10 text-green-500"
                            : assignment.status === "Overdue"
                            ? "bg-red-500/10 text-red-500"
                            : "bg-orange-500/10 text-orange-500"
                        }
                      `}
                    >

                      {assignment.status}

                    </span>


                    <button
                      onClick={() =>
                        setSelectedAssignment(
                          assignment
                        )
                      }
                      className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition"
                    >

                      View Details

                      <ArrowUpRight size={16} />

                    </button>

                  </div>

                </div>

              </div>

            )
          )

        )}

      </div>



      {/* ASSIGNMENT DETAIL MODAL */}

      {selectedAssignment && (

        <div className="fixed inset-0 z-[200] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">

          <div className="theme-card border rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">


            {/* MODAL HEADER */}

            <div className="flex items-start justify-between p-6 border-b theme-modal-border">

              <div>

                <div className="flex items-center gap-2">

                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">

                    <FileText size={19} />

                  </div>

                  <div>

                    <p className="theme-muted text-xs">
                      {selectedAssignment.subject}
                    </p>

                    <h2 className="theme-text text-xl font-bold">
                      {selectedAssignment.title}
                    </h2>

                  </div>

                </div>

              </div>


              <button
                onClick={() =>
                  setSelectedAssignment(null)
                }
                className="theme-close w-9 h-9 rounded-lg flex items-center justify-center transition"
              >

                <X size={19} />

              </button>

            </div>



            {/* MODAL CONTENT */}

            <div className="p-6 space-y-6">


              {/* DESCRIPTION */}

              <div>

                <h3 className="theme-text font-semibold">
                  Assignment Description
                </h3>

                <p className="theme-muted text-sm leading-6 mt-2">
                  {selectedAssignment.description}
                </p>

              </div>



              {/* DETAILS */}

              <div className="grid sm:grid-cols-3 gap-3">

                <div className="theme-subcard rounded-xl p-4">

                  <p className="theme-muted text-xs">
                    Due Date
                  </p>

                  <p className="theme-text text-sm font-semibold mt-1">
                    {selectedAssignment.dueDate}
                  </p>

                </div>


                <div className="theme-subcard rounded-xl p-4">

                  <p className="theme-muted text-xs">
                    Maximum Marks
                  </p>

                  <p className="theme-text text-sm font-semibold mt-1">
                    {selectedAssignment.marks}
                  </p>

                </div>


                <div className="theme-subcard rounded-xl p-4">

                  <p className="theme-muted text-xs">
                    Priority
                  </p>

                  <p className="theme-text text-sm font-semibold mt-1">
                    {selectedAssignment.priority}
                  </p>

                </div>

              </div>



              {/* SUBMISSION */}

              {selectedAssignment.status ===
              "Submitted" ? (

                <div className="rounded-xl bg-green-500/10 border border-green-500/20 p-4">

                  <div className="flex items-center gap-3">

                    <CheckCircle2
                      size={21}
                      className="text-green-500"
                    />

                    <div>

                      <p className="text-green-500 font-semibold text-sm">
                        Assignment Submitted
                      </p>

                      <p className="text-green-500/80 text-xs mt-1">
                        Submitted on{" "}
                        {selectedAssignment.submittedOn}
                      </p>

                    </div>

                  </div>

                </div>

              ) : (

                <div>

                  <h3 className="theme-text font-semibold mb-3">
                    Submit Assignment
                  </h3>

                  <div className="theme-upload border-2 border-dashed rounded-xl p-7 text-center">

                    <Upload
                      size={27}
                      className="theme-muted mx-auto"
                    />

                    <p className="theme-text text-sm font-medium mt-3">
                      Upload your assignment
                    </p>

                    <p className="theme-muted text-xs mt-1">
                      PDF, DOCX, ZIP up to 10MB
                    </p>

                    <button className="mt-4 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm hover:bg-blue-700 transition">
                      Choose File
                    </button>

                  </div>

                </div>

              )}

            </div>



            {/* MODAL FOOTER */}

            <div className="p-6 border-t theme-modal-border flex justify-end gap-3">

              <button
                onClick={() =>
                  setSelectedAssignment(null)
                }
                className="theme-cancel px-4 py-2.5 rounded-xl text-sm font-medium"
              >
                Close
              </button>


              {selectedAssignment.status !==
                "Submitted" && (

                <button
                  onClick={() =>
                    submitAssignment(
                      selectedAssignment.id
                    )
                  }
                  className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition flex items-center gap-2"
                >

                  <CheckCircle2 size={17} />

                  Submit Assignment

                </button>

              )}

            </div>

          </div>

        </div>

      )}

    </div>

  );
}


export default Assignments;