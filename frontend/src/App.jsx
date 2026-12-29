
import StudentProfile from "./StudentProfile";
import FacultyProfile from "./FacultyProfile";
import PortalRail from "./PortalRail";
import {useEffect as useRegistryEffect} from "react";
import {AccountContext, initials} from "./EduAccount";
import {

  BrowserRouter,

  Routes,

  Route,

  Navigate,
  NavLink,
  Link,
  useParams,
} from "react-router-dom";

import {

  GraduationCap,

  Brain,

  BarChart3,

  ShieldCheck,

  Users,

  ArrowRight,

  BookOpen,

  Sparkles,

  Eye,

  EyeOff,
  LayoutDashboard,
  CalendarCheck,
  ClipboardList,
  Bell,
  UserRound,
  Menu,
  X,
  Sun,
  Moon,
  ChevronRight,
} from "lucide-react";

import { useState, useEffect } from "react";

// ===============================

// STUDENT PAGES

// ===============================

import StudentDashboard from "./StudentHome";

import EduProgress from "./EduProgress";

import Attendance from "./pages/student/Attendance";

import AssignmentRegister from "./AssignmentRegister";

import Recommendations from "./StudyPlan";

import EduLibrary from "./Library";

import Central,{NoticeBell} from "./Central";

// ===============================

// STUDENT COMPONENTS

// ===============================

import Sidebar from "./components/Sidebar";

import Topbar from "./components/Topbar";

import Chatbot from "./components/Chatbot";

// ===============================

// ADMIN

// ===============================

import AdminDashboard from "./OfficeHome";
import AdminStudents from "./StudentDirectory";
import AdminFaculty from "./FacultyDirectory";
import AdminCourses from "./CourseDirectory";
import CampusEvents from "./CampusEvents";
import AdminReports from "./AcademicReports";
import AdminSettings from "./pages/admin/AdminSettings";

import AdminSidebar from "./components/AdminSidebar";

import AdminTopbar from "./components/AdminTopbar";
import FacultyDashboard from "./FacultyHome";
import FacultyAttendance from "./pages/faculty/FacultyAttendance";


// =====================================================

// APP

// =====================================================

import {erp} from "./erp"
async function signOut(){
 try{await erp('/logout',{})}finally{sessionStorage.removeItem('evtoken');location.replace('/login')}
}
function Guard({role,children}){
 const [user,setUser]=useState(null)
 const [error,setError]=useState(false)
 useEffect(()=>{
 let live=true
 erp('/me').then(u=>{if(live)setUser(u)}).catch(()=>{if(live)setError(true)})
 return ()=>{live=false}
 },[])
 if(error)return <a href="/login">Reconnect to ERP and sign in</a>
 if(!user)return <p>Checking account…</p>
 if(user.role!==role)return <Navigate to="/login" replace/>
 return role==="Student"?<AccountContext.Provider value={user}><StudentShell user={user}>{children}</StudentShell></AccountContext.Provider>:<AccountContext.Provider value={user}><FacultyShell user={user}>{children}</FacultyShell></AccountContext.Provider>
}
function App() {

  return (

    <BrowserRouter>

      <Routes>
<Route path="/student/profile" element={<StudentLayout><StudentProfile/></StudentLayout>}/>
        <Route path="/faculty/profile" element={<FacultyLayout><FacultyProfile/></FacultyLayout>}/>
<Route path="/student/events" element={<StudentLayout><CampusEvents/></StudentLayout>}/>
<Route path="/faculty/events" element={<FacultyLayout><CampusEvents/></FacultyLayout>}/>
<Route path="/faculty/notifications" element={<FacultyLayout><Central/></FacultyLayout>}/>
<Route path="/admin/notifications" element={<AdminLayout><Central/></AdminLayout>}/>

        {/* =========================

            HOME

        ========================== */}

        <Route

          path="/"

          element={<Login />}

        />

        {/* =========================

            LOGIN

        ========================== */}

        <Route

          path="/login"

          element={<Login />}

        />

        {/* =========================

            STUDENT

        ========================== */}

        <Route

          path="/student/dashboard"

          element={

            <StudentLayout>

              <StudentDashboard />

            </StudentLayout>

          }

        />

        <Route

          path="/student/performance"

          element={

            <StudentLayout>

              <EduProgress/>

            </StudentLayout>

          }

        />

        <Route

          path="/student/attendance"

          element={

            <StudentLayout>

              <Attendance />

            </StudentLayout>

          }

        />

        <Route

          path="/student/assignments"

          element={

            <StudentLayout>

              <AssignmentRegister />

            </StudentLayout>

          }

        />

        <Route

          path="/student/recommendations"

          element={

            <StudentLayout>

              <><Recommendations/><EduLibrary compact/></>

            </StudentLayout>

          }

        />

        <Route

          path="/student/resources"

          element={

            <StudentLayout>

              <EduLibrary/>

            </StudentLayout>

          }

        />

        <Route

          path="/student/notifications"

          element={

            <StudentLayout>

              <Central/>

            </StudentLayout>

          }

        />

        {/* =========================
            FACULTY
        ========================== */}
        <Route
          path="/faculty/dashboard"
          element={
            <FacultyLayout>
              <FacultyDashboard />
            </FacultyLayout>
          }
        />
        <Route
          path="/faculty/attendance"
          element={
            <FacultyLayout>
              <FacultyAttendance />
            </FacultyLayout>
          }
        />
        <Route path="/faculty/resources" element={<FacultyLayout><EduLibrary/></FacultyLayout>}/>
<Route path="/admin/resources" element={<AdminLayout><EduLibrary admin/></AdminLayout>}/>
<Route
          path="/faculty/assignments"
          element={
            <FacultyLayout>
              <AssignmentRegister faculty />
            </FacultyLayout>
          }
        />
        <Route path="/faculty/performance" element={<FacultyLayout><EduProgress/></FacultyLayout>}/>
        <Route
          path="/faculty/:module"
          element={
            <FacultyLayout>
              <FacultyModulePage />
            </FacultyLayout>
          }
        />

        {/* =========================

            ADMIN

        ========================== */}

        <Route

          path="/admin/dashboard"

          element={

            <AdminLayout>

              <><AdminDashboard/></>

            </AdminLayout>

          }

        />

        {/* =========================

            WRONG URL

        ========================== */}

                <Route
          path="/admin/students"
          element={
            <AdminLayout>
              <AdminStudents />
            </AdminLayout>
          }
        />

        <Route
          path="/admin/faculty"
          element={
            <AdminLayout>
              <AdminFaculty />
            </AdminLayout>
          }
        />

        <Route
          path="/admin/courses"
          element={
            <AdminLayout>
              <AdminCourses />
            </AdminLayout>
          }
        />

        <Route
          path="/admin/events"
          element={
            <AdminLayout>
              <CampusEvents/>
            </AdminLayout>
          }
        />

        <Route
          path="/admin/reports"
          element={
            <AdminLayout>
              <AdminReports />
            </AdminLayout>
          }
        />

        <Route
          path="/admin/settings"
          element={
            <AdminLayout>
              <AdminSettings />
            </AdminLayout>
          }
        />

<Route

          path="*"

          element={

            <Navigate

              to="/"

              replace

            />

          }

        />

      </Routes>

    </BrowserRouter>

  );

}

