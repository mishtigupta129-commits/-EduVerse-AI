import React,{useEffect,useState} from 'react'
import {Link,useLocation} from 'react-router-dom'
import {Users,GraduationCap,BookOpen,CalendarDays,LayoutDashboard,Settings,BarChart3,LogOut,Sun,Moon,RefreshCw,Download,Pencil,X,ShieldCheck} from 'lucide-react'
import './students.css'
const nav={dashboard:['Dashboard',LayoutDashboard],students:['Students',GraduationCap],faculty:['Faculty',Users],courses:['Courses',BookOpen],events:['Events',CalendarDays],reports:['Reports',BarChart3],settings:['Settings',Settings]}
const avg=a=>a.length?a.reduce((n,x)=>n+Number(x),0)/a.length:null
const pct=x=>x==null?'—':Number(x.toFixed(1))+'%'
const groups=['A','B','C','D']
const stamp=x=>x.slice(0,16).replace(' ','T')
function prepare(d){
 const users=d.users.map(u=>{
 const links=d.teaching.filter(t=>t.faculty_id===u.roll)
 const rows=d.attendance.filter(r=>r.roll===u.roll)
 const total=rows.reduce((n,r)=>n+Number(r.total),0),present=rows.reduce((n,r)=>n+Number(r.attended),0)
 const seed=Number(u.roll.slice(3))||1; if(!total)u.demo.push('att');const att=total?100*present/total:65+(seed*37%340)/10
 const subjects=d.teaching.filter(t=>t.section===u.section).map(t=>{
 const grades=[...d.exams,...d.grades].filter(r=>r.roll===u.roll&&r.subject===t.subject)
 return {...t,score:avg(grades.map(r=>r.score)),a:rows.find(r=>r.subject===t.subject)}
 })
 const recorded=avg(subjects.map(s=>s.score).filter(x=>x!=null));if(recorded==null)u.demo.push('score');const score=recorded??(58+(seed*59%400)/10)
 const flags=[att!=null&&att<d.settings.attendance?'Attendance':'',score!=null&&score<d.settings.score?'Score':''].filter(Boolean).join(' + ')
 return {...u,department:"CSE",course:"B.Tech CSE",semester:5,...u.profile,links,subjects,total,present,att,score,flags,status:u.disabled?'Suspended':'Active'}
 })
 return {...d,users}
 }
