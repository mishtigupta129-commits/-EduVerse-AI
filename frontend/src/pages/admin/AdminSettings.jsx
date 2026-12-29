import { useEffect, useState } from "react";
import {
  Building2, CalendarDays, Users, ClipboardCheck, BellRing, ShieldCheck,
  BrainCircuit, Database, Palette, Save, RotateCcw, CheckCircle2, Info
} from "lucide-react";

const STORAGE_KEY = "eduverse_admin_settings_v1";
const defaultSettings = {
  institution: { name: "Manav Rachna University", code: "MRU", university: "Manav Rachna University", email: "admin@eduverse.ai", phone: "", website: "", address: "Faridabad, Haryana, India" },
  academic: { year: "2026-2027", semester: "Odd Semester", startDate: "2026-08-01", endDate: "2026-12-20", grading: "Percentage + Letter Grade", departments: "Computer Science, Electronics, Mechanical Engineering, Management" },
  users: { studentRegistration: true, facultyRegistration: false, adminApproval: true, studentCanEditProfile: true, facultyCanManageAttendance: true },
  rules: { minimumAttendance: 75, passingMarks: 40, internalWeight: 40, externalWeight: 60, shortageAlerts: true, lowMarksAlerts: true },
  notifications: { assignmentDeadlines: true, attendanceShortage: true, lowPerformance: true, eventApprovals: true, announcements: true, email: false, inApp: true },
  security: { sessionTimeout: "30", maxLoginAttempts: "5", strongPasswords: true, twoFactor: false, notifyNewLogin: true },
  ai: { riskAttendance: 75, riskScore: 40, chatbot: true, recommendations: true, earlyWarnings: true },
  data: { retention: "5 years", autoBackup: false, csvExport: true, auditLogs: true },
  appearance: { theme: "System Default", language: "English", dateFormat: "DD/MM/YYYY", timezone: "Asia/Kolkata", dashboard: "Admin Dashboard" },
};

const sections = [
  { id: "institution", label: "Institution Profile", description: "College identity and contact information", icon: Building2 },
  { id: "academic", label: "Academic Configuration", description: "Academic year, semester and departments", icon: CalendarDays },
  { id: "users", label: "User & Role Management", description: "Registration and role permissions", icon: Users },
  { id: "rules", label: "Attendance & Exam Rules", description: "Eligibility, marks and academic alerts", icon: ClipboardCheck },
  { id: "notifications", label: "Notifications & Announcements", description: "Choose which alerts the system sends", icon: BellRing },
  { id: "security", label: "Security & Access Control", description: "Sessions, passwords and login protection", icon: ShieldCheck },
  { id: "ai", label: "AI & Risk Detection", description: "Early-warning and recommendation thresholds", icon: BrainCircuit },
  { id: "data", label: "Data Management & Audit Logs", description: "Exports, retention and backup preferences", icon: Database },
  { id: "appearance", label: "Appearance & Preferences", description: "Theme, language and regional formats", icon: Palette },
];

function Field({ label, children, hint }) {
  return <label className="block min-w-0"><span className="mb-2 block text-sm font-medium theme-text">{label}</span>{children}{hint && <span className="mt-1 block text-xs theme-muted">{hint}</span>}</label>;
}
function Input({ value, onChange, type = "text", placeholder = "" }) {
  return <input type={type} value={value ?? ""} onChange={onChange} placeholder={placeholder} className="w-full rounded-xl border theme-modal-border theme-search px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />;
}
function Select({ value, onChange, options }) {
  return <select value={value ?? ""} onChange={onChange} className="w-full rounded-xl border theme-modal-border theme-select px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500">{options.map((o) => <option key={o} value={o}>{o}</option>)}</select>;
}
function Toggle({ label, description, checked, onChange }) {
  return <div className="flex items-center justify-between gap-4 rounded-xl border theme-modal-border p-3.5"><div className="min-w-0"><p className="text-sm font-medium theme-text">{label}</p>{description && <p className="mt-1 text-xs theme-muted">{description}</p>}</div><button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-indigo-600" : "bg-slate-300"}`}><span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${checked ? "left-[22px]" : "left-0.5"}`} /></button></div>;
}

