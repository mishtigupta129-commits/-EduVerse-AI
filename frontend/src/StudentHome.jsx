import React,{useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {ArrowUpRight,CalendarDays,ClipboardList,ChartColumn,CalendarCheck,Clock,Lightbulb,Bell,BookOpen} from 'lucide-react'
import {erp} from './erp'
import './studentHome.css'
const pct=n=>n==null?'—':Math.round(n*10)/10+'%'
const date=(s,opts={day:'numeric',month:'short'})=>new Date(s).toLocaleDateString('en-GB',{timeZone:'Asia/Kolkata',...opts})
function Books(){
 return <svg className="books" viewBox="0 0 340 160" aria-hidden="true">
 <ellipse cx="181" cy="83" rx="155" ry="53" transform="rotate(-14 181 83)" fill="none" stroke="#ffffff44" strokeDasharray="5 5"/>
 <g fill="#ffda82"><path d="M69 41l4 11 11 4-11 4-4 11-4-11-11-4 11-4zM268 17l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/><circle cx="292" cy="107" r="4"/></g>
 <g transform="translate(13 0)"><ellipse cx="168" cy="143" rx="107" ry="9" fill="#17197155"/>
 {[['#6155f5',0,0],['#23b9b5',15,-20],['#ffae50',-3,-40]].map(([c,x,y])=><g key={c} transform={'translate('+x+' '+y+')'}><rect x="85" y="121" width="148" height="22" rx="7" fill={c}/><path d="M153 125h80v14h-80q-7-7 0-14" fill="#fff5dd"/><path d="M99 125v14m6-14v14m31-14v14" stroke="#fff9" strokeWidth="3"/></g>)}
 <g transform="rotate(-9 164 50)"><path d="M112 46v28q48 21 98 0V46" fill="#141c53"/><path d="M78 43l82-30 84 30-84 31z" fill="#252c75" stroke="#a8b7ff" strokeWidth="2"/><path d="M160 43l66 6v35" fill="none" stroke="#ffcf60" strokeWidth="3"/><circle cx="160" cy="43" r="5" fill="#ffc455"/><path d="M226 73l-6 23h12z" fill="#ffcc62"/></g></g></svg>
}
function Title({icon:I,title,to}){
 return <header><h2><I size={19}/>{title}</h2><Link to={'/student/'+to}>View all <ArrowUpRight size={15}/></Link></header>
}
export default function StudentHome(){
 const [d,set]=useState(),[error,fail]=useState(false),[mode,choose]=useState('Score'),[late,show]=useState(false)
 useEffect(()=>{
  let active=true
  const load=()=>erp('/student-home').then(v=>{if(active){set(v);fail(false)}}).catch(()=>{if(active)fail(true)})
  load();window.addEventListener('focus',load)
  return ()=>{active=false;window.removeEventListener('focus',load)}
 },[])
 if(error)return <button onClick={()=>location.reload()}>Could not load dashboard. Retry ↻</button>
 if(!d)return <p role="status">Loading your dashboard…</p>
 const {subjects,tasks,inbox,day,threshold}=d
 const rows=subjects.map(s=>({...s,attendance:s.n?100*s.attended/s.n:null}))
 const scores=rows.filter(s=>s.score!=null).sort((a,b)=>a.score-b.score)
 const avg=scores.length?scores.reduce((a,b)=>a+b.score,0)/scores.length:null
 const n=rows.reduce((a,b)=>a+b.n,0),att=rows.reduce((a,b)=>a+b.attended,0)
 const low=rows.filter(s=>s.n&&s.attendance<threshold).sort((a,b)=>a.attendance-b.attendance)
 const pending=tasks.filter(t=>!t.done).sort((a,b)=>a.due.localeCompare(b.due))
 const due=pending.filter(t=>t.due>=day),past=pending.filter(t=>t.due<day).reverse()
 const list=late?past:due,done=tasks.length-pending.length
 const focus=low[0],target=focus&&threshold<100?Math.ceil((threshold*focus.n-focus.attended*100)/(100-threshold)):0
 const cards=[
 [ChartColumn,'Average score',pct(avg),scores.length+' subjects graded','performance','#9786ff'],
 [CalendarCheck,'Attendance',pct(n?att*100/n:null),att+' of '+n+' classes attended','attendance','#22c9aa'],
 [ClipboardList,'Assignments',tasks.length?done+' / '+tasks.length:'—',tasks.length?pct(done*100/tasks.length)+' submitted':'No coursework yet','assignments','#509aff'],
 [Clock,'Pending work',pending.length,past.length?past.length+' overdue':due.filter(t=>t.due===day).length+' due today','assignments','#ffac50']]
 return <div className="sd">
 <section className="welcome"><div><small><CalendarDays size={15}/>{date(day,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</small>
 <h1>Welcome back, {d.name.split(' ')[0]}!</h1>
 <p>{due.length?'Next up · '+due[0].title+' · '+(due[0].due===day?'Due today':'Due '+date(due[0].due)):past.length?'Review your overdue assignments.':'You have no upcoming deadlines.'}</p></div><Books/></section>
 <div className="stats">{cards.map(([I,title,val,sub,to,c])=><Link key={title} to={'/student/'+to} style={{'--tone':c}}><i><I size={21}/></i><small>{title}</small><strong>{val}</strong><small>{sub}</small></Link>)}</div>
 <div className="columns">
 <section><Title title="Subject overview" icon={ChartColumn} to={mode==='Score'?'performance':'attendance'}/>
 <div className="switch">{['Score','Attendance'].map(x=><button key={x} aria-pressed={mode===x} onClick={()=>choose(x)}>{x}</button>)}</div>
 {rows.map(r=>{const val=mode==='Score'?r.score:r.attendance
 return <div className="bar" key={r.subject}><span>{r.subject}</span><div><div style={{width:(val||0)+'%',background:val!=null&&mode!=='Score'&&val<threshold?'#fb9850':undefined}}/></div><b>{pct(val)}</b></div>})}
 {!rows.length&&<p>No subjects assigned yet.</p>}
 </section>
 <section><Title title="Assignment deadlines" icon={ClipboardList} to="assignments"/>
 <div className="switch">{[due,past].map((l,i)=><button key={i} aria-pressed={late===!!i} onClick={()=>show(!!i)}>{i?'Overdue':'Upcoming'} · {l.length}</button>)}</div>
 {list.slice(0,4).map((t,i)=><Link className="task" key={i} to="/student/assignments"><div className="cal">{date(t.due,{month:'short'})}<b>{t.due.slice(-2)}</b></div><div><b>{t.title}</b><small>{t.subject}</small></div>{(late||t.due===day)&&<em>{late?'Overdue':'Today'}</em>}</Link>)}
 {!list.length&&<p>{late?'No overdue assignments.':'No upcoming deadlines.'}</p>}</section>
 <section><Title title="Study priorities" icon={Lightbulb} to="recommendations"/>
 <Link className="tip" to={focus?'/student/attendance':'/student/resources'}><CalendarCheck size={20}/><div><b>{focus?'Attendance below '+threshold+'%':scores.length?'Review '+scores[0].subject:'Learning resources'}</b><p>{focus?focus.subject+' is at '+pct(focus.attendance)+'. '+(target?'Attend the next '+target+(target===1?' class':' classes')+' to reach '+threshold+'%.':'Check your attendance record.'):scores.length?'Your lowest recorded average is '+pct(scores[0].score)+'. Revisit the course materials.':'Browse your course materials.'}</p></div></Link>
 <Link className="tip" to="/student/performance"><BookOpen size={20}/><div><b>Strongest subject</b><p>{scores.length?scores.at(-1).subject+' · '+pct(scores.at(-1).score)+' average':'Waiting for graded assessments.'}</p></div></Link>
 </section>
 <section><Title title="Recent notifications" icon={Bell} to="notifications"/>
 {inbox.map((m,i)=><Link key={i} className="notice" to="/student/notifications"><i className={Number(m.seen)?'seen':''}/><div><b>{m.title}</b><small>{m.sender}</small></div><small>{date(Number(m.stamp))}</small></Link>)}
 {!inbox.length&&<p>No notifications yet.</p>}</section>
 </div></div>
}
