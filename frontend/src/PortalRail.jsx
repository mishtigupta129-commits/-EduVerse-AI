import {UserRound as StudentBioIcon} from "lucide-react";
import React from 'react'
import {Link,NavLink} from 'react-router-dom'
import {LayoutDashboard,GraduationCap,BookOpen,CalendarCheck,CalendarDays,Bell,ClipboardList,BarChart3,Users,Settings,ChevronRight,Lightbulb,Library} from 'lucide-react'
import './portalRail.css'
const dash=['dashboard','Dashboard',LayoutDashboard],events=['events','Events',CalendarDays],inbox=['notifications','Notifications',Bell],resources=['resources','Learning Resources',Library]
const items={
 student:[dash,['performance','My Performance',BarChart3],['attendance','Attendance',CalendarCheck],['assignments','Assignments',ClipboardList],resources,['recommendations','Recommendations',Lightbulb],events,inbox,['profile','My Profile',StudentBioIcon]],
 admin:[dash,['students','Student Management',Users],['faculty','Faculty Management',GraduationCap],['courses','Course Management',BookOpen],events,['reports','Academic Reports',BarChart3],inbox,['settings','System Settings',Settings]]
}
export default function PortalRail({role,user,logout}){
 const student=role==='student',name=student?user.name:'Administrator',base='/'+role+'/'
 return <aside className="evRail theme-card theme-modal-border">
 <Link className="railBrand theme-modal-border" to={base+'dashboard'}><i><GraduationCap size={22}/></i><div><b className="theme-text">EduVerse <span>AI</span></b><small className="theme-muted">{student?'Student':'Admin'} Portal</small></div></Link>
 <nav aria-label={role+' navigation'}><small className="theme-muted">{student?'Academic':'Admin'} workspace</small>
 {items[role].map(([path,title,Icon])=><NavLink key={path} to={base+path} className={({isActive})=>isActive?'railCurrent':'theme-item theme-muted'}><Icon size={18}/>{title}</NavLink>)}
 </nav>
 <div className="railFoot theme-modal-border"><div className="theme-item"><i>{name.trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase()}</i><div><b className="theme-text">{name}</b><small className="theme-muted">{student?user.roll+' · CSE-'+user.section:'Super Admin'}</small></div></div>
 <a href="/login" className="theme-muted" onClick={student?e=>{e.preventDefault();logout()}:undefined}>Switch Account <ChevronRight size={16}/></a></div>
 </aside>
}
