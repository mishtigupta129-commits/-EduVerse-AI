import { useState } from "react";

import {
  Brain,
  Sparkles,
  Target,
  Clock,
  BookOpen,
  PlayCircle,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  CalendarDays,
  Lightbulb,
  ChevronRight,
  Flame,
  X,
} from "lucide-react";


const recommendationsData = [
  {
    id: 1,
    type: "priority",
    subject: "Deep Learning",
    title: "Revise CNN Fundamentals",
    description:
      "Your current performance in Deep Learning is 68%. Focus on CNN architecture, convolution, pooling and backpropagation.",
    reason: "Performance below target",
    priority: "High",
    time: "60 min",
    progress: 0,
    icon: Brain,
  },

  {
    id: 2,
    type: "practice",
    subject: "Operating Systems",
    title: "Practice CPU Scheduling",
    description:
      "Your OS score is 76%. Practice FCFS, SJF, Priority Scheduling and Round Robin to improve problem-solving accuracy.",
    reason: "Score can be improved",
    priority: "Medium",
    time: "45 min",
    progress: 0,
    icon: Target,
  },

  {
    id: 3,
    type: "revision",
    subject: "DBMS",
    title: "Revise Transactions & Concurrency",
    description:
      "Review transactions, serializability, locks and concurrency control before your next assessment.",
    reason: "Upcoming academic topic",
    priority: "Medium",
    time: "40 min",
    progress: 0,
    icon: BookOpen,
  },

  {
    id: 4,
    type: "strength",
    subject: "Data Structures",
    title: "Maintain Your Strong Performance",
    description:
      "You are currently scoring 88% in Data Structures. Continue practicing advanced tree and graph problems.",
    reason: "Strong subject",
    priority: "Low",
    time: "30 min",
    progress: 0,
    icon: TrendingUp,
  },
];


const studyPlan = [
  {
    time: "09:00 AM",
    duration: "60 min",
    subject: "Deep Learning",
    task: "CNN Fundamentals",
    type: "High Priority",
  },
  {
    time: "11:00 AM",
    duration: "45 min",
    subject: "Operating Systems",
    task: "CPU Scheduling Problems",
    type: "Practice",
  },
  {
    time: "02:00 PM",
    duration: "40 min",
    subject: "DBMS",
    task: "Transactions & Concurrency",
    type: "Revision",
  },
  {
    time: "05:00 PM",
    duration: "30 min",
    subject: "Data Structures",
    task: "Tree & Graph Practice",
    type: "Maintain",
  },
];