// =====================================================

// HOME PAGE

// =====================================================

function Home() {

  return (

    <div className="min-h-screen bg-slate-950 text-white overflow-hidden">

      {/* =========================

          NAVBAR

      ========================== */}

      <nav className="border-b border-slate-800/70 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">

        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

          {/* Logo */}

          <a

            href="/"

            className="flex items-center gap-3"

          >

            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">

              <GraduationCap size={23} />

            </div>

            <div>

              <h1 className="font-bold text-xl">

                Edu

                <span className="text-blue-400">

                  Verse

                </span>{" "}

                <span className="text-purple-400">

                  AI

                </span>

              </h1>

              <p className="text-[10px] text-slate-500">

                Academic Intelligence Platform

              </p>

            </div>

          </a>

          {/* Login */}

          <a

            href="/login"

            className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 transition font-medium"

          >

            Login

          </a>

        </div>

      </nav>

      {/* =========================

          HERO

      ========================== */}

      <section className="relative">

        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-blue-600/10 rounded-full blur-3xl" />

        <div className="max-w-7xl mx-auto px-6 pt-24 pb-20 relative z-10">

          <div className="max-w-4xl mx-auto text-center">

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-300 text-sm mb-7">

              <Sparkles size={16} />

              AI-Powered Academic Intelligence

            </div>

            <h2 className="text-5xl md:text-7xl font-bold tracking-tight leading-tight">

              Smarter Learning.

              <br />

              <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">

                Better Decisions.

              </span>

            </h2>

            <p className="mt-7 text-lg md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">

              EduVerse AI brings students, faculty and administrators

              together through intelligent analytics, personalized learning

              and data-driven academic insights.

            </p>

            <div className="flex flex-col sm:flex-row justify-center gap-4 mt-9">

              <a

                href="/login"

                className="px-7 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 transition font-semibold flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20"

              >

                Get Started

                <ArrowRight size={19} />

              </a>

              <button

                onClick={() =>

                  document

                    .getElementById("features")

                    ?.scrollIntoView({

                      behavior: "smooth",

                    })

                }

                className="px-7 py-3.5 rounded-xl border border-slate-700 hover:bg-slate-900 transition font-semibold"

              >

                Explore Features

              </button>

            </div>

          </div>

        </div>

      </section>

      {/* =========================

          FEATURES

      ========================== */}

      <section

        id="features"

        className="border-t border-slate-800 py-24"

      >

        <div className="max-w-7xl mx-auto px-6">

          <div className="text-center mb-14">

            <p className="text-blue-400 font-medium mb-3">

              CORE FEATURES

            </p>

            <h2 className="text-4xl font-bold">

              One Platform. Multiple Possibilities.

            </h2>

            <p className="text-slate-400 mt-4 max-w-2xl mx-auto">

              A unified academic ecosystem designed for

              students, faculty and administrators.

            </p>

          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

            <FeatureCard

              icon={<BarChart3 />}

              title="Performance Analytics"

              text="Track subject-wise performance, marks, grades and academic progress through interactive analytics."

            />

            <FeatureCard

              icon={<Brain />}

              title="AI Performance Prediction"

              text="Predict future academic performance and identify potential risks using machine learning."

            />

            <FeatureCard

              icon={<BookOpen />}

              title="Personalized Learning"

              text="Get study resources and recommendations based on your academic performance."

            />

            <FeatureCard

              icon={<Users />}

              title="Student Monitoring"

              text="Faculty can monitor attendance, assignments and class performance."

            />

            <FeatureCard

              icon={<ShieldCheck />}

              title="Secure & Role-Based"

              text="Students, faculty and administrators get access based on their roles."

            />

            <FeatureCard

              icon={<Sparkles />}

              title="AI Academic Assistant"

              text="Interact with an intelligent academic chatbot for queries and study guidance."

            />

          </div>

        </div>

      </section>

      {/* =========================

          FOOTER

      ========================== */}

      <footer className="border-t border-slate-800 py-8">

        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between gap-4 text-sm text-slate-500">

          <p>

            © 2026 EduVerse AI

          </p>

          <p>

            Intelligent Teaching • Learning Analytics • Student Success

          </p>

        </div>

      </footer>

    </div>

  );

}

