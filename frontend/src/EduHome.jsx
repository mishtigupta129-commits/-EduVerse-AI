import React,{useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {CalendarCheck,ClipboardCheck,GraduationCap,Users,RefreshCw,ArrowUpRight,BookOpen,AlertCircle} from 'lucide-react'
import {erp} from './erp'
import './edu-home.css'

const sum=(rows,key)=>rows.reduce((n,r)=>n+Number(r[key]),0)
const attendance=rows=>sum(rows,'total')?100*sum(rows,'attended')/sum(rows,'total'):null
function mean(rows){
 const values=rows.map(x=>x.score).filter(x=>x!=null)
 return values.length?values.reduce((a,b)=>a+Number(b),0)/values.length:null
}
const pct=n=>n==null?'—':Number(n.toFixed(1))+'%'
const date=s=>new Date(s.slice(0,10)+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})
export function summary(d){
 const people=d.classes.flatMap(c=>c.people)
 const tasks=d.classes.flatMap(c=>c.people.flatMap(p=>p.tasks.map(t=>({...t,person:p.name,roll:p.roll,course:c.subject+(d.faculty?' · '+c.section:''),due:t.due.slice(0,10)}))))
 const waiting=tasks.filter(t=>t.submitted&&t.score==null).sort((a,b)=>String(a.submitted).localeCompare(String(b.submitted)))
 const pending=tasks.filter(t=>!t.submitted&&t.score==null).sort((a,b)=>a.due.localeCompare(b.due))
 const late=pending.filter(t=>t.due<d.today)
 const low=d.classes.flatMap(c=>c.people.filter(p=>p.attendance!=null&&p.attendance<75).map(p=>({...p,subject:c.subject,section:c.section}))).sort((a,b)=>a.attendance-b.attendance)
 return {people,tasks,waiting,pending,late,low}
}
export function Overview({d,refresh,busy,time}){
 const f=d.faculty,base=f?'/faculty/':'/student/'
 const {people,tasks,waiting,pending,late,low}=summary(d)
 const [filter,setFilter]=useState('')
 const hour=new Date().getHours()
 const cards=[
 f?['Students',new Set(people.map(p=>p.roll)).size,d.classes.length+' teaching groups',Users,'performance']:['Academic score',pct(mean(people)),'Mean of scored subjects',GraduationCap,'performance'],
 ['Attendance',pct(attendance(people)),sum(people,'attended')+' / '+sum(people,'total')+(f?' student records':' classes'),CalendarCheck,'attendance'],
 f?['To evaluate',waiting.length,'Ungraded submissions',ClipboardCheck,'assignments']:['Completed',tasks.length-pending.length+' / '+tasks.length,waiting.length+' awaiting grades',ClipboardCheck,'assignments'],
 f?['Below 75%',new Set(low.map(p=>p.roll)).size,'Students in any subject',AlertCircle,'attendance']:['Pending',pending.length,late.length+' overdue',AlertCircle,'assignments']]
 const list=f?waiting:pending
 const matches=list.filter(t=>[t.title,t.person,t.course,t.roll].join(' ').toLowerCase().includes(filter.trim().toLowerCase()))
 return <div className="eh">
 <div className="eh-row"><div><small>{f?'Teaching overview':'Academic overview'} · {date(d.today)}</small>
 <h1>{f?'Welcome back':'Good '+(hour<12?'morning':hour<17?'afternoon':'evening')}, {d.name}</h1></div>
 <button onClick={refresh} disabled={busy}><RefreshCw size={15} className={busy?'animate-spin':''}/>{busy?'Updating…':'Updated '+time}</button></div>
 <div className="eh-stats">{cards.map(([label,value,hint,Icon,path])=><Link key={label} to={base+path}><Icon size={19}/>{label}<strong>{value}</strong><small>{hint}</small></Link>)}</div>
 <div className="eh-grid"><section><div className="eh-row"><h2>{f?'Class overview':'My subjects'}</h2><Link to={base+'performance'}>Performance ↗</Link></div>
 <small>All records · Attendance and academic score</small>
 {d.classes.map(c=>{
 const a=attendance(c.people),score=mean(c.people)
 return <div className="eh-course" key={c.subject+c.section}><div><b>{c.subject}</b><small>{f?'Section '+c.section+' · '+c.people.length+' students':c.teacher}</small></div>
 {[[a,'Attendance'],[score,'Score']].map(([v,label])=><div key={label}><div className="eh-row"><small>{label}</small><b>{pct(v)}</b></div><div className="eh-track"><div style={{width:(v||0)+'%',background:label==='Score'?'#907aff':v<75?'#f59e42':'#19bc95'}}/></div></div>)}</div>})}
 {!d.classes.length&&<p>No classes assigned yet.</p>}
 <small>— No records yet. Scores use graded assignments and exams.</small></section>
 <aside><section className="eh-focus"><small>ATTENDANCE WATCH</small><h2>{low.length?f?'Students below target':'Subjects below target':'No alerts'}</h2>
 {low.slice(0,3).map(p=><div className="eh-row" key={p.roll+p.subject}><div>{f?p.name+' · '+p.section:p.subject}<small>{f?p.subject:Math.ceil(3*p.total-4*p.attended)+' consecutive classes needed for 75%'}</small></div><b>{pct(p.attendance)}</b></div>)}
 {!low.length&&<p>{sum(people,'total')?'No recorded attendance below 75%.':'Waiting for attendance records.'}</p>}
 <Link to={base+'attendance'}>View attendance <ArrowUpRight size={16}/></Link></section>
 <section><h2>Quick actions</h2>{[[CalendarCheck,f?'Mark attendance':'Attendance register','attendance'],[ClipboardCheck,f?'Manage assignments':'Submit work','assignments'],[GraduationCap,f?'Enter marks':'Report card','performance'],[BookOpen,'Learning resources','resources']].map(([Icon,name,path])=><Link className="eh-action" key={path} to={base+path}><Icon size={17}/>{name}<ArrowUpRight size={15}/></Link>)}</section></aside>
 <section><div className="eh-row"><h2>{f?'Evaluation queue':'Assignment deadlines'} · {list.length}</h2><Link to={base+'assignments'}>Assignments ↗</Link></div>
 {!!list.length&&<input type="search" value={filter} onChange={e=>setFilter(e.target.value)} placeholder={f?'Search student, roll, subject or task':'Search subject or task'} aria-label="Search assignments"/>}
 <div className="eh-scroll">{matches.map(t=><Link key={t.id+t.roll} className="eh-task" to={base+'assignments'}><div><b>{t.title}</b><small>{t.course}{f?' · '+t.person+' ('+t.roll+')':''}</small></div><span className={!f&&t.due<d.today?'eh-late':''}>{f?'Submitted '+date(t.submitted):t.due===d.today?'Due today':(t.due<d.today?'Overdue · ':'Due ')+date(t.due)}</span></Link>)}</div>
 {!matches.length&&<p>{list.length?'No matching work.':f?'No submissions awaiting evaluation.':'No pending assignments.'}</p>}</section>
 <section><h2>{f?'Submission status':'Latest graded exams'}</h2>
 {f?<><p>{tasks.length} assigned across all students</p>{[['Completed',tasks.length-pending.length],['Awaiting grades',waiting.length],['Pending submission',pending.length],['Of these, overdue',late.length]].map(([k,v])=><div className="eh-task" key={k}>{k}<b>{v}</b></div>)}</>:<>
 {d.classes.flatMap(c=>c.tests.map(t=>({...t,subject:c.subject,result:c.people[0]?.results.find(r=>r.test_id===t.id)}))).filter(t=>t.result).sort((a,b)=>b.held.localeCompare(a.held)).slice(0,4).map(t=><Link to={base+'performance'} className="eh-task" key={t.id}><div>{t.title}<small>{t.subject} · {date(t.held)}</small></div><b>{t.result.points}/{t.maximum}</b></Link>)}
 {!people.some(p=>p.results.length)&&<p>No exam marks published yet.</p>}</>}</section></div></div>
}
export default function EduHome({faculty}){
 const [d,set]=useState(null),[error,fail]=useState(''),[busy,loading]=useState(true),[tick,reload]=useState(0)
 useEffect(()=>{
 let active=true,inFlight=false
 async function load(){
 if(inFlight)return
 inFlight=true
 try{
 const data=await erp('/progress')
 if(!active)return
 if(data.faculty!==faculty||!Array.isArray(data.classes)){set(null);throw Error('Check your account role and sign in again.')}
 set({...data,time:new Date().toLocaleTimeString('en-GB')});fail('')
 }catch(e){if(active)fail(e.message)}finally{inFlight=false;if(active)loading(false)}
 }
 load()
 const refresh=()=>{if(!document.hidden)load()}
 const timer=setInterval(refresh,30000)
 window.addEventListener('focus',refresh)
 return ()=>{active=false;clearInterval(timer);window.removeEventListener('focus',refresh)}
 },[tick,faculty])
 const refresh=()=>{loading(true);reload(t=>t+1)}
 return <>{error&&<div className="eh" role="alert">{d?'Showing last successful update. ':''}Dashboard unavailable · {error}<button onClick={refresh}>Retry</button></div>}{d?<Overview d={d} time={d.time} refresh={refresh} busy={busy}/>:busy&&<p>Loading academic records…</p>}</>
}