export default function AdminSettings() {
  const [active, setActive] = useState("institution");
  const [settings, setSettings] = useState(defaultSettings);
  const [saved, setSaved] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setSettings((prev) => ({ ...prev, ...JSON.parse(stored) }));
    } catch { /* Ignore unavailable or malformed local settings. */ }
  }, []);

  const update = (section, key, value) => {
    setSettings((prev) => ({ ...prev, [section]: { ...prev[section], [key]: value } }));
    setSaved(false);
    setMessage("");
  };
  const save = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      setSaved(true);
      setMessage("Settings saved successfully on this browser.");
    } catch {
      setMessage("Could not save settings in this browser. Check storage permissions.");
    }
  };
  const reset = () => {
    setSettings(defaultSettings);
    setSaved(false);
    setMessage("Defaults restored in the form. Click Save Changes to keep them.");
  };
  const current = sections.find((s) => s.id === active) || sections[0];
  const val = (key) => settings[active]?.[key];
  const set = (key, value) => update(active, key, value);
  const fieldClass = "grid grid-cols-1 gap-4 sm:grid-cols-2";

  return <div className="space-y-5">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div><div className="flex items-center gap-2"><h1 className="text-2xl font-bold theme-text">System Settings</h1><span className="rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-semibold text-indigo-700">Admin</span></div><p className="mt-1 text-sm theme-muted">Configure institution-wide preferences for EduVerse AI.</p></div>
      <div className="flex flex-wrap gap-2"><button onClick={reset} className="flex items-center justify-center gap-2 rounded-xl border theme-modal-border px-4 py-2.5 text-sm font-semibold theme-text hover:bg-black/5"><RotateCcw size={16}/> Reset</button><button onClick={save} className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"><Save size={16}/> Save Changes</button></div>
    </div>

    {message && <div className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${message.startsWith("Settings saved") ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-amber-200 bg-amber-50 text-amber-900"}`}><CheckCircle2 size={18} className="mt-0.5 shrink-0"/><span>{message}</span></div>}

    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="theme-card h-fit rounded-2xl border theme-modal-border p-2">
        <div className="px-3 pb-2 pt-3"><p className="text-xs font-bold uppercase tracking-wider theme-muted">Settings Menu</p></div>
        <nav className="space-y-1">{sections.map((section) => { const Icon = section.icon; return <button key={section.id} onClick={() => setActive(section.id)} className={`flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition ${active === section.id ? "bg-indigo-600 text-white shadow-sm" : "theme-text hover:bg-black/5"}`}><Icon size={18} className="mt-0.5 shrink-0"/><span className="min-w-0"><span className="block text-sm font-semibold leading-5">{section.label}</span><span className={`mt-0.5 block text-xs leading-4 ${active === section.id ? "text-indigo-100" : "theme-muted"}`}>{section.description}</span></span></button>; })}</nav>
      </aside>

      <section className="min-w-0 rounded-2xl border theme-modal-border theme-card p-4 sm:p-6">
        <div className="mb-6 flex items-start gap-3 border-b theme-modal-border pb-5"><div className="rounded-xl bg-indigo-100 p-3 text-indigo-700"><current.icon size={23}/></div><div><h2 className="text-lg font-bold theme-text">{current.label}</h2><p className="mt-1 text-sm theme-muted">{current.description}</p></div></div>

        {active === "institution" && <div className={fieldClass}>
          <Field label="Institution / College Name"><Input value={val("name")} onChange={e=>set("name",e.target.value)}/></Field><Field label="Institution Code"><Input value={val("code")} onChange={e=>set("code",e.target.value)}/></Field>
          <Field label="Affiliated University"><Input value={val("university")} onChange={e=>set("university",e.target.value)}/></Field><Field label="Official Admin Email"><Input type="email" value={val("email")} onChange={e=>set("email",e.target.value)}/></Field>
          <Field label="Contact Number"><Input value={val("phone")} onChange={e=>set("phone",e.target.value)} placeholder="Enter official contact number"/></Field><Field label="Website URL"><Input value={val("website")} onChange={e=>set("website",e.target.value)} placeholder="https://college.edu"/></Field>
          <div className="sm:col-span-2"><Field label="Institution Address"><Input value={val("address")} onChange={e=>set("address",e.target.value)}/></Field></div>
        </div>}

        {active === "academic" && <div className={fieldClass}>
          <Field label="Academic Year"><Select value={val("year")} onChange={e=>set("year",e.target.value)} options={["2025-2026","2026-2027","2027-2028","2028-2029"]}/></Field><Field label="Current Semester"><Select value={val("semester")} onChange={e=>set("semester",e.target.value)} options={["Odd Semester","Even Semester","Summer Semester"]}/></Field>
          <Field label="Semester Start Date"><Input type="date" value={val("startDate")} onChange={e=>set("startDate",e.target.value)}/></Field><Field label="Semester End Date"><Input type="date" value={val("endDate")} onChange={e=>set("endDate",e.target.value)}/></Field>
          <Field label="Grading System"><Select value={val("grading")} onChange={e=>set("grading",e.target.value)} options={["Percentage + Letter Grade","CGPA (10-point scale)","GPA (4-point scale)","Percentage Only"]}/></Field><div className="sm:col-span-2"><Field label="Departments (comma-separated)" hint="For now this is a configuration list; it does not automatically create departments in the database."><textarea rows={3} value={val("departments")} onChange={e=>set("departments",e.target.value)} className="w-full rounded-xl border theme-modal-border theme-search px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500"/></Field></div>
        </div>}

        {active === "users" && <div className="space-y-3">
          <Toggle label="Student self-registration" description="Allow students to create accounts from the login page." checked={val("studentRegistration")} onChange={v=>set("studentRegistration",v)}/><Toggle label="Faculty self-registration" description="Allow faculty to request an account without an admin invitation." checked={val("facultyRegistration")} onChange={v=>set("facultyRegistration",v)}/><Toggle label="Require admin approval for new accounts" description="New accounts remain pending until reviewed by an administrator." checked={val("adminApproval")} onChange={v=>set("adminApproval",v)}/><Toggle label="Students can edit their profile" checked={val("studentCanEditProfile")} onChange={v=>set("studentCanEditProfile",v)}/><Toggle label="Faculty can manage attendance" checked={val("facultyCanManageAttendance")} onChange={v=>set("facultyCanManageAttendance",v)}/>
          <div className="mt-4 flex gap-2 rounded-xl bg-sky-50 p-3 text-sm text-sky-900"><Info size={18} className="mt-0.5 shrink-0"/><p>These are currently saved preferences only. Enforcing permissions requires backend authorization checks.</p></div>
        </div>}

        {active === "rules" && <div className="space-y-4">
          <div className={fieldClass}><Field label="Minimum Attendance (%)"><Input type="number" value={val("minimumAttendance")} onChange={e=>set("minimumAttendance",Math.min(100,Math.max(0,Number(e.target.value))))}/></Field><Field label="Passing Marks (%)"><Input type="number" value={val("passingMarks")} onChange={e=>set("passingMarks",Math.min(100,Math.max(0,Number(e.target.value))))}/></Field><Field label="Internal Assessment Weight (%)"><Input type="number" value={val("internalWeight")} onChange={e=>set("internalWeight",Math.min(100,Math.max(0,Number(e.target.value))))}/></Field><Field label="External Examination Weight (%)"><Input type="number" value={val("externalWeight")} onChange={e=>set("externalWeight",Math.min(100,Math.max(0,Number(e.target.value))))}/></Field></div>
          <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700">Assessment weight total: <strong>{Number(val("internalWeight")||0)+Number(val("externalWeight")||0)}%</strong> (normally should equal 100%).</div><Toggle label="Attendance shortage alerts" description="Flag students who fall below the configured attendance threshold." checked={val("shortageAlerts")} onChange={v=>set("shortageAlerts",v)}/><Toggle label="Low marks alerts" description="Flag students whose score falls below passing marks." checked={val("lowMarksAlerts")} onChange={v=>set("lowMarksAlerts",v)}/>
        </div>}

        {active === "notifications" && <div className="space-y-3"><Toggle label="Assignment deadline reminders" checked={val("assignmentDeadlines")} onChange={v=>set("assignmentDeadlines",v)}/><Toggle label="Attendance shortage notifications" checked={val("attendanceShortage")} onChange={v=>set("attendanceShortage",v)}/><Toggle label="Low academic performance alerts" checked={val("lowPerformance")} onChange={v=>set("lowPerformance",v)}/><Toggle label="Event approval updates" checked={val("eventApprovals")} onChange={v=>set("eventApprovals",v)}/><Toggle label="Institution announcements" checked={val("announcements")} onChange={v=>set("announcements",v)}/><div className="my-4 border-t theme-modal-border"/><p className="text-sm font-semibold theme-text">Delivery Channels</p><Toggle label="Email notifications" description="Requires an email service to be connected for actual delivery." checked={val("email")} onChange={v=>set("email",v)}/><Toggle label="In-app notifications" checked={val("inApp")} onChange={v=>set("inApp",v)}/></div>}

        {active === "security" && <div className="space-y-3"><div className={fieldClass}><Field label="Session Timeout (minutes)"><Select value={val("sessionTimeout")} onChange={e=>set("sessionTimeout",e.target.value)} options={["15","30","60","120"]}/></Field><Field label="Maximum Login Attempts"><Select value={val("maxLoginAttempts")} onChange={e=>set("maxLoginAttempts",e.target.value)} options={["3","5","10"]}/></Field></div><Toggle label="Require strong passwords" description="Preference for passwords with a mix of character types." checked={val("strongPasswords")} onChange={v=>set("strongPasswords",v)}/><Toggle label="Two-factor authentication" description="UI preference only; an authentication provider must be configured to enforce it." checked={val("twoFactor")} onChange={v=>set("twoFactor",v)}/><Toggle label="Notify admin about new logins" checked={val("notifyNewLogin")} onChange={v=>set("notifyNewLogin",v)}/><div className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Security settings are not enforced by the demo frontend. Connect them to backend authentication before using with real accounts.</div></div>}

        {active === "ai" && <div className="space-y-4"><Field label={`Attendance risk threshold: ${val("riskAttendance")}%`} hint="Students below this attendance level may be flagged for review."><input type="range" min="40" max="95" step="5" value={val("riskAttendance")} onChange={e=>set("riskAttendance",Number(e.target.value))} className="w-full accent-indigo-600"/></Field><Field label={`Academic score risk threshold: ${val("riskScore")}%`} hint="Students scoring below this percentage may be flagged for review."><input type="range" min="10" max="70" step="5" value={val("riskScore")} onChange={e=>set("riskScore",Number(e.target.value))} className="w-full accent-indigo-600"/></Field><Toggle label="Enable EduVerse AI chatbot" description="Show the assistant in the user interface." checked={val("chatbot")} onChange={v=>set("chatbot",v)}/><Toggle label="Personalized recommendations" checked={val("recommendations")} onChange={v=>set("recommendations",v)}/><Toggle label="Early-warning flags for at-risk students" checked={val("earlyWarnings")} onChange={v=>set("earlyWarnings",v)}/><div className="rounded-xl bg-sky-50 p-3 text-sm text-sky-900">Thresholds save as preferences; they affect real predictions only after the AI service reads these values.</div></div>}

        {active === "data" && <div className="space-y-3"><Field label="Data Retention Period"><Select value={val("retention")} onChange={e=>set("retention",e.target.value)} options={["1 year","3 years","5 years","7 years","Indefinite"]}/></Field><Toggle label="Automatic backups" description="Enable the preference for scheduled backups; a backup service is required." checked={val("autoBackup")} onChange={v=>set("autoBackup",v)}/><Toggle label="Allow CSV exports" checked={val("csvExport")} onChange={v=>set("csvExport",v)}/><Toggle label="Keep admin audit logs" description="Record administrative actions once audit logging is implemented on the backend." checked={val("auditLogs")} onChange={v=>set("auditLogs",v)}/><div className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">No database backup is performed by this page. Connect the backend/database backup process before relying on this setting.</div></div>}

        {active === "appearance" && <div className={fieldClass}><Field label="Theme"><Select value={val("theme")} onChange={e=>set("theme",e.target.value)} options={["System Default","Light","Dark"]}/></Field><Field label="Language"><Select value={val("language")} onChange={e=>set("language",e.target.value)} options={["English","Hindi"]}/></Field><Field label="Date Format"><Select value={val("dateFormat")} onChange={e=>set("dateFormat",e.target.value)} options={["DD/MM/YYYY","MM/DD/YYYY","YYYY-MM-DD"]}/></Field><Field label="Timezone"><Select value={val("timezone")} onChange={e=>set("timezone",e.target.value)} options={["Asia/Kolkata","UTC","Asia/Dubai","Europe/London"]}/></Field><div className="sm:col-span-2"><Field label="Default Landing Page"><Select value={val("dashboard")} onChange={e=>set("dashboard",e.target.value)} options={["Admin Dashboard","Students","Faculty","Courses","Reports"]}/></Field></div><div className="sm:col-span-2 rounded-xl bg-sky-50 p-3 text-sm text-sky-900">These preferences are stored, but applying the theme/language globally requires wiring them into the app layout.</div></div>}

        <div className="mt-7 flex flex-col gap-3 border-t theme-modal-border pt-5 sm:flex-row sm:items-center sm:justify-between"><p className="text-xs theme-muted">{saved ? "No unsaved changes" : "You have unsaved changes"} · Stored in this browser only</p><button onClick={save} className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"><Save size={16}/> Save Changes</button></div>
      </section>
    </div>
  </div>;
}
