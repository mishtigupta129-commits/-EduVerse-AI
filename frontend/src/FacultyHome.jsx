import React,{useEffect,useState,useRef} from 'react'
import {BookOpen,Users,CalendarCheck,ClipboardList,ArrowUpRight,RefreshCw,Library,BarChart3,Bell,CalendarDays,ChevronRight,Clock} from 'lucide-react'
import {erp} from './erp'
import './facultyHome.css'
const date=(x,opts)=>new Date(x).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',...opts})
const short=x=>date(x,{day:'numeric',month:'short'})
const actions=[[CalendarCheck,'Mark attendance','attendance'],[ClipboardList,'Assignments','assignments'],[Library,'Learning resources','resources'],[BarChart3,'Student performance','performance']]
function Panel({title,icon:I,path,children,subtitle}){
 return <section><div className="fhrow"><h2><I size={18}/>{title}</h2><a href={'/faculty/'+path}>View all <ArrowUpRight size={14}/></a></div><small>{subtitle}</small>{children}</section>
}
export default function FacultyHome(){
 const [d,D]=useState(null),[err,E]=useState(''),[busy,B]=useState(false),seq=useRef(0)
 async function load(){
 const id=++seq.current;B(true)
 try{const data=await erp('/faculty-home');if(seq.current===id){D(data);E('')}}
 catch(x){if(id===seq.current)E(x.message)}finally{if(id===seq.current)B(false)}
 }
 useEffect(()=>{load();const timer=setInterval(()=>{if(!document.hidden)load()},30000);window.addEventListener('focus',load);return()=>{seq.current++;clearInterval(timer);window.removeEventListener('focus',load)}},[])
 if(!d)return <div className="fh">{err||'Loading your teaching overview…'}{err&&<button onClick={load}>Retry</button>}</div>
 const pending=d.queue.reduce((n,x)=>n+Number(x.n),0)
 const cards=[[BookOpen,'My Courses',new Set(d.classes.map(x=>x.subject)).size,'classes',new Set(d.classes.map(x=>x.section)).size+' sections'],[Users,'Total Students',d.students,'performance','Across assigned classes'],[CalendarCheck,'Classes Recorded',d.today,'attendance','Attendance taken today'],[ClipboardList,'Pending Evaluation',pending,'assignments','Ungraded submissions']]
 return <div className="fh">
 <div className="fhrow"><div><label>FACULTY OVERVIEW</label><h1>Welcome back, {d.name}</h1><small>{date(d.stamp,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</small></div><button disabled={busy} onClick={load}><RefreshCw size={15}/>{busy?'Refreshing…':'Updated '+new Date(d.stamp).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'})+' IST'}</button></div>
 {err&&<p role="alert">{err} Showing previous data.</p>}
 <div className="fhcards">{cards.map(([I,k,n,path,info])=><a key={k} className="fhrow" href={'/faculty/'+path}><div><small>{k}</small><strong>{n}</strong><small>{info}</small></div><i><I size={21}/></i></a>)}</div>
 <div className="fhgrid">

 <section><h2><Clock size={18}/>Quick Actions</h2><small>Teaching tools</small>{actions.map(([I,title,path])=><a href={'/faculty/'+path} className="fhlink" key={path}><i><I size={18}/></i><b>{title}</b><ChevronRight size={16}/></a>)}</section>
 <Panel title="Evaluation Queue" path="assignments" icon={ClipboardList} subtitle={pending+' submissions waiting for marks'}>
 {d.queue.slice(0,5).map(x=><a key={x.id} href="/faculty/assignments" className="fhentry"><div><b>{x.title}</b><small>{x.subject} · CSE-{x.section} · Due {short(x.due)}</small></div><em>{x.n} pending</em></a>)}
 {!pending&&<p>All submitted work has been evaluated.</p>}</Panel>

 <Panel title="Recent Notifications" path="notifications" icon={Bell} subtitle="Latest inbox messages">
 {d.inbox.map(x=><a className="fhentry" href={'/faculty/notifications?view='+x.id} key={x.id}><div><b>{x.title}</b><small>{x.sender} · {short(Number(x.stamp))}</small></div>{!x.seen&&<em>Unread</em>}</a>)}
 {!d.inbox.length&&<p>No messages yet.</p>}</Panel>
 <Panel title="Event Proposals" path="events" icon={CalendarDays} subtitle={d.events.length+' awaiting your review'}>
 {d.events.slice(0,5).map(x=><a className="fhentry" key={x.id} href={'/faculty/events?event='+x.id}><div><b>{x.title}</b><small>{x.organizer} · {short(x.start+'+05:30')}</small></div><em>Review ↗</em></a>)}
 {!d.events.length&&<p>No event proposals awaiting review.</p>}</Panel></div></div>
}