function csv(rows,page){
 const esc=x=>'"'+String(x??'').replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"'
 const blob=new Blob(['\ufeff'+rows.map(r=>r.map(esc).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'})
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='EduVerse-'+page+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function Stats({items}){return <div className="oa-stats">{items.map(([label,value,Icon,path])=>{
 const info=<><Icon size={20}/><small>{label}</small><strong>{value}</strong></>
 return path?<Link key={label} to={'/admin/'+path}>{info}</Link>:<article key={label}>{info}</article>
})}</div>}
function Edit({modal:[kind,u],close,save,d,error,busy,token}){
 const old=!!u;u=u||{}
 const student=kind==='Student',person=student||kind==='Faculty'
 const id=student?'CSE':'FAC'
 const next=id+String(1+Math.max(0,...d.users.filter(x=>x.roll.startsWith(id)).map(x=>Number(x.roll.slice(3))||0))).padStart(3,'0')
 const field=(name,title,type='text',required=true,value=u[name],readOnly=false)=><label>{title}<input {...{name,type,required,readOnly}} defaultValue={value??''} maxLength={type==='password'?128:100} minLength={type==='password'?12:undefined} min={0} max={type==='number'?100:undefined} autoComplete={type==='password'?'new-password':'off'}/></label>
 const select=(name,title,options,value)=><label>{title}<select name={name} defaultValue={value}>{options.map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
 const [issue,notify]=useState('')
 const [reading,R]=useState(false)
 async function download(level){
 try{
 const doc=await request(token,{action:'document',level,roll:u.roll})
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([Uint8Array.from(atob(doc.data),c=>c.charCodeAt(0))],{type:'application/octet-stream'}))
 a.download=u.roll+'-class-'+level+'.'+doc.ext
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
 }catch(e){notify(e.message)}
 }
 async function submit(e){
 e.preventDefault()
 const b=Object.fromEntries(new FormData(e.currentTarget))
 R(true);notify('')
 try{
 for(const k of ['file10','file12']){
 const f=b[k];delete b[k]
 if(!f?.size)continue
 if(f.size>2097152)throw Error('Maximum file size is 2 MB.')
 b[k]=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=()=>no(Error('Cannot read file'));r.readAsDataURL(f)})
 }
 }catch(err){notify(err.message);return}finally{R(false)}
 for(const k of u.demo||[])if(String(b[k])===String(u[k]))delete b[k]
 if(person)save({...b,action:'person',role:kind,create:!old})
 }
 return <div className="oa-overlay"><article role="dialog" aria-modal="true" aria-label={kind}><div className="oa-line"><h2>{kind==='Record'?u.name+' · '+u.roll:kind==='Settings'||kind==='Password'?kind:(old?'Edit ':'Add ')+kind}</h2><button aria-label="Close" disabled={busy} onClick={close}><X size={18}/></button></div>
 {u.demo?.length>0&&<p>Demo fields · {u.demo.map(k=>header[fields.indexOf(k)]).join(", ")}</p>}
 {issue&&<p role="alert">{issue}</p>}
 {kind==='Record'?<><p>{u.email} · CSE–{u.section} · {u.total?u.present+'/'+u.total+' attended':'Demo attendance '+pct(u.att)}</p><div className="oa-grid">{Object.entries({'Semester':u.semester,'Phone':u.phone,'Personal email':u.personalEmail,'Father / guardian':u.guardian,'Guardian phone':u.guardianPhone,'Mother':u.mother,'Mother phone':u.motherPhone,'Parent email':u.parentEmail,'Mentor':u.mentor,'Mentor phone':u.mentorPhone,'Registration':u.registration,'Grievance':u.grievance,'CGPA':u.cgpa,'Class 10':u.tenth,'Class 12':u.twelfth}).map(([k,v])=><div key={k}><small>{k}</small><div>{v||'—'}</div></div>)}</div>
 <div className="oa-flex">{[10,12].filter(n=>!d.docs.some(x=>x.roll===u.roll&&x.levelno===n)).map(n=><button key={n} onClick={()=>sampleSheet(u,n)}>Demo class {n} CSV</button>)}{d.docs.filter(x=>x.roll===u.roll).map(x=><button key={x.levelno} onClick={()=>download(x.levelno)}>Download class {x.levelno} marksheet</button>)}</div><h2>Subject records</h2>{u.subjects.map(t=><div className="oa-line" key={t.subject}><b>{t.subject}</b><small>Attendance {t.a?pct(100*t.a.attended/t.a.total):'—'} · Score {pct(t.score)}</small></div>)}</>:<form onSubmit={submit}><div className="oa-grid">
 <h3>Student information</h3>
 {field('roll','Student ID','text',true,u.roll||next,old)}{field('name','Full name')}{field('phone','Phone','tel',false)}{field('personalEmail','Personal email','email',false)}{field('email','College email · login','email')}{field('password',old?'New password · optional':'Password · 12+ characters','password',!old)}
 <h3>Parent / guardian details</h3>
 {field('guardian','Father or guardian','text',false)}{field('mother','Mother','text',false)}{field('guardianPhone','Father or guardian phone','tel',false)}{field('motherPhone','Mother phone','tel',false)}{field('parentEmail','Parents email','email',false)}
 <h3>Academic details · B.Tech CSE</h3>
 {old?field('section','Section','text',true,u.section,true):select('section','Section',groups.map(x=>[x,x]))}
 {select('semester','Semester',Array.from({length:8},(_,i)=>[i+1,i+1]),u.semester||5)}
 <label>Attendance · automatic<input readOnly value={(u.demo?.includes('att')?'Demo ':'')+pct(u.att)}/></label>
 {field('cgpa','Official result / CGPA','text',false)}{field('mentor','Mentor','text',false)}{field('mentorPhone','Mentor phone','tel',false)}
 <h3>Marksheets · PDF, JPG or PNG up to 2 MB each</h3>
 {[10,12].map(n=><label key={n}>Class {n} {d.docs.some(x=>x.roll===u.roll&&x.levelno===n)?'· replace existing':'marksheet'}<input name={'file'+n} type="file" accept=".pdf,.png,.jpeg,.jpg"/></label>)}
 {field('tenth','Class 10 result','text',false)}{field('twelfth','Class 12 result','text',false)}
 <h3>Registration & grievance</h3>
 {select('registration','Course registration',['Not recorded','Registered','Pending','Cancelled'].map(x=>[x,x]),u.registration)}
 {select('grievance','Grievance status',['Not recorded','No grievance','Open','In review','Resolved'].map(x=>[x,x]),u.grievance)}
 </div>{error&&<p role="alert">{error}</p>}<button className="oa-primary" disabled={busy||reading}>{busy?'Saving…':'Save changes'}</button></form>}</article></div>
}
const fields=['name','roll','section','phone','personalEmail','email','guardian','mother','guardianPhone','motherPhone','parentEmail','tenth','twelfth','att','score','cgpa','mentor','mentorPhone','department','course','semester','registration','grievance','status']
const header=['Student','Student ID','Section','Phone','Personal email','College email','Father / guardian','Mother','Father phone','Mother phone','Parents email','10th marksheet','12th marksheet','Attendance','Score','Result / CGPA','Mentor','Mentor phone','Department','Course','Semester','Registration','Grievance','Status']
function values(u){
 return fields.map(k=>{const v=['att','score'].includes(k)?pct(u[k]):u[k];return String(v)+(u.demo.includes(k)?' *':'')})
}
function sampleSheet(u,n){
 csv([['DEMO ONLY - not an official document'],['Student ID','Student','Class','Illustrative result'],[u.roll,u.name,n,n===10?u.tenth:u.twelfth]],'Demo-'+u.roll+'-'+n)
}
async function request(token,data){
 const res=await fetch((import.meta.env.VITE_ERP_API_URL || "http://127.0.0.1:5055") + "/registry",{method:data?'POST':'GET',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(15000)})
 const result=await res.json()
 if(!res.ok)throw Object.assign(Error(result),{status:res.status})
 return result
}
export default function Directory(){
 const [d,D]=useState(),token=sessionStorage.getItem('evtoken'),[error,E]=useState(''),[busy,B]=useState(false),[modal,M]=useState(null),[msg,N]=useState('')
 const [q,Q]=useState(''),[sec,S]=useState(''),[sem,T]=useState(''),[status,H]=useState(''),[idx,I]=useState(0)
 const reset=()=>{Q('');S('');T('');H('');I(0)}
 useEffect(()=>{load()},[])
 useEffect(()=>{
 if(d&&!busy&&new URLSearchParams(location.search).get('create')==='1'){
 history.replaceState(history.state,'',location.pathname)
 open('Student')
 }
 },[d,busy])
 async function load(action){
 B(true);E('');N('')
 const id=token
 try{
 if(action){await request(id,{...action,rev:d.rev});M(null);N('Changes saved.');if(action.create)reset()}
 D(prepare(await request(id)))
 }catch(e){if(e.status===401){sessionStorage.removeItem('evtoken');location.replace('/login');return}E(e.message==='Failed to fetch'?'Start backend/erp.cjs and open localhost:5173.':e.message)}finally{B(false)}
 }
 const open=(k,u)=>{E('');N('');M([k,u])}
 useEffect(()=>{
 const roll=new URLSearchParams(location.search).get('review')
 if(d&&!busy&&roll){
 const user=d.users.find(x=>x.roll===roll)
 history.replaceState(history.state,'',location.pathname)
 if(user)open('Student',user)
 else E('This student is no longer available.')
 }
 },[d,busy])
 const list=(d?.users||[]).filter(u=>(!sec||u.section===sec)&&(!sem||String(u.semester)===sem)&&(!status||status===u.status)&&[u.name,u.email,u.roll,u.phone,u.mentor].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
 const active=list.filter(u=>!u.disabled).length,last=Math.max(0,Math.ceil(list.length/15)-1),page=Math.min(idx,last)
 const filter=(label,options,val,set)=><select aria-label={label} value={val} onChange={e=>{set(e.target.value);I(0)}}><option value="">All {label}</option>{options.map(x=><option key={x} value={x}>{label==='semesters'?'Semester ':label==='sections'?'CSE–':''}{x}</option>)}</select>
 return <div className="oa"><header><div><h1>Student Management</h1><small>B.Tech CSE · {d?d.users.length+' registered students':'Academic records'}</small></div>
 {d&&<div className="oa-flex"><button disabled={busy} onClick={()=>load()}><RefreshCw size={16}/>Refresh</button><button disabled={busy} className="oa-primary" onClick={()=>open('Student')}>＋ Add Student</button></div>}</header>
 {!modal&&error&&<p role="alert">{error}</p>}{msg&&<small role="status">{msg}</small>}
 {!d?<article>{busy?'Loading student records…':<button onClick={()=>load()}>Retry</button>}</article>:<>
 <Stats items={[[ 'Selected students',list.length,GraduationCap],['Active students',active,Users],['Inactive students',list.length-active,ShieldCheck]]}/>
 <article><h2>Student register</h2><small>* Demo value for a missing field. Open View for documents. Scroll sideways for more details.</small><div className="oa-flex">{filter('sections',groups,sec,S)}{filter('semesters',[1,2,3,4,5,6,7,8],sem,T)}<input type="search" aria-label="Search" value={q} onChange={e=>{Q(e.target.value);I(0)}} placeholder="Name, ID, email or phone"/>{filter('statuses',['Active','Suspended'],status,H)}<button onClick={reset}>Reset</button><button disabled={!list.length} onClick={()=>csv([header,...list.map(values)],'Students')}><Download size={15}/>Export CSV</button></div>
 <div className="oa-table"><table><thead><tr>{[...header,'Actions'].map(k=><th key={k}>{k}</th>)}</tr></thead><tbody>{list.slice(page*15,page*15+15).map(u=><tr key={u.roll}>{values(u).map((v,i)=><td key={i}>{i===header.length-1?<span className={'oa-tag '+(u.disabled?'':'ok')}>{v}</span>:(i===11||i===12)?<button onClick={()=>open("Record",u)}>{v} · {d.docs.some(x=>x.roll===u.roll&&x.levelno===(i===11?10:12))?"File":"Demo CSV"}</button>:v}</td>)}<td><div className="oa-flex"><button onClick={()=>open('Record',u)}>View</button><button disabled={busy} onClick={()=>open('Student',u)}>Edit</button><button disabled={busy} onClick={()=>{if(confirm((u.disabled?'Restore':'Suspend')+' login for '+u.name+'?'))load({action:'status',roll:u.roll,disabled:u.disabled?0:1})}}>{u.disabled?'Restore':'Suspend'}</button></div></td></tr>)}</tbody></table></div>
 {!list.length&&<p>No matching students. Try Reset to see all sections.</p>}
 <div className="oa-flex"><small>Page {page+1} of {last+1} · {list.length} records</small><button disabled={!page} onClick={()=>I(page-1)}>Previous</button><button disabled={page>=last} onClick={()=>I(page+1)}>Next</button></div><small>Score averages graded assignments and exams by subject. A dash means no records. Semester defaults to 5 unless edited.</small></article>
 {modal&&<Edit {...{modal,d,error,busy,token}} close={()=>{M(null);E('')}} save={load}/>}</>}</div>
}
