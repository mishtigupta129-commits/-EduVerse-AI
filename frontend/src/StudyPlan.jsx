import React,{useEffect,useState,useRef} from 'react'
import {Link} from 'react-router-dom'
import {Sparkles,CalendarDays,ArrowRight,Check,Clock,Target,BookOpen,ClipboardList,CalendarCheck,ChevronRight,X,RotateCcw} from 'lucide-react'
import {erp} from './erp'
import './studyPlan.css'
const path='/study-plan'
const practice=[
 [/deep learning/i,'Trace a CNN','Draw a convolution layer and calculate its output size.','Compare max pooling with average pooling on a 4 × 4 grid.'],
 [/operating systems/i,'Practice CPU scheduling','Draw a Gantt chart for three processes using FCFS.','Repeat with round robin and compare waiting times.'],
 [/database|dbms/i,'Review SQL joins','Write an inner join between students and courses.','Use a left join and explain which rows changed.'],
 [/java/i,'Practice exception handling','Write a method that throws an exception for invalid input.','Test it with valid and invalid values.'],
 [/network/i,'Compare TCP and UDP','Sketch the TCP handshake.','Choose a protocol for file transfer and justify it.'],
 [/software engineering/i,'Design a test case','Write the expected behavior for a login form.','Add a boundary case and an invalid input.'],
 [/data structures/i,'Practice tree traversal','Draw a binary tree with seven nodes.','List the preorder and inorder sequences.']
]
function plan(d){
 const a=[]
 const add=(type,s,title,why,min,steps,route,rank)=>a.push({type,s,title,why,min,steps,route,rank,key:JSON.stringify([type,s,title])})
 for(const t of d.tasks.filter(x=>!x.done).sort((x,y)=>x.due.localeCompare(y.due))){
 const diff=(Date.parse(t.due)-Date.parse(d.day))/86400000
 if(diff>7)continue
 add('Assignment',t.subject,t.title,diff<0?'Overdue since '+t.due:diff===0?'Due today':diff===1?'Due tomorrow':'Due '+t.due,30,[diff<0?'Check whether late submission is open. Contact your instructor if it is closed.':'Read the brief and list the required files.','Work through the first unfinished requirement.','Submit in Assignments and verify the receipt. Checking off this plan does not submit your work.'],'assignments',diff===0?0:diff===1?1:diff<0?3:5+diff)
 }
 for(const r of d.subjects){
 const s=r.subject,score=r.score,att=r.n?100*r.attended/r.n:null
 if(att!=null&&att<d.threshold){
 const n=d.threshold<100?Math.ceil((d.threshold*r.n-100*r.attended)/(100-d.threshold)):0
 add('Attendance',s,'Plan your next classes',+(att.toFixed(1))+'% attendance · '+d.threshold+'% required',5,['Check the '+r.attended+' recorded attendances out of '+r.n+' classes.',n?'Attend the next '+n+(n===1?' class':' classes')+' in a row to reach the target. Set reminders now.':'Discuss your attendance with your mentor.'],'attendance',2+att/100)
 }
 const [,title,x,y]=practice.find(([re])=>re.test(s))||[null,'Recall your latest lesson','Summarize the last lecture without your notes.','Check your summary and correct two gaps.']
 const weak=score!=null&&score<80
 add(weak?'Practice':'Revision',s,title,score==null?'No marks recorded yet':Number(score.toFixed(1))+'% average · '+(weak?'build accuracy':'keep skills fresh'),weak?25:15,[x,y,'Write one question to revisit tomorrow.'],'resources',score==null?9:4+score/100)
 }
 return a.sort((x,y)=>x.rank-y.rank)
}
const icons={Assignment:ClipboardList,Practice:Target,Revision:BookOpen,Attendance:CalendarCheck}
export default function StudyPlan(){
 const [data,set]=useState(),[error,warn]=useState(''),[filter,select]=useState('All'),[active,open]=useState(),[busy,lock]=useState(false)
 const dialog=useRef(),[expanded,expand]=useState(false)
 async function load(){warn('');try{set(await erp(path))}catch(e){warn(e.message)}}
 useEffect(()=>{load()},[])
 useEffect(()=>{if(active)dialog.current.showModal()},[active])
 if(!data)return <div>{error?<button onClick={load}>{error} · Retry</button>:'Preparing your study plan…'}</div>
 const list=plan(data),finished=t=>data.done.includes(t.key),left=list.filter(t=>!finished(t)),next=left[0],count=list.length-left.length
 const pct=list.length?Math.round(100*count/list.length):0
 async function toggle(t){
 lock(true);warn('')
 try{const res=await erp(path,{day:data.day,step:t.key,done:!finished(t)});set({...data,done:res.done});dialog.current.close();open(null)}
 catch(e){warn(e.message)}finally{lock(false)}
 }
 const shown=list.filter(t=>filter==='All'||(filter==='Completed'?finished(t):t.type===filter))
 return <div className="evplan">
 <header><div><h1>Recommendations</h1><p>Your study plan based on marks, attendance and deadlines.</p></div><span><CalendarDays size={16}/>{new Date(data.day).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'long'})}</span></header>
 <section className="focus"><div><span><Sparkles size={17}/> TODAY’S FOCUS</span>
 <h2>{next?next.title:list.length?'All tasks complete':'Ready when your courses are'}</h2>
 <p>{next?next.s+'  ·  '+next.why+'  ·  '+next.min+' min':list.length?'Review your completed tasks below.':'Your daily plan will appear once courses are assigned.'}</p>
 {next&&<button onClick={()=>open(next)}>Start task <ArrowRight size={16}/></button>}</div>
 <div className="dial" style={{'--progress':pct+'%'}}><div><strong>{pct}%</strong>{count} of {list.length} done</div></div></section>
 {error&&<p role="alert">{error}</p>}
 <header><h3>Today’s study plan</h3><span><Clock size={16}/>{left.reduce((n,t)=>n+t.min,0)} min planned · {left.length} remaining</span></header>
 <nav>{['All',...new Set(list.map(t=>t.type)),'Completed'].map(f=><button key={f} aria-pressed={filter===f} onClick={()=>{select(f);expand(false)}}>{f}</button>)}</nav>
 <div className="tiles">{shown.slice(0,expanded?shown.length:6).map(t=>{const I=icons[t.type],done=finished(t)
 return <article key={t.key} className={t.type}><header><span><i><I size={20}/></i>{t.s}</span><small>{done?'Completed':t.type}</small></header>
 <h3>{t.title}</h3><p>{t.why}</p><footer><span><Clock size={15}/>{t.min} min</span><button onClick={()=>open(t)}>View steps <ChevronRight size={16}/></button><button disabled={busy} aria-label={(done?'Undo ':'Complete ')+t.title} title={done?'Undo completion':'Mark complete'} onClick={()=>toggle(t)}>{done?<RotateCcw size={16}/>:<Check size={16}/>}</button></footer></article>})}</div>
 {shown.length>6&&<button style={{justifySelf:"center"}} onClick={()=>expand(!expanded)}>{expanded?"Show fewer":"Show all "+shown.length+" tasks"}</button>}
 {!shown.length&&<p>{filter==='Completed'?'Your completed tasks will appear here.':'No tasks available.'}</p>}
 <dialog ref={dialog} onClose={()=>open(null)} aria-label="Study steps">{active&&<>
 <header>{active.s}<button aria-label="Close" onClick={()=>dialog.current.close()}><X size={18}/></button></header><h2>{active.title}</h2><p>{active.why} · {active.min} min</p>
 <ol>{active.steps.map(x=><li key={x}>{x}</li>)}</ol>
 {error&&<p role="alert">{error}</p>}
 <footer><Link to={'/student/'+active.route}>Open {active.route} ↗</Link><button disabled={busy} onClick={()=>toggle(active)}>{finished(active)?'Undo completion':'Mark complete'}</button></footer></>}</dialog>
 </div>
}