function Recommendations() {

  const [recommendations, setRecommendations] =
    useState(recommendationsData);

  const [completed, setCompleted] =
    useState([]);

  const [selectedRecommendation, setSelectedRecommendation] =
    useState(null);

  const [activeTab, setActiveTab] =
    useState("All");


  const tabs = [
    "All",
    "Priority",
    "Practice",
    "Revision",
    "Strength",
  ];


  const filteredRecommendations =
    recommendations.filter((recommendation) => {

      if (activeTab === "All") {
        return true;
      }

      if (activeTab === "Priority") {
        return recommendation.type === "priority";
      }

      if (activeTab === "Practice") {
        return recommendation.type === "practice";
      }

      if (activeTab === "Revision") {
        return recommendation.type === "revision";
      }

      if (activeTab === "Strength") {
        return recommendation.type === "strength";
      }

      return true;
    });


  const markComplete = (id) => {

    setCompleted((current) => {

      if (current.includes(id)) {
        return current.filter(
          (item) => item !== id
        );
      }

      return [...current, id];

    });

  };


  const completedCount =
    completed.length;


  const totalRecommendations =
    recommendations.length;


  const progressPercentage =
    Math.round(
      (completedCount /
        totalRecommendations) *
        100
    );


  return (

    <div className="space-y-6">


      {/* HEADER */}

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">

        <div>

          <div className="flex items-center gap-2">

            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">

              <Brain size={21} />

            </div>

            <span className="text-blue-500 text-sm font-medium">
              EduVerse AI
            </span>

          </div>


          <h1 className="theme-text text-3xl font-bold mt-3">
            AI Recommendations
          </h1>

          <p className="theme-muted mt-2">
            Personalized academic guidance based on your performance,
            attendance and learning progress.
          </p>

        </div>


        {/* AI STATUS */}

        <div className="theme-card border rounded-2xl px-5 py-4 flex items-center gap-3">

          <div className="relative">

            <div className="w-11 h-11 rounded-xl bg-green-500/10 text-green-500 flex items-center justify-center">

              <Sparkles size={21} />

            </div>

            <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-slate-900" />

          </div>


          <div>

            <p className="theme-text text-sm font-semibold">
              AI Analysis Active
            </p>

            <p className="theme-muted text-xs mt-1">
              Updated today
            </p>

          </div>

        </div>

      </div>



      {/* AI SUMMARY */}

      <div className="rounded-2xl p-6 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 text-white">

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">


          <div className="max-w-2xl">

            <div className="flex items-center gap-2 text-blue-100 text-sm">

              <Sparkles size={17} />

              Today's AI Insight

            </div>


            <h2 className="text-2xl sm:text-3xl font-bold mt-3">
              Focus on Deep Learning today.
            </h2>


            <p className="text-blue-100 text-sm leading-6 mt-3">

              Your current Deep Learning score is 68%, which is
              currently your lowest subject score. Spending focused
              study time on CNN fundamentals can help improve your
              overall academic performance.

            </p>


            <button
              onClick={() =>
                setSelectedRecommendation(
                  recommendations[0]
                )
              }
              className="mt-5 bg-white text-blue-700 px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-50 transition flex items-center gap-2"
            >

              Start Recommended Task

              <ChevronRight size={17} />

            </button>

          </div>


          <div className="shrink-0">

            <div className="w-32 h-32 rounded-full border-8 border-white/20 flex items-center justify-center">

              <div className="text-center">

                <p className="text-3xl font-bold">
                  68%
                </p>

                <p className="text-xs text-blue-100">
                  Deep Learning
                </p>

              </div>

            </div>

          </div>

        </div>

      </div>



      {/* OVERVIEW CARDS */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">


        <div className="theme-card border rounded-2xl p-5">

          <div className="flex items-center justify-between">

            <div>

              <p className="theme-muted text-sm">
                AI Recommendations
              </p>

              <p className="theme-text text-2xl font-bold mt-2">
                {totalRecommendations}
              </p>

            </div>

            <div className="w-11 h-11 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">

              <Brain size={21} />

            </div>

          </div>

        </div>


        <div className="theme-card border rounded-2xl p-5">

          <div className="flex items-center justify-between">

            <div>

              <p className="theme-muted text-sm">
                Completed
              </p>

              <p className="text-green-500 text-2xl font-bold mt-2">
                {completedCount}
              </p>

            </div>

            <div className="w-11 h-11 rounded-xl bg-green-500/10 text-green-500 flex items-center justify-center">

              <CheckCircle2 size={21} />

            </div>

          </div>

        </div>


        <div className="theme-card border rounded-2xl p-5">

          <div className="flex items-center justify-between">

            <div>

              <p className="theme-muted text-sm">
                Study Time
              </p>

              <p className="theme-text text-2xl font-bold mt-2">
                2h 55m
              </p>

            </div>

            <div className="w-11 h-11 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center">

              <Clock size={21} />

            </div>

          </div>

        </div>


        <div className="theme-card border rounded-2xl p-5">

          <div className="flex items-center justify-between">

            <div>

              <p className="theme-muted text-sm">
                AI Progress
              </p>

              <p className="text-blue-500 text-2xl font-bold mt-2">
                {progressPercentage}%
              </p>

            </div>

            <div className="w-11 h-11 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">

              <Target size={21} />

            </div>

          </div>

        </div>

      </div>



      {/* TODAY'S STUDY PLAN */}

      <div className="theme-card border rounded-2xl p-5">

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">

          <div>

            <h2 className="theme-text text-lg font-semibold">
              Today's AI Study Plan
            </h2>

            <p className="theme-muted text-sm mt-1">
              A personalized schedule generated from your academic data.
            </p>

          </div>


          <div className="flex items-center gap-2 text-orange-500 text-sm">

            <Flame size={17} />

            7 day streak

          </div>

        </div>


        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">

          {studyPlan.map((item, index) => (

            <div
              key={index}
              className="theme-subcard border rounded-xl p-4"
            >

              <div className="flex items-center justify-between">

                <span className="text-blue-500 text-xs font-semibold">
                  {item.time}
                </span>

                <span className="theme-muted text-xs">
                  {item.duration}
                </span>

              </div>


              <h3 className="theme-text font-semibold text-sm mt-4">
                {item.subject}
              </h3>


              <p className="theme-muted text-xs mt-1">
                {item.task}
              </p>


              <span className="inline-block mt-4 text-[11px] px-2 py-1 rounded-lg bg-blue-500/10 text-blue-500">
                {item.type}
              </span>

            </div>

          ))}

        </div>

      </div>



      {/* RECOMMENDATION FILTER */}

      <div className="theme-card border rounded-2xl p-3">

        <div className="flex items-center gap-2 mb-3 px-2">

          <Lightbulb
            size={17}
            className="theme-muted"
          />

          <span className="theme-muted text-sm">
            Recommendation type
          </span>

        </div>


        <div className="flex gap-2 overflow-x-auto pb-1">

          {tabs.map((tab) => (

            <button
              key={tab}
              onClick={() =>
                setActiveTab(tab)
              }
              className={`
                whitespace-nowrap
                px-4
                py-2
                rounded-xl
                text-sm
                font-medium
                transition
                ${
                  activeTab === tab
                    ? "bg-blue-600 text-white"
                    : "theme-filter"
                }
              `}
            >

              {tab}

            </button>

          ))}

        </div>

      </div>



      {/* RECOMMENDATIONS */}

      <div>

        <div className="flex items-center justify-between mb-4">

          <div>

            <h2 className="theme-text text-xl font-semibold">
              Personalized Recommendations
            </h2>

            <p className="theme-muted text-sm mt-1">
              Based on your latest academic activity.
            </p>

          </div>

        </div>


        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

          {filteredRecommendations.map(
            (recommendation) => {

              const Icon =
                recommendation.icon;

              const isCompleted =
                completed.includes(
                  recommendation.id
                );


              return (

                <div
                  key={recommendation.id}
                  className={`
                    theme-card
                    border
                    rounded-2xl
                    p-5
                    transition
                    ${
                      isCompleted
                        ? "opacity-70"
                        : "hover:shadow-lg"
                    }
                  `}
                >

                  <div className="flex gap-4">


                    {/* ICON */}

                    <div
                      className={`
                        w-12
                        h-12
                        shrink-0
                        rounded-xl
                        flex
                        items-center
                        justify-center
                        ${
                          recommendation.priority === "High"
                            ? "bg-red-500/10 text-red-500"
                            : recommendation.priority === "Medium"
                            ? "bg-orange-500/10 text-orange-500"
                            : "bg-green-500/10 text-green-500"
                        }
                      `}
                    >

                      <Icon size={22} />

                    </div>


                    {/* CONTENT */}

                    <div className="flex-1 min-w-0">

                      <div className="flex flex-wrap items-center gap-2">

                        <span className="theme-muted text-xs">
                          {recommendation.subject}
                        </span>


                        <span
                          className={`
                            text-[11px]
                            px-2
                            py-1
                            rounded-full
                            ${
                              recommendation.priority === "High"
                                ? "bg-red-500/10 text-red-500"
                                : recommendation.priority === "Medium"
                                ? "bg-orange-500/10 text-orange-500"
                                : "bg-green-500/10 text-green-500"
                            }
                          `}
                        >
                          {recommendation.priority}
                        </span>

                      </div>


                      <h3
                        className={`
                          theme-text
                          font-semibold
                          mt-2
                          ${
                            isCompleted
                              ? "line-through"
                              : ""
                          }
                        `}
                      >
                        {recommendation.title}
                      </h3>


                      <p className="theme-muted text-sm leading-6 mt-2">
                        {recommendation.description}
                      </p>


                      <div className="flex flex-wrap items-center gap-3 mt-4">

                        <span className="theme-muted text-xs flex items-center gap-1.5">

                          <Clock size={14} />

                          {recommendation.time}

                        </span>


                        <span className="theme-muted text-xs">

                          • {recommendation.reason}

                        </span>

                      </div>


                      <div className="flex items-center gap-2 mt-5">

                        <button
                          onClick={() =>
                            setSelectedRecommendation(
                              recommendation
                            )
                          }
                          className="flex-1 px-3 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition flex items-center justify-center gap-2"
                        >

                          View Recommendation

                          <ChevronRight size={16} />

                        </button>


                        <button
                          onClick={() =>
                            markComplete(
                              recommendation.id
                            )
                          }
                          className={`
                            px-3
                            py-2.5
                            rounded-xl
                            text-sm
                            font-medium
                            transition
                            ${
                              isCompleted
                                ? "bg-green-500/10 text-green-500"
                                : "theme-action"
                            }
                          `}
                        >

                          {isCompleted ? (
                            <CheckCircle2
                              size={18}
                            />
                          ) : (
                            <CheckCircle2
                              size={18}
                            />
                          )}

                        </button>

                      </div>

                    </div>

                  </div>

                </div>

              );

            }
          )}

        </div>

      </div>



      {/* PERFORMANCE INSIGHT */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">


        {/* WEAK AREA */}

        <div className="theme-card border rounded-2xl p-5">

          <div className="flex items-center gap-3">

            <div className="w-10 h-10 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center">

              <AlertTriangle size={20} />

            </div>

            <div>

              <h2 className="theme-text font-semibold">
                Areas Needing Attention
              </h2>

              <p className="theme-muted text-xs mt-1">
                AI detected these areas from your performance.
              </p>

            </div>

          </div>


          <div className="space-y-4 mt-5">


            <div>

              <div className="flex justify-between mb-2">

                <span className="theme-text text-sm">
                  Deep Learning
                </span>

                <span className="text-red-500 text-sm font-semibold">
                  68%
                </span>

              </div>


              <div className="h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">

                <div
                  className="h-full bg-red-500 rounded-full"
                  style={{ width: "68%" }}
                />

              </div>

            </div>


            <div>

              <div className="flex justify-between mb-2">

                <span className="theme-text text-sm">
                  Operating Systems
                </span>

                <span className="text-orange-500 text-sm font-semibold">
                  76%
                </span>

              </div>


              <div className="h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">

                <div
                  className="h-full bg-orange-500 rounded-full"
                  style={{ width: "76%" }}
                />

              </div>

            </div>

          </div>

        </div>



        {/* GOAL */}

        <div className="theme-card border rounded-2xl p-5">

          <div className="flex items-center gap-3">

            <div className="w-10 h-10 rounded-xl bg-green-500/10 text-green-500 flex items-center justify-center">

              <Target size={20} />

            </div>

            <div>

              <h2 className="theme-text font-semibold">
                AI Improvement Goal
              </h2>

              <p className="theme-muted text-xs mt-1">
                Your suggested target for this month.
              </p>

            </div>

          </div>


          <div className="mt-6">

            <div className="flex justify-between">

              <span className="theme-muted text-sm">
                Deep Learning
              </span>

              <span className="theme-text text-sm font-semibold">
                68% → 78%
              </span>

            </div>


            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-full mt-3 overflow-hidden">

              <div
                className="h-full bg-green-500 rounded-full"
                style={{ width: "68%" }}
              />

            </div>


            <p className="theme-muted text-xs mt-3">

              Complete the recommended study tasks
              to work toward your target.

            </p>

          </div>

        </div>

      </div>



      {/* RECOMMENDATION MODAL */}

      {selectedRecommendation && (

        <div className="fixed inset-0 z-[200] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">

          <div className="theme-card border rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">


            {/* MODAL HEADER */}

            <div className="p-6 border-b theme-modal-border flex items-start justify-between">

              <div className="flex gap-3">

                <div className="w-11 h-11 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">

                  <Brain size={21} />

                </div>

                <div>

                  <p className="theme-muted text-xs">
                    AI Recommendation
                  </p>

                  <h2 className="theme-text text-xl font-bold mt-1">
                    {selectedRecommendation.title}
                  </h2>

                </div>

              </div>


              <button
                onClick={() =>
                  setSelectedRecommendation(
                    null
                  )
                }
                className="theme-close w-9 h-9 rounded-lg flex items-center justify-center"
              >

                <X size={19} />

              </button>

            </div>


            {/* MODAL CONTENT */}

            <div className="p-6 space-y-5">


              <div>

                <p className="theme-muted text-sm leading-6">

                  {selectedRecommendation.description}

                </p>

              </div>


              <div className="grid grid-cols-2 gap-3">

                <div className="theme-subcard rounded-xl p-4">

                  <p className="theme-muted text-xs">
                    Subject
                  </p>

                  <p className="theme-text text-sm font-semibold mt-1">
                    {selectedRecommendation.subject}
                  </p>

                </div>


                <div className="theme-subcard rounded-xl p-4">

                  <p className="theme-muted text-xs">
                    Suggested Time
                  </p>

                  <p className="theme-text text-sm font-semibold mt-1">
                    {selectedRecommendation.time}
                  </p>

                </div>

              </div>


              <div className="rounded-xl bg-blue-500/10 border border-blue-500/20 p-4">

                <div className="flex gap-3">

                  <Lightbulb
                    size={20}
                    className="text-blue-500 mt-0.5"
                  />

                  <div>

                    <p className="text-blue-500 text-sm font-semibold">
                      Why AI recommends this
                    </p>

                    <p className="text-blue-500/80 text-xs leading-5 mt-1">
                      {selectedRecommendation.reason}.
                      This recommendation is based on your
                      recent academic performance and learning
                      activity.
                    </p>

                  </div>

                </div>

              </div>


              <div>

                <p className="theme-text text-sm font-semibold mb-3">
                  Suggested approach
                </p>

                <div className="space-y-2">

                  <div className="flex gap-2 theme-muted text-sm">

                    <CheckCircle2
                      size={16}
                      className="text-green-500 mt-0.5"
                    />

                    Review the core concepts.

                  </div>


                  <div className="flex gap-2 theme-muted text-sm">

                    <CheckCircle2
                      size={16}
                      className="text-green-500 mt-0.5"
                    />

                    Practice relevant questions.

                  </div>


                  <div className="flex gap-2 theme-muted text-sm">

                    <CheckCircle2
                      size={16}
                      className="text-green-500 mt-0.5"
                    />

                    Test yourself after revision.

                  </div>

                </div>

              </div>

            </div>


            {/* FOOTER */}

            <div className="p-6 border-t theme-modal-border flex justify-end gap-3">

              <button
                onClick={() =>
                  setSelectedRecommendation(
                    null
                  )
                }
                className="theme-cancel px-4 py-2.5 rounded-xl text-sm"
              >
                Close
              </button>


              <button
                onClick={() => {

                  markComplete(
                    selectedRecommendation.id
                  );

                  setSelectedRecommendation(
                    null
                  );

                }}
                className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition flex items-center gap-2"
              >

                <CheckCircle2 size={17} />

                Mark Complete

              </button>

            </div>

          </div>

        </div>

      )}

    </div>

  );
}


export default Recommendations;