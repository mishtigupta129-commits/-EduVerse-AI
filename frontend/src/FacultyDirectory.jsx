import React,{useEffect,useState} from 'react'
import {erp} from './erp'
import {Users,UserCheck,UserX,Download,Plus,RefreshCw,Pencil,X} from 'lucide-react'
import './faculty-register.css'
const loadText=u=>u.links.map(t=>t.section+' · '+t.subject).join(' / ')||'Unassigned'
const count=u=>u.links.reduce((n,t)=>n+Number(t.students),0)
function download(rows){
 const lines=[['Faculty ID','Name','Login email','Phone','Department','Designation','Teaching allocations','Students','Status'],...rows.map(u=>[u.roll,u.name,u.email,u.phone,u.department,u.designation,loadText(u),count(u),u.status])]
 const csv=lines.map(row=>row.map(x=>'"'+String(x).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download='EduVerse-Faculty.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
export default function FacultyRegister(){
 const [d,set]=useState(null),[busy,B]=useState(true),[error,E]=useState(''),[edit,M]=useState(null),[note,N]=useState(''),[q,Q]=useState(''),[status,S]=useState(''),[sec,F]=useState(''),[page,P]=useState(0)
 const reset=()=>{Q('');S('');F('');P(0)}
 async function run(change){
 B(true);E('');N('')
 try{
 if(change){await erp('/registry',{...change,rev:d.rev});M(null);N(change.roll+' saved successfully.');if(change.create)reset()}
 set(await erp('/registry',{action:'facultyList'}))
 }catch(e){E(e.message)}finally{B(false)}
 }
 useEffect(()=>{run()},[])
 useEffect(()=>{
 if(d&&!busy&&new URLSearchParams(location.search).get('create')==='1'){
 history.replaceState(history.state,'',location.pathname)
 open({create:true,roll:next,department:'Computer Science',designation:'Faculty Member'})
 }
 },[d,busy])
 const rows=d?.rows||[],active=rows.filter(u=>!u.disabled).length
 const found=rows.filter(u=>(!status||u.status===status)&&(!sec||(sec==='None'?!u.links.length:u.links.some(t=>t.section===sec)))&&[u.name,u.email,u.roll,u.department,u.designation,u.phone,loadText(u)].join(' ').toLowerCase().includes(q.toLowerCase().trim()))
 const last=Math.max(0,Math.ceil(found.length/10)-1),idx=Math.min(last,page)
 const next='FAC'+String(Math.max(0,...rows.map(r=>Number(r.roll.slice(3))||0))+1).padStart(3,'0')
 const open=u=>{E('');N('');M(u)}
 function field(k,title,type='text',required=true){return <label>{title}<input type={type} name={k} readOnly={k==='roll'&&!edit.create} required={required} defaultValue={edit[k]||''} maxLength={type==='password'?128:k==='phone'?30:100} minLength={type==='password'?12:undefined} autoComplete={type==='password'?'new-password':'off'}/></label>}
 return <div className="evfac"><header><div><h1>Faculty Management</h1><small>Faculty profiles, teaching assignments and login access</small></div><button className="primary" disabled={busy||!d} onClick={()=>open({create:true,roll:next,department:'Computer Science',designation:'Faculty Member'})}><Plus size={17}/> Add Faculty</button></header>
 {!edit&&error&&<p role="alert">{error} <button disabled={busy} onClick={()=>run()}>Retry</button></p>}{note&&<p role="status">{note}</p>}
 <div className="metrics">{[['Total Faculty',rows.length,Users,''],['Active Faculty',active,UserCheck,'Active'],['Inactive Faculty',rows.length-active,UserX,'Inactive']].map(([label,n,Icon,k])=><button key={label} onClick={()=>{reset();S(k)}}><div><small>{label}</small><strong>{d?n:'—'}</strong></div><Icon size={23}/></button>)}</div>
 <article><header><div><h2>Faculty directory</h2><small>{busy?'Updating…':found.length+' members'}</small></div><input type="search" aria-label="Search faculty" placeholder="Name, ID, email or subject" value={q} onChange={e=>{Q(e.target.value);P(0)}}/>
 <select aria-label="Status" value={status} onChange={e=>{S(e.target.value);P(0)}}><option value="">All statuses</option><option>Active</option><option>Inactive</option></select>
 <select aria-label="Section" value={sec} onChange={e=>{F(e.target.value);P(0)}}><option value="">All sections</option>{['A','B','C','D'].map(v=><option key={v} value={v}>Section {v}</option>)}<option value="None">Unassigned</option></select>
 <button aria-label="Refresh" disabled={busy} onClick={()=>run()}><RefreshCw size={15}/></button><button disabled={!found.length} onClick={()=>download(found)}><Download size={15}/> Export CSV</button></header>
 <div className="scroll"><table><thead><tr>{['Faculty member','Faculty ID','Department & role','Section · Subject','Students','Status','Actions'].map(k=><th key={k}>{k}</th>)}</tr></thead>
 <tbody>{found.slice(idx*10,idx*10+10).map(u=><tr key={u.roll}><td><div className="person"><span>{u.name.replace(/^(Dr|Prof)\.?\s+/i,'').split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase()}</span><div><b>{u.name}</b><small>{u.email}</small>{u.phone&&<small>{u.phone}</small>}</div></div></td><td>{u.roll}</td><td>{u.department}<small>{u.designation}</small></td><td>{u.links.length?u.links.map(t=><div key={t.section}>{t.section} · {t.subject}</div>):<small>Unassigned</small>}</td><td>{count(u)}</td><td><em className={u.disabled?'off':''}>{u.status}</em></td><td><div className="actions"><button disabled={busy} onClick={()=>open(u)}><Pencil size={14}/>Edit</button><button disabled={busy} onClick={()=>{if(confirm((u.disabled?'Restore':'Suspend')+' login for '+u.name+'? Teaching allocations and records will stay unchanged.'))run({action:'facultyStatus',roll:u.roll,disabled:u.disabled?0:1})}}>{u.disabled?'Restore':'Suspend'}</button></div></td></tr>)}</tbody></table></div>
 {!found.length&&!busy&&<p>No matching faculty. <button onClick={reset}>Clear filters</button></p>}
 <footer><small>Page {idx+1} of {last+1}</small><button disabled={!idx} onClick={()=>P(idx-1)}>Previous</button><button disabled={idx===last} onClick={()=>P(idx+1)}>Next</button></footer></article>
 {edit&&<div className="veil"><form role="dialog" aria-label="Faculty details" onSubmit={e=>{e.preventDefault();run({...Object.fromEntries(new FormData(e.currentTarget)),action:'facultySave',create:!!edit.create})}}>
 <header><h2>{edit.create?'Add faculty':'Edit faculty'}</h2><button type="button" disabled={busy} aria-label="Close" onClick={()=>open(null)}><X size={16}/></button></header>
 <div className="fields">{field('roll','Faculty ID')}{field('name','Full name')}{field('email','Login email','email')}{field('phone','Phone · optional','tel',false)}{field('department','Department')}{field('designation','Designation')}{field('password',edit.create?'Initial password · 12+ characters':'Reset password · leave blank to keep','password',!!edit.create)}</div>
 <p>{edit.create?'New faculty start without a teaching allocation.':'Saving signs this person out. Assignments and marks stay linked to the faculty ID.'}</p>
 {error&&<p role="alert">{error}</p>}<button className="primary" disabled={busy}>{busy?'Saving…':'Save faculty'}</button></form></div>}
 </div>
}