// =====================================================

// LOGIN PAGE

// =====================================================

function Login() {

  const [role, setRole] =

    useState("Student");

  const [showPassword, setShowPassword] =

    useState(false);

  const [email, setEmail] =

    useState("");

  const [password, setPassword] =

    useState("");

  const [loginError, setLoginError] =

    useState("");

  // =========================

  // LOGIN HANDLER

  // =========================

  const [remember,rememberID]=useState(true)
  const [recent,showRecent]=useState(null)
  const key='ev.recent.v1.'+role
  function historyIDs(){
    try{
      const list=JSON.parse(localStorage.getItem(key)||'[]')
      return Array.isArray(list)?list.filter(x=>typeof x==='string'&&x.includes('@')):[]
    }catch{return []}
  }
  function storeIDs(ids){
    try{
      if(ids.length)localStorage.setItem(key,JSON.stringify(ids))
      else localStorage.removeItem(key)
    }catch{}
  }
  function onSuccess(){
    if(!remember)return
    const id=email.trim()
    storeIDs([id,...historyIDs().filter(x=>x.toLowerCase()!==id.toLowerCase())])
  }
  const handleLogin = async (e) => {

    e.preventDefault();

    setLoginError("");

    if(role==="Student"||role==="Faculty"){
      try{
        const result=await erp('/login',{role,email,password})
        sessionStorage.setItem('evtoken',result.token)
        if(result.token && result.user?.role===role)onSuccess()
        location.assign("/"+result.user.role.toLowerCase()+"/dashboard")
      }catch(e){setLoginError(e.message)}
      return
    }
    sessionStorage.removeItem('evtoken')
    // ADMIN LOGIN

    if(role==="Admin"){
 try{
 const registryLogin=await erp('/registry',{action:'login',email,password})
 sessionStorage.setItem('evtoken',registryLogin.token)
 if(registryLogin.token)onSuccess()
 location.assign('/admin/dashboard')
 }catch(err){setLoginError(err.message)}
 }

  };

 const [busy,lock]=useState(false)
 const [help,helpOpen]=useState(false)
 return <div className="evDirect"><style>{".evDirect *{box-sizing:border-box}.evDirect{margin:0;color:#f7f9ff;font:14px system-ui;background:radial-gradient(ellipse at 27% 63%,#142565 0,transparent 41%),radial-gradient(ellipse at 85% 0,#141636,transparent 53%),#04091b}.evDirect main{margin:auto;max-width:1550px;min-height:100svh;display:grid;align-items:center;grid-template-columns:1fr min(42vw,455px);gap:7vw;padding:25px 7vw}.evDirect header,.evDirect nav,.evDirect button,.evDirect .field,.evDirect footer,.evDirect label{display:flex;align-items:center;gap:10px}.evDirect header{font-size:26px;font-weight:780;letter-spacing:-1px}.evDirect header i{padding:9px;border-radius:13px;background:linear-gradient(135deg,#227eff,#653bfd);display:flex}.evDirect svg{width:19px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linejoin:round;stroke-linecap:round}.evDirect header svg{width:28px}.evDirect span{color:#72b5ff}.evDirect em{font-style:normal;color:#b69aff}.evDirect h1{font-weight:700;font-size:clamp(38px,4.2vw,68px);line-height:1.09;letter-spacing:-2px;margin:34px 0 0}.evDirect h1 b{background:linear-gradient(95deg,#63cfff,#709eff,#c697ff);color:transparent;background-clip:text}.evDirect #art{display:block;width:100%;max-height:clamp(250px,48vh,420px);stroke:none;overflow:visible}.evDirect section{border:1px solid #2a3856;background:#10192ef5;border-radius:25px;padding:clamp(24px,3vw,42px);box-shadow:0 30px 80px #0004}.evDirect h2{font-weight:700;font-size:32px;letter-spacing:-1px;margin:0}.evDirect p{color:#acbbd5;margin:6px 0 25px}.evDirect label{font-weight:550;color:#e2e9fa;margin-bottom:9px}.evDirect nav{gap:5px;padding:5px;border-radius:13px;background:#070f22;margin-bottom:22px}.evDirect button{font:inherit;cursor:pointer;color:#b5c4df;border:none;background:none;justify-content:center;padding:11px 4px;border-radius:9px;font-weight:600}.evDirect nav button{flex:1}.evDirect button.selected,.evDirect .go{background:linear-gradient(115deg,#2565ef,#5941ef);color:white}.evDirect .field{border:1px solid #334361;background:#0a1226;border-radius:11px;padding:0 14px;color:#9aaece;min-height:49px;margin-bottom:20px}.evDirect footer{justify-content:space-between;font-size:13px;margin:0 0 24px}.evDirect footer label{margin:0;color:#c0cde5;font-weight:400;gap:6px}.evDirect input[type=checkbox]{margin:0;accent-color:#4664fa;width:15px;height:15px}.evDirect .go{width:100%;font-size:16px;padding:14px}.evDirect aside{display:none;background:#1c2944;border:1px solid #364566;padding:15px;border-radius:10px;margin:-13px 0 15px;color:#c1d3ef}.evDirect aside.open{display:block}\n@media(max-width:900px){.evDirect main{display:block;padding:36px 15px;max-width:490px}.evDirect header{justify-content:center;margin:0 0 30px}.evDirect h1,.evDirect #art{display:none}.evDirect nav button{font-size:13px;gap:5px}.evDirect section{padding:23px 18px}.evDirect footer{font-size:12px}}\n\n.evDirect .field{position:relative}\n.evDirect .field input{flex:1;min-width:0;color:white;background:none;border:none;outline:none;font:inherit}\n.evDirect .field:focus-within{border-color:#718ffe}\n.evDirect .history{position:absolute;top:100%;left:-1px;right:-1px;z-index:4;background:#192641;padding:10px 15px;max-height:155px;overflow:auto;border:1px solid #394f79;border-radius:12px;color:#c0cee3;box-shadow:0 14px 35px #0006}\n.evDirect .history div{display:flex;align-items:center;justify-content:space-between;gap:6px}\n.evDirect .history button{color:white;overflow-wrap:anywhere;text-align:left;min-width:0}\n.evDirect .history button:hover{color:#8fc2ff}\n.evDirect footer button{padding:0;color:#78b8ff;font-weight:400}\n.evDirect [role=alert]{color:#ff9dae}\n.evDirect svg{flex:none}\n.evDirect button:disabled{opacity:.7;cursor:wait}\n@media(max-width:360px){.evDirect nav svg{display:none}.evDirect footer{flex-wrap:wrap}}\n .evDirect h1 b{font-weight:900}.evDirect .field input::placeholder{color:#9aaece}.evDirect header i svg{height:28px}.evDirect svg:not(#art):not(header svg){height:19px}"}</style><main><div><header><i><svg viewBox="0 0 24 24"><path d="M1 9l11-5 11 5-11 5zM5 11v6q7 5 14 0v-6M23 9v8"/></svg></i><div>Edu<span>Verse</span> <em>AI</em></div></header>
<h1>Smarter Learning.<br/><b>Better Decisions.</b></h1>
<svg id="art" viewBox="0 0 560 315">
<defs>
<linearGradient id="blue" x2="1" y2=".45"><stop stopColor="#78e6ff"/><stop offset=".46" stopColor="#437cff"/><stop offset="1" stopColor="#9954fc"/></linearGradient>
<linearGradient id="shade" x2="0" y2="1"><stop stopColor="#0d1246"/><stop offset="1" stopColor="#3d55d5"/></linearGradient>
<linearGradient id="page"><stop stopColor="#61bcff"/><stop offset=".4" stopColor="#e1f6ff"/><stop offset=".5" stopColor="#90acff"/><stop offset=".6" stopColor="#f7eeff"/><stop offset="1" stopColor="#bc90ff"/></linearGradient>
<radialGradient id="light"><stop stopColor="#97edff" stopOpacity=".85"/><stop offset="1" stopColor="#5b4aff" stopOpacity="0"/></radialGradient>
<path id="star" fill="#a5eaff" d="M0-10 Q1-1 9 0Q1 1 0 10Q-1 1-9 0Q-1-1 0-10"/>
</defs>
<ellipse cx="265" cy="184" rx="220" ry="120" fill="url(#light)" opacity=".67"/>
<g stroke="#839eff" strokeWidth="1" opacity=".52"><ellipse cx="265" cy="162" rx="243" ry="74" transform="rotate(-12 265 162)"/><ellipse cx="265" cy="162" rx="223" ry="91" strokeDasharray="3 8" transform="rotate(13 265 162)"/></g>
<g fill="#7edfff"><circle cx="51" cy="225" r="5"/><circle cx="469" cy="85" r="5"/><circle cx="380" cy="48" r="3"/><circle cx="92" cy="156" r="3"/></g>
<use href="#star" x="111" y="62"/><use href="#star" x="437" y="172"/><use href="#star" x="174" y="177"/><use href="#star" x="503" y="125"/>
<path fill="#23369c" stroke="#818cff" strokeWidth="3" d="M83 252l48-54 133 26 137-26 49 54-178 28h-16z"/>
<path fill="#8eacff" stroke="#bdeaff" d="M97 245l43-49 125 34 126-34 44 49-170 27z"/>
<path fill="url(#page)" d="M99 239l53-54q66-4 113 47 47-51 113-47l53 54q-104-7-166 30-62-37-166-30"/>
<path fill="url(#page)" stroke="#e7faff" d="M113 227l45-49q68 1 107 54 39-53 107-54l45 49q-100-6-152 42-52-48-152-42"/>
<path stroke="#7598e8" d="M152 213q42-3 80 17m-70-26q37 0 70 19m-61-28q30 2 51 15M378 213q-42-3-80 17m70-26q-37 0-70 19m61-28q-30 2-51 15"/>
<ellipse cx="265" cy="192" rx="84" ry="68" fill="url(#light)"/>
<g transform="rotate(-7 266 99)"><path fill="url(#shade)" stroke="#7f96ff" d="M181 89v54q82 47 168 0V89z"/>
<path fill="#222679" stroke="#a5adff" d="M132 78v8l132 58 137-58v-8z"/>
<path fill="url(#blue)" stroke="#ace2ff" d="M132 78l132-52 137 52-137 57z"/>
<path stroke="#ffd375" strokeWidth="4" d="M264 78l104 21v63"/><ellipse cx="264" cy="78" rx="10" ry="5" fill="#ffdc89"/>
<path fill="#ffb647" d="M368 146q-8 8-8 34h17q-1-27-9-34"/><circle cx="368" cy="146" r="6" fill="#ffe593"/></g>
</svg></div>

 <section><h2>Welcome back</h2><p>Log in to your academic dashboard.</p>
 <label>Login as</label>
 <nav>{['Student','Faculty','Admin'].map((r,i)=><button type="button" key={r} disabled={busy} className={role===r?'selected':''} aria-pressed={role===r} onClick={()=>{
 if(r===role)return
 setRole(r);setEmail('');setPassword('');setShowPassword(false);showRecent(null);setLoginError('');helpOpen(false)
 }}>{[<svg viewBox="0 0 24 24"><path d="M1 9l11-5 11 5-11 5zM5 11v6q7 5 14 0v-6"/></svg>,<svg viewBox="0 0 24 24"><path d="M2 5q6-2 10 1 5-3 10-1v15q-5-2-10 0-5-2-10 0zM12 6v14"/></svg>,<svg viewBox="0 0 24 24"><path d="M12 2l9 4v6q0 6-9 10-9-4-9-10V6zM8 12l3 3 5-6"/></svg>][i]}{r}</button>)}</nav>
 <form onSubmit={async e=>{e.preventDefault();if(busy)return;showRecent(null);lock(true);try{await handleLogin(e)}finally{lock(false)}}}>
 <label htmlFor="evEmail">Email address</label>
 <div className="field" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))showRecent(null)}} onKeyDown={e=>{if(e.key==='Escape')showRecent(null)}}>
 <svg viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="M2 6l10 7 10-7"/></svg>
 <input id="evEmail" name={'email-'+role} type="email" autoComplete="off" required disabled={busy} value={email} placeholder="Enter your email" onFocus={()=>showRecent(historyIDs().filter(id=>id.toLowerCase().includes(email.trim().toLowerCase())))} onChange={e=>{setEmail(e.target.value);setLoginError('');showRecent(historyIDs().filter(id=>id.toLowerCase().includes(e.target.value.trim().toLowerCase())))}}/>
 <button type="button" aria-label="Recent IDs" aria-expanded={!!recent} onClick={()=>showRecent(recent?null:historyIDs())}><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>
 {recent&&<div className="history"><div>Recent {role} IDs {recent.length>0&&<button type="button" onClick={()=>{storeIDs([]);showRecent(null)}}>Clear all</button>}</div>
 {!recent.length&&<small>No matching IDs on this browser.</small>}
 {recent.map(id=><div key={id}><button type="button" onClick={()=>{setEmail(id);setPassword('');setLoginError('');showRecent(null);document.getElementById('evPass').focus()}}>{id}</button><button type="button" aria-label={'Remove '+id} onClick={()=>{storeIDs(historyIDs().filter(x=>x!==id));showRecent(recent.filter(x=>x!==id))}}>×</button></div>)}</div>}
 </div>
 <label htmlFor="evPass">Password</label>
 <div className="field"><svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 0110 0v3M12 15v2"/></svg><input id="evPass" name="password" autoComplete="current-password" required disabled={busy} type={showPassword?'text':'password'} value={password} placeholder="Enter your password" onChange={e=>{setPassword(e.target.value);setLoginError('')}}/>
 <button type="button" aria-label={showPassword?'Hide password':'Show password'} onClick={()=>setShowPassword(!showPassword)}>{showPassword?<EyeOff/>:<Eye/>}</button></div>
 <footer><label><input type="checkbox" checked={remember} onChange={e=>rememberID(e.target.checked)}/>Remember my ID</label><button type="button" onClick={()=>helpOpen(!help)}>Forgot password?</button></footer>
 {help&&<p role="status">Contact your institution’s IT team to reset your password.</p>}
 {loginError&&<p role="alert">{loginError}</p>}
 <button type="submit" className="go" disabled={busy}>{busy?'Logging in…':'Login as '+role}<ArrowRight/></button>
 </form></section></main></div>
}

