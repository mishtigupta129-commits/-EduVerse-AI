import React,{useState,useEffect} from 'react'
import {Link} from 'react-router-dom'
import {Pencil,Camera,BookOpen,Mail,Phone,MapPin,GraduationCap,UserRound,Briefcase,ArrowUpRight,Check,Building2} from 'lucide-react'
import {erp} from './erp'
import './studentProfile.css'

const groups=[
 ['Contact details',UserRound,[['phone','Phone',Phone,20,'tel'],['personalEmail','Personal email',Mail,150,'email'],['city','City & state',MapPin,150]]],
 ['About me',GraduationCap,[['skills','Skills',Briefcase,150],['interests','Interests',BookOpen,150],['bio','Short bio',UserRound,600]]]
]
const path='/student-profile'
export default function StudentProfile(){
 const [user,setUser]=useState(null),[draft,edit]=useState(null),[busy,setBusy]=useState(false),[error,warn]=useState(''),[saved,success]=useState(false)
 async function load(){
  warn('')
  try{setUser(await erp(path))}catch(e){warn(e.message)}
 }
 useEffect(()=>{load()},[])
 if(!user)return <div role="status">{error||'Loading profile…'} {error&&<button onClick={load}>Retry</button>}</div>
 const p=draft||user
 const update=(key,value)=>{edit({...draft,[key]:value});warn('')}
 async function pick(e){
  const file=e.target.files[0]
  e.target.value=''
  if(!file)return
  if(file.size>5242880||!['image/jpeg','image/png','image/webp'].includes(file.type))return warn('Choose a JPG, PNG or WebP up to 5 MB.')
  setBusy(true)
  try{
   const img=await createImageBitmap(file)
   const canvas=document.createElement('canvas'),s=Math.min(img.width,img.height)
   canvas.width=canvas.height=320
   const ctx=canvas.getContext('2d')
   ctx.fillStyle='white';ctx.fillRect(0,0,320,320)
   ctx.drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,320,320)
   img.close()
   update('photo',canvas.toDataURL('image/jpeg',.9))
  }catch{warn('Unable to read this photo. Try another image.')}finally{setBusy(false)}
 }
 async function save(e){
  e.preventDefault()
  if(busy)return
  setBusy(true);warn('')
  try{
   const fields=Object.fromEntries(groups.flatMap(g=>g[2].map(([k])=>[k,p[k]||''])))
   setUser(await erp(path,{...fields,originalPhone:user.phone,originalEmail:user.personalEmail,rev:user.rev,photo:p.photo}))
   edit(null);success(true)
  }catch(e){warn(e.message)}finally{setBusy(false)}
 }
 return <form className="evStudentBio" onSubmit={save}>
  <header><div><h1>My Profile</h1><small>Personal details, academic records and courses</small></div>
   {draft?<div><button type="button" disabled={busy} onClick={()=>{edit(null);warn('')}}>Cancel</button> <button className="primary" disabled={busy}><Check size={16}/>Save changes</button></div>:
   <button type="button" className="primary" onClick={()=>{edit({...user});success(false)}}><Pencil size={16}/>Edit profile</button>}
  </header>
  {saved&&<div role="status">Profile saved successfully.</div>}
  {error&&<div role="alert">{error}</div>}
  <section className="identity">
   <svg viewBox="0 0 500 200" preserveAspectRatio="none" aria-hidden="true">{Array.from({length:25},(_,i)=><path key={i} d={`M0 ${240-i*4} C180 260 250 ${-80+i*9} 510 ${15+i*8}`}/>)}</svg>
   <div className="portrait">{p.photo?<img src={p.photo} alt="Profile"/>:p.name.trim().split(/\s+/).slice(0,2).map(n=>n[0]).join('').toUpperCase()}</div>
   <div><h2>{p.name} <span>{p.roll}</span></h2><p>B.Tech · Computer Science & Engineering</p>
    <div className="meta"><span><Building2 size={15}/>CSE-{p.section} · Semester {p.semester}{p.demo.includes("semester")?" (sample)":""}</span><span><Mail size={15}/>{p.email}</span></div>
   </div>
  </section>
  {draft&&<section><label><Camera size={16}/> Profile photo <input type="file" disabled={busy} accept="image/png,image/jpeg,image/webp" onChange={pick}/></label>
   {p.photo&&<button type="button" disabled={busy} onClick={()=>update('photo','')}>Remove photo</button>}
   <small>JPG, PNG or WebP up to 5 MB. Contact your administrator to change official details.</small></section>}
  {p.demo.length>0&&<small>Sample values fill missing details. Replace them in Edit profile. Only changed fields are saved.</small>}
  <section><h3><GraduationCap/>Academic & family records</h3>
   <div className="record">{[['registration','Registration'],['cgpa','CGPA'],['mentor','Faculty mentor'],['guardian','Guardian'],['guardianPhone','Guardian phone']].map(([k,l])=><div key={k}><small>{l}{p.demo.includes(k)&&<em>Sample</em>}</small><b>{p[k]}</b></div>)}</div>
  </section>
  <div className="panels">{groups.map(([title,Icon,rows])=><section key={title}>
   <h3><Icon/>{title}</h3>
   {rows.map(([k,label,I,max,type])=><label key={k}><I size={17}/><div><small>{label}{p.demo.includes(k)&&p[k]===user[k]&&<em>Sample</em>}</small>
   {draft?React.createElement(k==='bio'?'textarea':'input',{type:type||'text',maxLength:max,value:p[k]||'',disabled:busy,onChange:e=>update(k,e.target.value)}):<p>{p[k]||'Not provided'}</p>}</div></label>)}
  </section>)}</div>
  <section><header><h3><BookOpen/>My courses</h3><Link to="/student/performance">Performance <ArrowUpRight size={16}/></Link></header>
   <div className="subjects">{p.classes.map(({subject,teacher})=><article key={subject+teacher}><b>{subject}</b><small>{teacher}</small></article>)}</div>
   {!p.classes.length&&<small>No courses assigned yet.</small>}
  </section>
 </form>
}
