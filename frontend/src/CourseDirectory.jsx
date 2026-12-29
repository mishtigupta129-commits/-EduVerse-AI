import React,{useEffect,useState} from 'react'
import {BookOpen,Archive,GraduationCap,Download,RefreshCw,Plus,X,Pencil} from 'lucide-react'
import {erp} from './erp'
import './catalogue.css'
const sections=['A','B','C','D']
function exportRows(rows){
 const data=[['Course','Code','Department','Semester','Credits','Status','Metadata',...sections.map(s=>'Section '+s)],...rows.map(r=>[r.subject,r.code,r.department,r.semester,r.credits,r.status,r.sample?'Demo':'Saved',...sections.map(s=>r.links.find(l=>l.section===s)?.name||'Unassigned')])]
 const raw=data.map(row=>row.map(v=>'"'+String(v).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\ufeff'+raw],{type:'text/csv;charset=utf-8'}));a.download='EduVerse-Courses.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function Editor({course:r,d,close,save,busy,error}){
 const [alloc,set]=useState(()=>Object.fromEntries(sections.map(s=>[s,r.links.find(t=>t.section===s)?.faculty_id||''])))
 const other=d.links.filter(t=>t.subject!==r.subject)
 const field=(key,label,max)=><label>{label}<input name={key} required maxLength={max} defaultValue={r[key]} readOnly={key==='subject'&&!r.create}/></label>
 function submit(e){
 e.preventDefault()
 const v=Object.fromEntries(new FormData(e.currentTarget))
 save({...v,action:'courseSave',create:!!r.create,credits:Number(v.credits),semester:Number(v.semester),allocations:alloc,confirmDetails:!!v.confirmDetails})
 }
 return <div className="veil"><form role="dialog" aria-label="Course details" onSubmit={submit}><header><h2>{r.create?'Add course':'Edit course'}</h2><button type="button" aria-label="Close" disabled={busy} onClick={close}><X size={16}/></button></header>
 <div className="fields">{field('subject','Course name',100)}{field('code','Course code',24)}{field('department','Department',80)}
 <label>Semester<select name="semester" defaultValue={r.semester}>{[1,2,3,4,5,6,7,8].map(n=><option key={n}>{n}</option>)}</select></label>
 <label>Credits<input type="number" name="credits" required min="0" max="30" defaultValue={r.credits}/></label>
 {!!r.sample&&<label><input type="checkbox" name="confirmDetails"/> I verified the code, department, semester and credits</label>}</div>
 <h2>Teaching assignments</h2><small>One subject per section for each teacher, up to three sections. Sections with academic records are locked.</small>
 <div className="fields">{sections.map(s=>{
 const link=r.links.find(t=>t.section===s)
 return <label key={s}>Section {s}{link?.locked?' · Locked':''}<select disabled={link?.locked} value={alloc[s]} onChange={e=>set({...alloc,[s]:e.target.value})}><option value="">Unassigned</option>
 {d.teachers.map(t=>{
 const used=other.filter(l=>l.faculty_id===t.roll)
 const reason=t.disabled?'Inactive':used.some(l=>l.section===s)?'Already teaching':used.length+sections.filter(k=>k!==s&&alloc[k]===t.roll).length>=3?'At limit':''
 return <option value={t.roll} key={t.roll} disabled={!!reason&&t.roll!==link?.faculty_id}>{t.name} · {t.roll}{reason?' · '+reason:''}</option>})}</select></label>})}</div>
 {error&&<p role="alert">{error}</p>}<button className="primary" disabled={busy}>{busy?'Saving…':'Save course'}</button></form></div>
}
export default function Catalogue(){
 const [d,D]=useState(null),[edit,M]=useState(null),[busy,B]=useState(true),[error,E]=useState(''),[msg,N]=useState(''),[filters,F]=useState({})
 const open=r=>{E('');N('');M(r)}
 async function run(action){
 B(true);N('');E('')
 try{
 if(action){await erp('/registry',{...action,rev:d.rev});M(null);N(action.subject+' saved.');F({})}
 D(await erp('/registry',{action:'courseList'}))
 }catch(e){E(e.message)}finally{B(false)}
 }
 useEffect(()=>{run()},[])
 useEffect(()=>{
 if(d&&!busy&&new URLSearchParams(location.search).get('create')==='1'){
 history.replaceState(history.state,'',location.pathname)
 open({create:true,department:'Computer Science',semester:5,credits:3,links:[]})
 }
 },[d,busy])
 const rows=(d?.rows||[]).map(r=>({...r,status:r.archived?'Archived':'Active',links:d.links.filter(t=>t.subject===r.subject).map(t=>{const teacher=d.teachers.find(u=>u.roll===t.faculty_id);return {...t,name:teacher?.name||t.faculty_id,inactive:teacher?.disabled}})}))
 const active=rows.filter(r=>!r.archived).length
 const visible=rows.filter(r=>['department','status','semester'].every(k=>!filters[k]||String(r[k])===filters[k])&&(!filters.section||r.links.some(t=>t.section===filters.section))&&[r.code,r.subject,r.department,...r.links.flatMap(t=>[t.name,t.faculty_id])].join(' ').toLowerCase().includes((filters.q||'').trim().toLowerCase()))
 const select=(key,items,hint)=><select aria-label={hint} value={filters[key]||''} onChange={e=>F({...filters,[key]:e.target.value})}><option value="">{hint}</option>{items.map(v=><option key={v} value={v}>{key==='semester'?'Semester ':key==='section'?'Section ':''}{v}</option>)}</select>
 return <div className="evcat"><header><div><h1>Course Management</h1><small>Course catalogue and faculty assignments by section</small></div><button className="primary" disabled={!d||busy} onClick={()=>open({create:true,department:'Computer Science',semester:5,credits:3,links:[]})}><Plus size={16}/> Add Course</button></header>
 <div className="metrics">{[['Total Courses',rows.length,BookOpen,''],['Active Courses',active,GraduationCap,'Active'],['Archived Courses',rows.length-active,Archive,'Archived']].map(([label,n,Icon,status])=><button key={label} onClick={()=>F({status})}><div><small>{label}</small><strong>{d?n:'—'}</strong></div><Icon/></button>)}</div>
 {!edit&&error&&<p role="alert">{error}</p>}{msg&&<p role="status">{msg}</p>}
 <article><header><div><h2>Course catalogue</h2><small>{busy?'Loading…':visible.length+' courses'}</small></div>
 <input type="search" placeholder="Course, code or faculty" aria-label="Search courses" value={filters.q||''} onChange={e=>F({...filters,q:e.target.value})}/>
 {select('department',[...new Set(rows.map(r=>r.department))],'All departments')}{select('semester',[1,2,3,4,5,6,7,8],'All semesters')}{select('section',sections,'All sections')}{select('status',['Active','Archived'],'All statuses')}
 <button onClick={()=>F({})}>Reset</button><button disabled={busy} aria-label="Refresh" onClick={()=>run()}><RefreshCw size={16}/></button><button disabled={!visible.length} onClick={()=>exportRows(visible)}><Download size={16}/> Export CSV</button></header>
 <p className="tip">* Suggested course details. Confirm them in Edit. Archiving changes the catalogue only and preserves teaching access.</p>
 <div className="scroll"><table><thead><tr>{['Course','Department','Faculty by section','Semester','Credits','Status','Actions'].map(k=><th key={k}>{k}</th>)}</tr></thead><tbody>
 {visible.map(r=><tr key={r.subject}><td><div className="person"><span><BookOpen size={18}/></span><div><b>{r.subject}</b><small>{r.code}{r.sample?' *':''}</small></div></div></td><td>{r.department}</td>
 <td>{sections.map(s=>{const l=r.links.find(t=>t.section===s);return <div key={s}><small>{s}</small>{l?l.name+(l.inactive?' (inactive)':''):'—'}</div>})}</td>
 <td>{r.semester}</td><td>{r.credits}</td><td><em className={r.archived?'off':''}>{r.status}</em></td><td><div className="actions">{!r.archived&&<button disabled={busy} onClick={()=>open(r)}><Pencil size={14}/>Edit</button>}<button disabled={busy} onClick={()=>{if(confirm((r.archived?'Restore ':'Archive ')+r.subject+' in the catalogue? Teaching access stays unchanged.'))run({action:'courseArchive',subject:r.subject,archived:r.archived?0:1})}}>{r.archived?'Restore':'Archive'}</button></div></td></tr>)}</tbody></table></div>
 {!busy&&!visible.length&&<p className="tip">No matching courses. Reset filters or add a course.</p>}</article>
 {edit&&<Editor course={edit} {...{d,busy,error}} close={()=>open(null)} save={run}/>}</div>
}