function StudentLayout({children}){return <Guard role="Student">{children}</Guard>}
function StudentShell({children,user}) {

  const [sidebarOpen, setSidebarOpen] =

    useState(false);

  const [darkMode, setDarkMode] =

    useState(() => {

      return (

        localStorage.getItem(

          "eduverse-theme"

        ) !== "light"

      );

    });

  const toggleTheme = () => {

    const newMode = !darkMode;

    setDarkMode(newMode);

    localStorage.setItem(

      "eduverse-theme",

      newMode

        ? "dark"

        : "light"

    );

  };

  return (

    <div

      className={

        darkMode

          ? "dark-theme min-h-screen"

          : "light-theme min-h-screen"

      }

    >

      <div className="evMobileRail"><Sidebar

        open={sidebarOpen}

        setOpen={setSidebarOpen}

      /></div>
<PortalRail role="student" user={user} logout={signOut}/>
<div className="min-h-screen evRailBody"><div className="evRailHeader"><Topbar user={user} name={user.name}

          sidebarOpen={sidebarOpen}

          setSidebarOpen={setSidebarOpen}

          darkMode={darkMode}

          toggleTheme={toggleTheme}

        /></div>
<main className="p-4 sm:p-6 lg:p-8"><Link className="lg:hidden block mb-3 theme-text" to="/student/profile">My Profile</Link>

          <div className="mb-5 flex justify-between rounded-xl border border-indigo-500/30 p-4 theme-text"><div><strong>{user.name}</strong> · Roll {String((Number(user.roll.slice(3))-1)%50+1).padStart(2,"0")} · {user.roll} · CSE-{user.section}</div><button onClick={signOut}>Sign out</button></div>
          {children}

        </main>

        {/* AI CHATBOT */}

        <Chatbot />

      </div>

    </div>

  );

}

