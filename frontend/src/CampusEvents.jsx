import eventSheet from './event-posters.png'
function Artwork({x,large=false}){
 const I=icons[['Technical','Cultural','Sports','Hackathon','Workshop','Seminar','Placement Drive','Guest Lecture','Research & Innovation','Social Activities','College Fest','Competition'].indexOf(x.category)]||Ticket
 return <div className={(large?'eart':'eposter')+(x.art==null?' blankart':'')}>
 {x.art!=null?<div className="artframe"><img alt="" src={eventSheet} style={{transform:'translate('+(-50*(x.art%2))+'%,'+(-100*(Math.floor(x.art/2)+.5)/3)+'%)'}}/></div>:<I size={30}/>}
 <b className="artlabel">{x.category}</b><div className="daybox"><b>{x.start.slice(8,10)}</b>{['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][Number(x.start.slice(5,7))-1]}</div></div>
}
import React,{useState,useEffect,useRef} from 'react'
import {CalendarDays,MapPin,Plus,Download,Users,Clock,ChevronLeft,ChevronRight,X,Ticket,Activity,BookOpen,Mic,Code,Palette,Trophy,Briefcase,Heart,FlaskConical,Music,GraduationCap} from 'lucide-react'
import {erp} from './erp'
import qr from './eventQR'
import './events.css'
const icons=[Code,Music,Activity,Code,Palette,BookOpen,Briefcase,Mic,FlaskConical,Heart,GraduationCap,Trophy]

const api=(op,params={})=>erp(location.pathname.startsWith('/admin/')?'/registry':'/events',{action:'campusEvents',op,...params})
const today=()=>new Date(Date.now()+19800000).toISOString().slice(0,16)
const date=s=>new Date(s+'+05:30').toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',year:'numeric'})
const state=e=>e.status!=='Published'?e.status:today()>=e.end?'Awaiting completion':today()>=e.start?'Ongoing':today()>=e.deadline?'Registration closed':e.registered>=e.capacity?'Waitlist':'Registration open'
function csv(name,rows){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(row=>row.map(v=>'"'+String(v??'').replace(/^(\s*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv'}))
 a.download=name+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function Pass({code}){
 const q=qr(0,'M');q.addData(code);q.make()
 return <div className="epass"><img alt="Event entry QR" src={q.createDataURL(5,18)}/><small>{code}</small></div>
}
function Camera({accept}){
 const ref=useRef(),[err,E]=useState('')
 useEffect(()=>{let stop=false,stream,t
 async function run(){
 try{
 const decode=(await import('./eventScan')).default
 stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}})
 if(stop){stream.getTracks().forEach(x=>x.stop());return}
 const v=ref.current;v.srcObject=stream;await v.play()
 const c=document.createElement('canvas'),ctx=c.getContext('2d',{willReadFrequently:true})
 function frame(){
 if(stop)return
 c.width=v.videoWidth;c.height=v.videoHeight
 if(c.width&&c.height){ctx.drawImage(v,0,0);const r=decode(ctx.getImageData(0,0,c.width,c.height).data,c.width,c.height);if(r){accept(r.data);return}}
 t=setTimeout(frame,300)
 }
 frame()
 }catch{E('Camera unavailable. Use the participant list.')}
 }
 run();return ()=>{stop=true;clearTimeout(t);stream?.getTracks().forEach(x=>x.stop())}},[])
 return err||<video muted playsInline ref={ref}/>
}
function Dialog({title,close,children}){
 const ref=useRef()
 useEffect(()=>{ref.current.showModal()},[])
 return <dialog ref={ref} onCancel={close}><div className="eline ehead"><h2>{title}</h2><button aria-label="Close" onClick={close}><X size={18}/></button></div>{children}</dialog>
}
async function upload(file){
 if(!file?.size)return ''
 if(file.size>1800000)throw Error('Each attachment must be under 1.8 MB')
 return new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(file)})
}
function Editor({d,e,save}){
 const field=(k,label,type='text',def='',props={})=><label>{label}<input name={k} required type={type} defaultValue={e[k]??def} {...props}/></label>
 const select=(k,label,items)=><label>{label}<select name={k} defaultValue={e[k]}>{items.map(x=><option key={x}>{x}</option>)}</select></label>
 return <form onSubmit={save} className="eform">
 {field('title','Event title','text','',{maxLength:110})}{select('category','Category',d.cats)}
 <label className="wide">Description<textarea rows={3} required maxLength={2500} name="description" defaultValue={e.description}/></label>
 {field('start','Start · IST','datetime-local')}{field('end','End · IST','datetime-local')}
 {field('deadline','Registration deadline · IST','datetime-local')}{field('capacity','Seats','number',60,{min:1,max:50000})}
 {select('mode','Mode',['Offline','Online','Hybrid'])}{field('venue','Venue or meeting link')}
 {select('department','Eligible department',['All',...d.departments])}
 <label>Faculty coordinator<select required name="faculty" defaultValue={e.faculty||''}><option value="">Choose coordinator</option>{d.faculty.filter(x=>d.role!=='Faculty'||x.roll===d.roll).map(x=><option key={x.roll} value={x.roll}>{x.name} · {x.roll}</option>)}</select></label>
 {field('contact','Organizer contact')}{field('fee','Fee ₹ · pay offline, 0 for free','number',0,{min:0,step:0.01})}
 {field('poster','Poster · up to 1.8 MB','file','',{accept:'image/png,image/jpeg,image/webp',required:false})}
 {field('brochure','Brochure · up to 1.8 MB','file','',{accept:'application/pdf',required:false})}
 <label><input type="checkbox" name="team" defaultChecked={e.team}/> Team names · one seat per person</label>
 <label><input type="checkbox" name="certificate" defaultChecked={e.certificate??true}/> Participation certificates</label>
 <div className="eline wide">{e.status!=='Published'&&<button value="draft">Save draft</button>}<button className="blue" value="submit">{d.role==='Admin'?e.status==='Published'?'Update and notify':'Publish event':'Submit for approval'}</button></div>
 </form>
}
export default function CampusEvents(){
 const [d,D]=useState(),[error,H]=useState(''),[busy,B]=useState(false),[e,V]=useState(),[edit,W]=useState(),[scan,C]=useState(false),[tab,T]=useState('All'),[q,Q]=useState(''),[cat,K]=useState(''),[status,S]=useState(''),[month,M]=useState(today().slice(0,7)),[limit,L]=useState(12),[notice,N]=useState('')
 const load=async()=>D(await api('list'))
 async function open(id){H('');C(false);try{V(await api('detail',{id}))}catch(x){H(x.message)}}
 useEffect(()=>{load().catch(x=>H(x.message));const id=Number(new URLSearchParams(location.search).get('event'));if(id)open(id)
 const t=setInterval(()=>load().catch(()=>{}),30000);return ()=>clearInterval(t)},[])
 async function run(op,params={}){
 if(busy)return
 B(true);H('');N('')
 try{
 const r=await api(op,{id:e?.id,rev:e?.rev,...params})
 W(null);await open(r.id);await load();window.dispatchEvent(new Event('evmail'));N('Changes saved')
 }catch(x){H(x.message)}finally{B(false)}
 }
 async function save(ev){
 ev.preventDefault()
 const f=Object.fromEntries(new FormData(ev.currentTarget)),draft=ev.nativeEvent.submitter?.value==='draft'
 try{f.poster=await upload(f.poster);f.brochure=await upload(f.brochure);await run('save',{form:f,draft,id:edit.id,rev:edit.rev})}catch(x){H(x.message)}
 }
 function close(){if(busy)return;V(null);W(null);C(false);H('');N('');if(location.search.includes('event='))history.replaceState(history.state,'',location.pathname)}
 if(!d)return <div className="campus">{error||'Loading campus events…'} {error&&<button onClick={()=>location.reload()}>Retry</button>}</div>
 const student=d.role==='Student',admin=d.role==='Admin',staff=!student
 const pending=x=>admin?x.status==='Pending admin':d.role==='Faculty'&&x.manage&&x.status==='Pending faculty'
 const filters={'All':()=>true,'Upcoming':x=>x.status==='Published'&&x.start>today(),...(student?{'Registered':x=>x.mine&&!x.mine.wait&&x.status==='Published','Waitlist':x=>x.mine?.wait&&x.status==='Published','Participated':x=>x.mine?.present,'Certificates':x=>x.mine?.cert}:{'Needs review':pending,'Managing':x=>x.manage}),'My requests':x=>x.own,'Completed':x=>x.status==='Completed','Calendar':x=>x.start.startsWith(month)}
 const rows=d.rows.filter(x=>filters[tab](x)&&(!cat||cat===x.category)&&(!status||status===state(x)||status===x.status)&&[x.title,x.organizer,x.coordinator,x.venue,'EVT'+x.id].join(' ').toLowerCase().includes(q.toLowerCase())).sort((a,b)=>Number(pending(b))-Number(pending(a))||Number(a.status==="Completed")-Number(b.status==="Completed")||a.start.localeCompare(b.start))
 const tabs=Object.keys(filters)
 const go=t=>{T(t);Q('');K('');S('');L(12)}
 const details=x=><><strong>{x.title}</strong><div className="trip"><CalendarDays size={16}/>{date(x.start)} · {x.start.slice(11)} IST</div><div className="trip place"><MapPin size={16}/>{x.venue}</div><small>{x.coordinator} · {x.organizer}</small></>
 const reason=op=>{const r=prompt('Enter a reason for the organizer');if(r?.trim())run(op,{reason:r})}
 const roster=e?.roster||[],live=e?.status==='Published',complete=e?.status==='Completed'
 return <div className="campus">
 <div className="eline"><div className="push"><h1>{student?'Events & Activities':'Event Management'}</h1><small>{student?'Discover campus events, manage passes and collect certificates.':'Review proposals, manage registrations and record attendance.'}</small></div>
 <button className="blue" onClick={()=>{H('');W({})}}><Plus size={17}/>{admin?'Add event':'Propose event'}</button></div>
 <div className="estats">{(student?['Upcoming','Registered','Certificates']:['Needs review','Upcoming','Completed']).map((k,i)=>{const I=[CalendarDays,Ticket,Trophy][i];return <button key={k} onClick={()=>go(k)}><div>{k}<strong>{d.rows.filter(filters[k]).length}</strong></div><I/></button>})}</div>
 <div className="ebox"><div className="eline">{tabs.map(t=><button key={t} className={tab===t?'blue':''} onClick={()=>go(t)}>{t}{['Needs review','Registered','Participated','Certificates','My requests'].includes(t)?' · '+d.rows.filter(filters[t]).length:''}</button>)}</div>
 <div className="eline"><input aria-label="Search" className="push" placeholder="Search events, venue or organizer" value={q} onChange={x=>Q(x.target.value)}/>
 <select aria-label="Category" value={cat} onChange={x=>K(x.target.value)}><option value="">All categories</option>{d.cats.map(c=><option key={c}>{c}</option>)}</select>
 <select aria-label="Status" value={status} onChange={x=>S(x.target.value)}><option value="">All statuses</option>{[...new Set(['Published',...d.rows.map(state)])].map(c=><option key={c}>{c}</option>)}</select>
 {staff&&<button onClick={()=>csv('events',[['Event','Category','Start IST','Venue','Status','Registered','Present','Waitlist','Rating'],...rows.map(x=>[x.title,x.category,x.start,x.venue,state(x),x.registered,x.attended,x.waiting,x.rating])])}><Download size={15}/>Export CSV</button>}
 </div></div>
 {error&&!edit&&!e&&<p role="alert">{error}</p>}
 <div className="eline"><b>{rows.length} events</b>{tab==='Calendar'&&<input aria-label="Month" type="month" value={month} onChange={x=>M(x.target.value)}/>}<small>All times in IST</small></div>
 {tab==='Calendar'?<div className="ecal">{Array.from({length:new Date(+month.slice(0,4),+month.slice(5),0).getDate()},(_,i)=>{const day=month+'-'+String(i+1).padStart(2,'0');return <div key={day}><b>{i+1} · {new Date(day).toLocaleDateString('en',{weekday:'short',timeZone:'UTC'})}</b>{rows.filter(x=>x.start.startsWith(day)).map(x=><button key={x.id} onClick={()=>open(x.id)}>{x.start.slice(11)} {x.title}</button>)}</div>})}</div>:
 <div className="ecards">{rows.slice(0,limit).map(x=>{
 return <button className="ecard" key={x.id} onClick={()=>open(x.id)}>
 <Artwork x={x}/>
 <div className="edesc">{details(x)}</div><div><em className={pending(x)?'urgent':''}>{pending(x)?'Needs your review':state(x)}</em><small>{x.registered}/{x.capacity} seats · EVT{x.id}{x.demo?' · Demo':''}</small></div>
 <span className="action">{x.mine?.cert?'View certificate':x.mine?.wait?'Waitlisted':x.mine&&x.status==='Published'?'View QR pass':pending(x)?admin?'Review for approval':'Review proposal':x.own&&student?'Track proposal':student&&state(x)==='Registration open'?'Register now':x.manage?'Manage event':'View event'} ↗</span></button>
 })}</div>}
 {!rows.length&&<div className="ebox">No events match this view.</div>}
 {rows.length>limit&&tab!=='Calendar'&&<button onClick={()=>L(limit+12)}>Show more events</button>}
 {(edit||e)&&<Dialog close={close} title={edit?edit.id?'Edit event':'New event':e.title}>
 <fieldset disabled={busy}>{edit?<Editor d={d} e={edit} save={save}/>:<>
 <div className="eline"><em>{state(e)}</em><b>{e.category}</b> EVT{e.id} {e.demo?'· Demo event':''}</div>
 {!e.poster&&e.art!=null&&<Artwork x={e} large/>}{e.poster&&<img src={e.poster} alt="Event poster"/>}<p>{e.description}</p>
 <div className="trip"><CalendarDays size={16}/>{date(e.start)} · {e.start.slice(11)} IST</div><div className="trip place"><MapPin size={16}/>{e.venue}</div><div className="efacts">{[['Starts',date(e.start)+' · '+e.start.slice(11)],['Ends',date(e.end)+' · '+e.end.slice(11)],['Register by',date(e.deadline)+' · '+e.deadline.slice(11)],['Venue',e.venue+' · '+e.mode],['Organizer',e.organizer],['Coordinator',e.coordinator],['Eligibility',e.department+' · '+(e.team?'Team':'Individual')],['Contact',e.contact],['Fee',e.fee?'₹'+e.fee+' · Offline':'Free'],['Seats',e.registered+'/'+e.capacity+' · '+e.waiting+' waiting'],['Certificate',e.certificate?'For verified attendees':'No'],['Rating',e.rating?e.rating+'/5':'—']].map(([k,v])=><div key={k}><small>{k}</small>{v}</div>)}</div>
 {e.brochure&&<a href={e.brochure} download="brochure.pdf">Download brochure ↓</a>}
 {e.reason&&<p>Reason · {e.reason}</p>}
 <div className="eline">
 {((admin&&live)||(e.own&&['Draft','Changes requested','Rejected'].includes(e.status)))&&<button onClick={()=>W({...e,poster:'',brochure:''})}>Edit event</button>}
 {pending(e)&&<><button className="blue" onClick={()=>run('approve')}>{admin?'Approve & publish':'Forward to admin'}</button><button onClick={()=>reason('changes')}>Request changes</button><button onClick={()=>reason('reject')}>Reject</button></>}
 {admin&&live&&<button onClick={()=>reason('cancel')}>Cancel event</button>}
 {student&&live&&!e.mine&&today()<e.deadline&&<button className="blue" onClick={()=>{const team=e.team?prompt('Team name · each member registers separately'):'';if(!e.team||team)run('join',{team})}}>{e.registered>=e.capacity?'Join waitlist':'Register now'}</button>}
 {live&&e.mine&&today()<e.start&&<button onClick={()=>confirm('Release your place?')&&run('leave')}>Cancel registration</button>}
 {e.manage&&live&&today()>=e.end&&<button className="blue" onClick={()=>confirm('Lock attendance and issue eligible certificates?')&&run('complete')}>Complete event</button>}
 </div>
 {live&&e.mine&&(e.mine.wait?<p>On the waitlist</p>:<Pass code={e.mine.pass}/>)}
 {e.mine?.cert&&<><div className="ecert"><b>EduVerse · {e.demo?'DEMO · ':''}EVT{e.id}</b><h1>Certificate of Participation</h1><p>Presented to</p><h2>{e.mine.name} · {e.mine.roll}</h2><p>For participating in {e.title} on {date(e.start)}</p><small>Coordinator · {e.coordinator}<br/>{e.mine.cert}</small></div><button className="blue" onClick={()=>certificate(e)}>Download certificate · PDF</button></>}
 {complete&&e.mine?.present&&<form className="eline" onSubmit={x=>{x.preventDefault();run('feedback',{rating:Number(x.target.rating.value),comment:x.target.comment.value})}}><select aria-label="Rating" name="rating" defaultValue={e.mine.rating||5}>{[5,4,3,2,1].map(i=><option value={i} key={i}>{i} stars</option>)}</select><input name="comment" placeholder="Your feedback" defaultValue={e.mine.comment}/><button>Save feedback</button></form>}
 {e.manage&&(live||complete)&&<>
 <div className="eline"><h2 className="push">Participants · {e.attended} present</h2>
 {live&&today()>=e.start&&<button onClick={()=>C(!scan)}>{scan?'Stop':'Scan QR'}</button>}
 <button onClick={()=>csv('participants',[['Name','ID','Team','Status','Present','Rating','Comment'],...roster.map(p=>[p.name,p.roll,p.team,p.wait?'Waiting':'Confirmed',p.present?'Yes':'No',p.rating,p.comment])])}>Export roster</button></div>
 {scan&&<Camera accept={pass=>{C(false);run('checkin',{pass})}}/>}
 {roster.map(p=><div key={p.roll} className="eline"><div className="push">{p.name} · {p.roll} {p.team}<small>{p.comment}</small></div>{p.wait?'Waiting':live&&today()>=e.start?<label><input type="checkbox" checked={!!p.present} onChange={()=>run('checkin',{roll:p.roll,present:!p.present})}/> Present</label>:p.present?'Present':'—'}</div>)}</>}
 </>}</fieldset>
 <div className="efoot" role="status">{error|| (busy?'Saving…':notice)}</div>
 </Dialog>}
 </div>
}
function certificate(e){
 const c=document.createElement('canvas');c.width=1684;c.height=1190
 const g=c.getContext('2d')
 g.fillStyle='#fffcf4';g.fillRect(0,0,c.width,c.height)
 g.strokeStyle='#b49146';g.lineWidth=4;g.strokeRect(50,50,1584,1090);g.lineWidth=1;g.strokeRect(66,66,1552,1058)
 function line(text,y,font,color='#11274c'){
 g.fillStyle=color;g.font=font;g.textAlign='center';g.fillText(text,842,y,1420)
 }
 line('EduVerse AI   /   CAMPUS EVENTS'+(e.demo?'   /   DEMO':''),183,'bold 32px Arial','#936520')
 line('Certificate of Participation',345,'bold 101px Georgia')
 line('Presented to',455,'italic 42px Georgia')
 line(e.mine.name,565,'bold 78px Georgia','#324cab')
 line(e.mine.roll,630,'32px Arial')
 line('For participating in '+e.title,750,'48px Georgia')
 line(date(e.start)+'   ·   '+e.venue,825,'36px Arial')
 line('Faculty coordinator   ·   '+e.coordinator,970,'32px Arial')
 line('EVT'+e.id+'    /    '+e.mine.cert,1060,'24px monospace','#765c2a')
 const image=atob(c.toDataURL('image/jpeg',.94).split(',')[1])
 let pdf='%PDF-1.4\n',offsets=[]
 function obj(x){offsets.push(pdf.length);pdf+=offsets.length+' 0 obj\n'+x+'\nendobj\n'}
 obj('<< /Type /Catalog /Pages 2 0 R >>')
 obj('<< /Type /Pages /Kids [3 0 R] /Count 1 >>')
 obj('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /XObject << /Im 4 0 R >> >> /Contents 5 0 R >>')
 obj('<< /Type /XObject /Subtype /Image /Width 1684 /Height 1190 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+image.length+' >>\nstream\n'+image+'\nendstream')
 const draw='q 842 0 0 595 0 0 cm /Im Do Q'
 obj('<< /Length '+draw.length+' >>\nstream\n'+draw+'\nendstream')
 const start=pdf.length
 pdf+='xref\n0 6\n0000000000 65535 f \n'+offsets.map(x=>String(x).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF'
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([Uint8Array.from(pdf,x=>x.charCodeAt(0))],{type:'application/pdf'}));link.download='EVT'+e.id+'-'+e.mine.roll+'.pdf';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
}
