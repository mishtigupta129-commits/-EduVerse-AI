import React,{useState,useEffect,useRef} from 'react'
import {Users,UserCheck,BookOpen,CalendarDays,UserPlus,BarChart3,RefreshCw,GraduationCap,Activity,Bell,Clock,ArrowUpRight} from 'lucide-react'
import {erp} from './erp'
import './officeHome.css'
const pct=n=>n==null?'—':Number(n.toFixed(2))+'%'
const time=t=>new Date(Number(t)).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
export default function OfficeHome(){
 const [d,D]=useState(),[busy,B]=useState(false),[err,E]=useState(''),seq=useRef(0)
 async function load(){
 const id=++seq.current;B(true)
 try{const x=await erp('/registry',{action:'adminOverview'});if(id===seq.current){D(x);E('')}}
 catch(e){if(id===seq.current)E(e.message)}
 finally{if(id===seq.current)B(false)}
 }
 useEffect(()=>{load();const t=setInterval(()=>{if(!document.hidden)load()},30000);window.addEventListener('focus',load);return ()=>{seq.current++;clearInterval(t);window.removeEventListener('focus',load)}},[])
 const cards=d?[[Users,'Total Students',d.students,d.activeStudents+' active','students'],[GraduationCap,'Total Faculty',d.faculty,d.activeFaculty+' active','faculty'],[BookOpen,'Total Courses',d.courses,d.activeCourses+' active','courses'],[CalendarDays,'Total Events',d.events,d.upcoming+' upcoming','events']]:[]
 const links=[[UserPlus,'Add Student','Create student account','students?create=1'],[UserCheck,'Add Faculty','Create faculty account','faculty?create=1'],[BookOpen,'Add Course','Create new course','courses?create=1'],[BarChart3,'View Reports','Academic reports','reports']]
 const icon=I=><i><I size={19}/></i>
 return <div className="officeHome">
 <div className="orow"><div><h1>Admin Dashboard</h1><small>{d?'Updated '+time(d.stamp)+' IST · Auto-refresh every 30 seconds':'Loading campus records…'}</small></div><button disabled={busy} onClick={load}><RefreshCw size={15}/>{busy?'Updating…':'Refresh'}</button></div>
 {err&&<p role="alert">{err} {d?'Showing last available data.':''}</p>}
 {d&&<>
 <div className="four">{cards.map(([I,k,v,info,path])=><a key={path} className="obox orow" href={'/admin/'+path}><div><small>{k}</small><strong>{v.toLocaleString('en-IN')}</strong><small>{info}</small></div>{icon(I)}</a>)}</div>
 <section className="obox"><h2>Quick Actions</h2><small>Manage your academic platform quickly.</small><div className="four">{links.map(([I,k,t,path])=><a className="inner" key={path} href={'/admin/'+path}>{icon(I)}<b>{k}</b><small>{t}</small></a>)}</div></section>
 <div className="two">
 <section className="obox"><h2><Clock size={18}/>Pending Approvals</h2><small>Requests awaiting admin review</small>
 {d.approvals.map(([label,items])=><details key={label} className="inner" style={{marginTop:10,padding:'11px 14px'}}>
 <summary style={{cursor:'pointer'}}><em style={{float:'right'}}>{items.length}</em><b>{label}</b></summary>
 <div style={{maxHeight:210,overflowY:'auto'}}>{items.length?items.map(x=><a key={x.url} className="more orow" href={x.url}><span>{x.title}</span><b>Review ↗</b></a>):<small>No pending requests</small>}</div>
 </details>)}</section>
 <section className="obox"><h2><Activity size={18}/>System Overview</h2><small>Academic averages exclude missing records</small><div className="two">
 {[[pct(d.att),'Average Attendance','reports?tab=1'],[pct(d.score),'Average Performance','reports?tab=2'],[d.risk.length,'At-Risk Students','reports?tab=3'],[d.pending,'Pending Event Approvals','events'+(d.review?'?event='+d.review:'')]].map(([v,k,path])=><a className="inner" href={'/admin/'+path} key={k}><small>{k}</small><strong>{v}</strong></a>)}</div></section>
 <section className="obox"><h2><Bell size={18}/>Recent Notifications</h2><small>{d.unread} unread · Admin inbox</small>
 {d.notifications.map(x=><a key={x.id} className="inner orow" href={'/admin/notifications?view='+x.id}><div style={{flex:1,minWidth:0}}><b>{x.title}</b><small>{x.sender}</small></div><div style={{textAlign:'right'}}>{!x.seen&&<em>Unread</em>}<small>{time(x.stamp)}</small></div></a>)}
 {!d.notifications.length&&<p>No notifications yet.</p>}
 <a href="/admin/notifications" className="more">View all notifications <ArrowUpRight size={15}/></a></section>
 <section className="obox"><h2><Clock size={18}/>Recent Activity</h2><small>Registry changes and admin notifications · IST</small>
 {d.activity.map((x,i)=><div className="entry orow" key={i}><b>{x.action}</b><small>{time(x.stamp)}</small></div>)}
 {!d.activity.length&&<p>No activity recorded yet.</p>}
 <a href="/admin/notifications" className="more">Open notifications <ArrowUpRight size={15}/></a></section></div>
 </>}</div>
}