// =====================================================
// FACULTY LAYOUT AND NAVIGATION
// =====================================================

const facultyNavItems = [
  { to: "/faculty/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/faculty/classes", label: "My Classes & Courses", icon: BookOpen },
  { to: "/faculty/attendance", label: "Attendance", icon: CalendarCheck },
  { to: "/faculty/assignments", label: "Assignments", icon: ClipboardList },
{to:"/faculty/resources",label:"Learning Resources",icon:BookOpen},
  { to: "/faculty/performance", label: "Student Performance", icon: BarChart3 },
  { to: "/faculty/events", label: "Events", icon: CalendarCheck },
  { to: "/faculty/notifications", label: "Notifications", icon: Bell },
  { to: "/faculty/profile", label: "My Profile", icon: UserRound },
];

function FacultyLayout({children}){return <Guard role="Faculty">{children}</Guard>}
function FacultyShell({children,user}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("eduverse-theme") !== "light");

  const toggleTheme = () => {
    const nextMode = !darkMode;
    setDarkMode(nextMode);
    localStorage.setItem("eduverse-theme", nextMode ? "dark" : "light");
  };

  return (
    <div className={darkMode ? "dark-theme min-h-screen" : "light-theme min-h-screen"}>
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close faculty navigation"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      <aside className={`theme-card fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r theme-modal-border transition-transform duration-200 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}>
        <div className="flex h-[76px] items-center justify-between border-b theme-modal-border px-5">
          <Link to="/faculty/dashboard" className="flex items-center gap-3" onClick={() => setSidebarOpen(false)}>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white"><GraduationCap size={22} /></div>
            <div>
              <p className="font-bold theme-text">EduVerse <span className="text-indigo-500">AI</span></p>
              <p className="text-[11px] theme-muted">Faculty Portal</p>
            </div>
          </Link>
          <button type="button" onClick={() => setSidebarOpen(false)} className="rounded-lg p-2 theme-muted hover:bg-black/5 lg:hidden" aria-label="Close sidebar"><X size={18} /></button>
        </div>

        <div className="px-4 pb-2 pt-5 text-[11px] font-semibold uppercase tracking-wider theme-muted">Teaching Workspace</div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {facultyNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${isActive ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20" : "theme-muted theme-item hover:theme-text"}`}
              >
                <Icon size={18} />
                <span className="flex-1">{item.label}</span>
                {!["/faculty/profile","/faculty/events","/faculty/notifications","/faculty/performance","/faculty/classes","/faculty/dashboard", "/faculty/attendance", "/faculty/assignments","/faculty/resources"].includes(item.to) && <span className="rounded-full bg-slate-500/10 px-1.5 py-0.5 text-[9px]">NEXT</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t theme-modal-border p-4">
          <div className="flex items-center gap-3 rounded-xl theme-item p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">{initials(user.name)}</div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold theme-text">{user.name}</p>
              <p className="text-xs theme-muted">Faculty Member</p>
            </div>
          </div>
          <Link to="/login" className="mt-3 flex items-center justify-between rounded-lg px-3 py-2 text-sm theme-muted hover:bg-black/5" onClick={e=>{e.preventDefault(); signOut()}}>
            Switch Account <ChevronRight size={16} />
          </Link>
        </div>
      </aside>

      <div className="min-h-screen lg:ml-64">
        <header className="theme-card sticky top-0 z-30 flex h-[76px] items-center justify-between border-b theme-modal-border px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setSidebarOpen(true)} className="rounded-xl border theme-modal-border p-2.5 theme-text hover:bg-black/5 lg:hidden" aria-label="Open faculty navigation"><Menu size={20} /></button>
            <div>
              <p className="font-semibold theme-text">Faculty Portal</p>
              <p className="hidden text-xs theme-muted sm:block">Teaching and student progress</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <button type="button" onClick={toggleTheme} title={darkMode ? "Switch to light mode" : "Switch to dark mode"} className="rounded-xl border theme-modal-border p-2.5 theme-text hover:bg-black/5">{darkMode ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} />}</button>
            <NoticeBell/>
            <div className="hidden items-center gap-2 sm:flex">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 font-semibold text-white">{initials(user.name)}</div>
              <div><p className="text-sm font-semibold theme-text">{user.name}</p><p className="text-[11px] theme-muted">Faculty</p></div>
            </div>
          </div>
        </header>
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

function FacultyModulePage() {
  const { module } = useParams();
  const [info,setInfo]=useState(null)
  const [failed,setFailed]=useState(false)
  useEffect(()=>{if(module==="classes")erp("/setup").then(setInfo).catch(()=>setFailed(true))},[module])
  if(module==="classes")return <section className="theme-text space-y-5"><h1 className="font-bold text-2xl">My Classes & Courses</h1>
  {!info?<p>{failed?"Could not load classes.":"Loading…"}</p>:!info.roster.length?<p>No sections assigned yet.</p>:Object.entries(info.courses).map(([s,subject])=><details key={s} className="theme-card border theme-modal-border rounded-2xl p-5"><summary className="cursor-pointer font-semibold">CSE {s} · {subject} · {info.roster.filter(x=>x.section===s).length} students</summary>
  {info.roster.filter(x=>x.section===s).map(x=><p className="py-2 border-b theme-modal-border" key={x.roll}>Roll {String((Number(x.roll.slice(3))-1)%50+1).padStart(2,"0")} · {x.roll} · {x.name}</p>)}</details>)}</section>
  const moduleInfo = {
    classes: { title: "My Classes & Courses", description: "View assigned courses, class sections and course details." },
    attendance: { title: "Attendance Management", description: "Select your class and record or review student attendance." },
    assignments: { title: "Assignments", description: "Create assignments, check submissions and manage evaluation." },
    performance: { title: "Student Performance", description: "Review marks, grades and academic progress for your classes." },
    notifications: { title: "Notifications", description: "View academic announcements, reminders and important alerts." },
    profile: { title: "My Profile", description: "View and update your faculty profile and contact details." },
  };
  const page = moduleInfo[module] || { title: "Faculty Module", description: "Faculty workspace." };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <p className="text-sm font-medium text-indigo-500">FACULTY WORKSPACE</p>
        <h1 className="mt-1 text-2xl font-bold theme-text">{page.title}</h1>
        <p className="mt-2 text-sm theme-muted">{page.description}</p>
      </div>
      <div className="theme-card rounded-2xl border theme-modal-border p-6 sm:p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-500"><BookOpen size={26} /></div>
        <h2 className="mt-4 text-center text-lg font-semibold theme-text">This module is next in the build sequence</h2>
        <p className="mx-auto mt-2 max-w-lg text-center text-sm leading-6 theme-muted">The navigation is connected, but this section has not been implemented yet. We are building the faculty workspace one module at a time so the existing dashboard and admin pages remain stable.</p>
        <div className="mt-5 flex justify-center">
          <Link to="/faculty/dashboard" className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700">Back to Dashboard <ArrowRight size={16} /></Link>
        </div>
      </div>
    </div>
  );
}

// =====================================================

// ADMIN LAYOUT

// =====================================================

function AdminLayout({children}){
 const [verified,setVerified]=useState(false)
 useRegistryEffect(()=>{
 let active=true
 if(sessionStorage.getItem('evtoken'))erp('/registry',{action:'session'}).then(()=>{if(active)setVerified(true)}).catch(()=>{if(active)location.replace('/login')})
 return ()=>{active=false}
 },[])
 if(sessionStorage.getItem('evtoken')&&!verified)return <p>Checking admin session…</p>
 if(!sessionStorage.getItem('evtoken'))return <Navigate to="/login" replace/>
 return <RegistryShell>{children}</RegistryShell>
 }
 function RegistryShell({children}){
 useRegistryEffect(()=>{
 const leave=()=>{
 const id=sessionStorage.getItem('evtoken')
 sessionStorage.removeItem('evtoken')
 if(id)fetch((import.meta.env.VITE_ERP_API_URL || "http://127.0.0.1:5055") + "/registry",{method:'POST',headers:{Authorization:'Bearer '+id,'Content-Type':'application/json'},body:JSON.stringify({action:'logout'}),keepalive:true}).catch(()=>{})
 }
 const click=e=>{if(e.target.closest?.('a[href="/login"]'))leave()}
 document.addEventListener('click',click,true)
 return ()=>document.removeEventListener('click',click,true)
 },[])
 
 

  const [sidebarOpen, setSidebarOpen] =

    useState(false);

  const [darkMode, setDarkMode] =

    useState(() => {

      return (

        localStorage.getItem(

          "eduverse-theme"

        ) !== "light"

      );

    });

  const toggleTheme = () => {

    const newMode = !darkMode;

    setDarkMode(newMode);

    localStorage.setItem(

      "eduverse-theme",

      newMode

        ? "dark"

        : "light"

    );

  };

  return (

    <div

      className={

        darkMode

          ? "dark-theme min-h-screen"

          : "light-theme min-h-screen"

      }

    >

      <div className="evMobileRail"><AdminSidebar

        open={sidebarOpen}

        setOpen={setSidebarOpen}

      /></div>
<PortalRail role="admin" />
<div className="min-h-screen evRailBody"><div className="evRailHeader"><AdminTopbar

          sidebarOpen={sidebarOpen}

          setSidebarOpen={setSidebarOpen}

          darkMode={darkMode}

          toggleTheme={toggleTheme}

        /></div>
<main className="p-4 sm:p-6 lg:p-8">

          {children}

        </main>

      </div>

    </div>

  );

}

// =====================================================

// FEATURE CARD

// =====================================================

function FeatureCard({

  icon,

  title,

  text,

}) {

  return (

    <div className="group p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-blue-500/40 hover:bg-slate-900 transition">

      <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition">

        {icon}

      </div>

      <h3 className="text-xl font-semibold mt-5">

        {title}

      </h3>

      <p className="text-slate-400 mt-3 leading-relaxed text-sm">

        {text}

      </p>

    </div>

  );

}

export default App;