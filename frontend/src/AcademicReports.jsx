import React,{useEffect,useState} from 'react'
import {Users,CalendarCheck,GraduationCap,AlertCircle,Download,RefreshCw,Printer} from 'lucide-react'
import {erp} from './erp'
import './academic.css'
const tabs=['Overview','Attendance','Performance','At-Risk Students']
const mean=items=>{const a=items.filter(x=>Number.isFinite(x));return a.length?a.reduce((n,x)=>n+x,0)/a.length:null}
const pct=x=>x==null?'—':Number(x.toFixed(2))+'%'
const unique=xs=>[...new Set(xs)].sort()
function metrics(parts){
 const sum=k=>parts.reduce((n,x)=>n+x[k],0)
 const total=sum('total'),present=sum('present'),att=total?100*present/total:null
 const score=mean(parts.map(x=>mean([x.assignment,x.exam])))
 const reason=[att!=null&&att<75?'Attendance below 75%':'',score!=null&&score<40?'Score below 40%':''].filter(Boolean).join(' · ')
 return {total,present,att,score,reason,assignment:mean(parts.map(x=>x.assignment)),exam:mean(parts.map(x=>x.exam)),tests:sum('tests'),graded:sum('graded')}
}
function aggregate(rows){
 return {att:mean(rows.map(x=>x.att)),score:mean(rows.map(x=>x.score)),risk:rows.filter(x=>x.reason).length}
}
function exportCSV(columns,lines,title){
 const data=[columns,...lines].map(row=>row.map(v=>'"'+String(v).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n')
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob(['\ufeff'+data],{type:'text/csv;charset=utf-8'}))
 link.download='EduVerse-'+title+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),20000)
}
export default function AcademicReports(){
 const [data,D]=useState(null),[f,F]=useState(()=>({text:new URLSearchParams(location.search).get('student')||''})),[tab,T]=useState(()=>[1,2,3].find(i=>String(i)===new URLSearchParams(location.search).get('tab'))||0),[error,E]=useState(''),[busy,B]=useState(true),[detail,V]=useState(null)
 async function refresh(){
 B(true);E('')
 try{const d=await erp('/registry',{action:'academicReport'});D({...d,time:new Date().toLocaleTimeString('en-IN')})}
 catch(e){E(e.message)}finally{B(false)}
 }
 useEffect(()=>{refresh()},[])
 const all=data?.rows||[],courses=all.flatMap(x=>x.subjects)
 const match=t=>(!f.subject||t.subject===f.subject)&&(!f.teacher||t.teacher===f.teacher)
 const rows=all.filter(x=>(!f.section||x.section===f.section)&&(!f.semester||String(x.semester)===f.semester)&&[x.name,x.roll].join(' ').toLowerCase().includes((f.text||'').trim().toLowerCase())).map(x=>{const parts=x.subjects.filter(match);return {...x,parts,...metrics(parts)}}).filter(x=>x.parts.length||(!f.subject&&!f.teacher))
 const stats=aggregate(rows),selected=rows.find(x=>x.roll===detail)
 const groups=unique(rows.map(x=>x.section)).map(section=>{const r=rows.filter(x=>x.section===section);return {section,n:r.length,...aggregate(r)}})
 const visible=tab===0?groups:tab===3?rows.filter(x=>x.reason):rows
 const common=['Student','ID','Section','Semester']
 const columns=[['CSE section','Students','Avg. attendance','Avg. score','At risk'],[...common,'Present','Absent','Classes','Attendance','To reach 75%'],[...common,'Graded tasks','Assignment avg.','Tests','Exam avg.','Score'],[...common,'Attendance','Score','Reason']][tab]
 function values(x){
 if(!tab)return ['CSE–'+x.section,x.n,pct(x.att),pct(x.score),x.risk]
 const id=[x.name,x.roll,x.section,x.semester]
 if(tab===1)return [...id,x.present,x.total-x.present,x.total,pct(x.att),x.total?Math.max(0,3*x.total-4*x.present):'—']
 if(tab===2)return [...id,x.graded,pct(x.assignment),x.tests,pct(x.exam),pct(x.score)]
 return [...id,pct(x.att),pct(x.score),x.reason]
 }
 function change(k,v){F({...f,[k]:v});V(null)}
 function select(k,title,items){
 return <select aria-label={title} value={f[k]||''} onChange={e=>change(k,e.target.value)}><option value="">All {title}</option>{unique(items).map(x=><option key={x} value={x}>{k==='section'?'CSE–':k==='semester'?'Semester ':''}{x}</option>)}</select>
 }
 function visit(i){T(i);V(null)}
 const context=[f.section?'CSE–'+f.section:'B.Tech CSE',f.semester?'Sem '+f.semester:'All semesters',f.subject||'All subjects',f.teacher||'All faculty'].join(' · ')
 return <div className="evrep"><header><div><h1>Academic Reports</h1><small>{context} · {busy?'Loading…':data?'Updated '+data.time:'Unavailable'}</small></div>
 <button disabled={busy} onClick={refresh}><RefreshCw size={16}/> Refresh</button><button disabled={!visible.length} onClick={()=>window.print()}><Printer size={16}/> Print</button>
 <button className="primary" disabled={!visible.length||busy} onClick={()=>exportCSV([...columns,'Report scope'],visible.map(x=>[...values(x),context]),tabs[tab])}><Download size={16}/> Export Report</button></header>
 {error&&<p role="alert">{error} {data&&'Showing the previous snapshot.'}</p>}
 <div className="metrics">{[['Students in view',rows.length,Users,0],['Avg. attendance',pct(stats.att),CalendarCheck,1],['Average score',pct(stats.score),GraduationCap,2],['Students at risk',stats.risk,AlertCircle,3]].map(([label,v,Icon,i])=><button key={label} onClick={()=>visit(i)}><div><small>{label}</small><strong>{data?v:'—'}</strong></div><Icon/></button>)}</div>
 <article className="filters"><header><input type="search" placeholder="Search name or roll number" aria-label="Search" value={f.text||''} onChange={e=>change('text',e.target.value)}/>
 {select('section','sections',all.map(x=>x.section))}{select('semester','semesters',all.map(x=>x.semester))}{select('subject','subjects',courses.map(x=>x.subject))}{select('teacher','faculty',courses.map(x=>x.teacher))}
 <button onClick={()=>{F({});visit(0)}}>Reset</button></header>
 <div className="tabs">{tabs.map((t,i)=><button key={t} aria-pressed={tab===i} className={tab===i?'primary':''} onClick={()=>visit(i)}>{t}</button>)}</div></article>
 <article><header><h2>{tabs[tab]} {tab===0?'by section':''}</h2><small>{visible.length} {tab===0?'sections':'students'} · Select a name to view details</small></header>
 <div className="scroll"><table><thead><tr>{columns.map(x=><th key={x}>{x}</th>)}</tr></thead>
 <tbody>{visible.map(x=><React.Fragment key={x.roll||x.section}><tr>{values(x).map((v,i)=><td key={i}>{!i?<button className="drill" onClick={()=>{if(tab)V(detail===x.roll?null:x.roll);else{change('section',x.section);visit(1)}}}>{v} {tab&&detail===x.roll?'−':'↗'}</button>:String(v).endsWith('%')?<div className="meter"><progress max="100" value={parseFloat(v)}/>{v}</div>:i===columns.length-1&&(tab===3||(!tab&&v>0))?<em className="off">{v}</em>:v}</td>)}</tr>
 {selected&&selected.roll===x.roll&&<tr><td colSpan={columns.length}><div className="breakdown">{x.parts.map(t=><div key={t.subject}><b>{t.subject}</b><small>{t.teacher}</small><div>Attendance {t.present}/{t.total} · {pct(metrics([t]).att)}</div><div>Assignments {pct(t.assignment)} · Exams {pct(t.exam)}</div><b>Score {pct(metrics([t]).score)}</b></div>)}</div></td></tr>}</React.Fragment>)}</tbody></table></div>
 {!visible.length&&!busy&&<p className="hint">{tab===3&&rows.length?'No students flagged in this selection.':'No matching records.'}</p>}
 <p className="hint">All recorded dates · Semester filters the student roster (default 5). Attendance below 75% or score below 40% flags a student in the selected scope. Missing data (—) is excluded. Each subject averages assignment and exam percentages equally when both exist. Scores average graded subjects. “To reach 75%” counts consecutive classes to attend.</p></article></div>
}
