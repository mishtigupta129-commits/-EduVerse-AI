const db=require('./db.js'),{transaction,deliver,admin,system,directory}=require('./notices.cjs')
const crypto=require('node:crypto')
const examples={
 Technical:['Build a Line Follower','Cloud Architecture Lab','IoT for Smart Homes','Open Source Sprint'],
 Cultural:['Rangmanch Theatre Night','Folk Dance Showcase','Sufi Evening','Spoken Word Café'],
 Sports:['Campus Cricket Cup','Badminton Doubles','Interdepartment Football','Campus 5K'],
 Hackathon:['CodeSprint','GreenTech Challenge','HealthTech Jam','Build for Accessibility'],
 Workshop:['UI Design Studio','Python for Data','Street Photography','Resume Clinic'],
 Seminar:['AI and Ethics','Entrepreneurship 101','Climate and Cities','Investing Basics'],
 'Placement Drive':['Graduate Engineer Drive','Analyst Hiring Day','Summer Internship Fair','Product Design Careers'],
 'Guest Lecture':['Journey to Space','Inside a Startup','Future of Mobility','Building Public Trust'],
 'Research & Innovation':['Student Research Expo','Poster Colloquium','Patent Clinic','Prototype Showcase'],
 'Social Activities':['Campus Clean-up','Book Donation Drive','Tree Plantation','Community Tutoring'],
 'College Fest':['Utsav','Spring Carnival','Freshers Fiesta','Campus Food Fest'],
 Competition:['Debate League','Quiz Bowl','Chess Open','Business Pitch Cup']
}
const cats=Object.keys(examples),pub='Published',pending='Pending admin',review='Pending faculty',done='Completed'
const fmt=t=>new Date(t+19800000).toISOString().slice(0,16)
const tm=s=>Date.parse(s+':00+05:30')
const check=(x,msg='Action unavailable')=>{if(!x)throw Object.assign(Error(msg),{safe:true})}
let ready
async function setup(){
 for(const sql of [
 'CREATE TABLE IF NOT EXISTS ev_campus_events(id INT AUTO_INCREMENT PRIMARY KEY,meta LONGTEXT,roster LONGTEXT,poster LONGTEXT,brochure LONGTEXT)',
 'CREATE TABLE IF NOT EXISTS ev_event_lock(id INT PRIMARY KEY,seeded INT DEFAULT 0)'
 ])await db.query(sql+' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4')
 await db.query('INSERT IGNORE INTO ev_event_lock(id) VALUES(1)')
 await transaction(async q=>{
 const [lock]=await q('SELECT seeded FROM ev_event_lock WHERE id=1 FOR UPDATE')
 if(lock.seeded>=2)return
 const users=await directory(q)
 const s=users.find(x=>x.roll==='CSE010'&&x.role==='Student')||users.find(x=>x.role==='Student')
 const faculty=users.filter(x=>x.role==='Faculty')
 const f=faculty.find(x=>x.roll==='FAC002')||faculty[0]
 const old=await q('SELECT id,meta,roster FROM ev_campus_events FOR UPDATE')
 for(const row of old){
 const m=JSON.parse(row.meta)
 if(m.demo&&m.rev===1&&m.status===pub&&m.owner===admin.roll&&examples[m.category]?.includes(m.title)&&!JSON.parse(row.roster).length){
 m.retired=true
 await q('UPDATE ev_campus_events SET meta=? WHERE id=?',[JSON.stringify(m),row.id])
 }
 }
 const day=Date.parse(fmt(Date.now()).slice(0,10)+'T00:00:00+05:30')
 const lineup=[
 ['Neon Nights','College Fest','Central Lawn',8,18,3,250,'An outdoor concert with student bands, a sunset DJ set and food stalls. Gates open 30 minutes before the show.'],
 ['CodeSprint','Hackathon','Innovation Lab · Block B',4,9,8,60,'Build a campus app in teams of up to four. Bring a laptop and present your working prototype at the final showcase.'],
 ['Campus 5K','Sports','Athletics Track · Gate 2',12,7,2,120,'Run the campus loop with the athletics club. Collect your bib at Gate 2 and join the guided warm-up before the race.'],
 ['Beyond the Lens','Workshop','Media Studio · Room 204',-6,11,3,35,'A hands-on photography workshop on framing, natural light and editing, followed by a campus photo walk.'],
 ['RoboLab Live','Technical','Robotics Lab · Block C',18,10,3,50,'A student-led workshop to build and test line-following robots. The proposal includes shared kits and a timed obstacle course.'],
 ['Open Mic Society','Cultural','Mini Auditorium',22,16,2,90,'A student showcase for original poetry, acoustic music and stand-up. Each performer gets a five-minute slot.']
 ]
 for(const [art,[title,category,venue,offset,hour,duration,capacity,description]] of lineup.entries()){
 const proposal=art>=4&&s&&f,start=day+offset*86400000+hour*3600000
 const meta={art,title,category,venue,description,start:fmt(start),end:fmt(start+duration*3600000),deadline:fmt(start-86400000),owner:proposal?s.roll:admin.roll,organizer:proposal?s.name:'Campus Office',faculty:f?.roll||'',coordinator:f?.name||'Admin',status:proposal?(art===4?review:pending):art===3?done:pub,demo:true,capacity,mode:'Offline',department:'All',contact:'events@example.org',fee:0,team:art===1,certificate:true,rev:1}
 const roster=[]
 if(s&&(art===1||art===3))roster.push({roll:s.roll,name:s.name,team:art===1?'Byte Crew':'',wait:false,pass:crypto.randomBytes(12).toString('hex'),present:art===3,...(art===3?{cert:'DEMO-'+crypto.randomUUID()}:{} )})
 const {insertId}=await q('INSERT INTO ev_campus_events(meta,roster) VALUES(?,?)',[JSON.stringify(meta),JSON.stringify(roster)])
 if(proposal)await deliver(q,system,[art===4?f.roll:admin.roll],'Event reviewer','Demo proposal · '+title,art===4?'Student proposal ready for faculty review.':'Forwarded for final approval.','Events','Normal','','events?event='+insertId)
 }
 await q('UPDATE ev_event_lock SET seeded=2 WHERE id=1')
 })
}
const init=()=>ready??=setup().catch(e=>{ready=null;throw e})
async function processEvent(q,u,b){
 const A=u.role==='Admin',F=u.role==='Faculty',S=u.role==='Student',id=u.roll,op=b.op,now=Date.now()
 check(A||F||S)
 if(!['list','detail'].includes(op))await q('SELECT id FROM ev_event_lock WHERE id=1 FOR UPDATE')
 const people=await directory(q),students=people.filter(x=>x.role==='Student'),teachers=people.filter(x=>x.role==='Faculty')
 const dept=x=>x.p.department||'Computer Science'
 const departments=[...new Set(students.map(dept))]
 const me=people.find(x=>x.roll===id)
 check(A||me,'Account unavailable')
 const links=await q('SELECT faculty_id,section FROM erp_teaching')
 const faculty=teachers.filter(x=>!S||links.some(l=>l.section===me.section&&l.faculty_id===x.roll)||dept(x)===dept(me)).map(({roll,name})=>({roll,name}))
 const rows=(await q('SELECT id,meta,roster FROM ev_campus_events')).map(x=>({...JSON.parse(x.meta),id:x.id,r:JSON.parse(x.roster)}))
 const manager=e=>A||F&&e.faculty===id
 const eligible=(e,x)=>e.department==='All'||e.department===dept(x)
 const visible=e=>e.owner===id||e.status!=='Draft'&&(manager(e)||e.r.some(x=>x.roll===id)||[pub,done].includes(e.status)&&(F||S&&eligible(e,me)))
 const count=e=>e.r.filter(x=>!x.wait).length
 function show(e,detail=false){
 const {r,reminded,...out}=e
 const mine=r.find(x=>x.roll===id),can=manager(e)
 const ratings=r.filter(x=>x.rating)
 return {...out,manage:can,own:e.owner===id,mine,registered:count(e),waiting:r.length-count(e),attended:r.filter(x=>x.present).length,rating:ratings.length?(ratings.reduce((a,x)=>a+x.rating,0)/ratings.length).toFixed(1):null,roster:detail&&can?r.map(({pass,...x})=>x):undefined}
 }
 if(op==='list')return {cats,faculty,departments,rows:rows.filter(x=>!x.retired&&visible(x)).map(e=>show(e)),role:u.role,roll:id,name:u.name}
 let e=rows.find(x=>x.id===b.id)
 if(b.id!=null||op!=='save')check(e&&!e.retired&&visible(e),'Event unavailable')
 if(op==='detail')return {...show(e,true),...(await q('SELECT poster,brochure FROM ev_campus_events WHERE id=?',[e.id]))[0]}
 if(e&&!['join','leave','feedback','checkin'].includes(op))check(e.rev===b.rev,'Event changed. Refresh and retry.')
 const field=(v,n=100)=>{check(typeof v==='string'&&v.trim()&&v.length<=n,'Check required fields and lengths');return v.trim()}
 const notify=async(ids,title,body='',from=u)=>{
 const dest=[...new Set(ids.filter(x=>x&&x!==from.roll))]
 if(dest.length)await deliver(q,from,dest,'Event participants',title+' · '+e.title,body||e.start.replace('T',' ')+' IST · '+e.venue,'Events','Normal','','events?event='+e.id)
 }
 const owners=()=>[e.owner,e.faculty]
 const registered=()=>e.r.map(x=>x.roll)
 const publish=async(quiet=false)=>{
 check(tm(e.start)>now&&tm(e.deadline)>now,'Update the expired dates first')
 check(!rows.some(x=>!x.retired&&x.id!==e.id&&x.status===pub&&x.mode!=='Online'&&e.mode!=='Online'&&x.venue.toLowerCase()===e.venue.toLowerCase()&&x.start<e.end&&x.end>e.start),'Venue already booked for this time')
 e.status=pub
 if(!quiet&&e.demo)await notify(owners(),"Demo event approved")
 else if(!quiet)await notify([...owners(),...students.filter(x=>eligible(e,x)).map(x=>x.roll)],'Event published')
 }
 if(op==='save'){
 const f=b.form||{},live=e?.status===pub
 check(!e||A&&live||e.owner===id&&['Draft','Changes requested','Rejected'].includes(e.status))
 const t=faculty.find(x=>x.roll===f.faculty)
 check(t&&(!F||t.roll===id),'Select a faculty coordinator')
 const m={title:field(f.title,110),category:field(f.category),description:field(f.description,2500),venue:field(f.venue,200),mode:f.mode,department:f.department,capacity:Number(f.capacity),fee:Number(f.fee),contact:field(f.contact,120),team:!!f.team,certificate:!!f.certificate,faculty:t.roll,coordinator:t.name}
 check(cats.includes(m.category)&&['Offline','Online','Hybrid'].includes(m.mode)&&['All',...departments].includes(m.department))
 check(Number.isInteger(m.capacity)&&m.capacity>=1&&m.capacity<=50000&&Number.isFinite(m.fee)&&m.fee>=0,'Check seats and fee')
 for(const k of ['start','end','deadline']){
 m[k]=field(f[k],16);check(Number.isFinite(tm(m[k]))&&fmt(tm(m[k]))===m[k],'Invalid event date')
 }
 check(m.deadline<=m.start&&m.start<m.end&&tm(m.deadline)>now,'Deadline must be in the future and no later than the start. End must follow start.')
 if(e?.r.length)check(m.capacity>=count(e)&&m.team===e.team&&m.department===e.department&&m.fee===e.fee,'Keep audience, fee and format unchanged and retain enough seats')
 if(!e){
 check(A||rows.filter(x=>x.owner===id&&['Draft',pending,review].includes(x.status)).length<25,'Too many active proposals')
 const res=await q("INSERT INTO ev_campus_events(meta,roster) VALUES('{}','[]')")
 e={id:res.insertId,owner:id,organizer:u.name,r:[],rev:0}
 }
 const previous=e.faculty
 Object.assign(e,m,{reason:'',reminded:false})
 for(const k of ['poster','brochure'])if(f[k]){
 const data=f[k],prefix=k==='poster'?/^data:image\/(png|jpeg|webp);base64,/:/^data:application\/pdf;base64,JVBER/
 check(typeof data==='string'&&data.length<2600000&&prefix.test(data),'Use a PNG, JPG, WebP or PDF under 1.8 MB')
 await q('UPDATE ev_campus_events SET '+k+'=? WHERE id=?',[data,e.id])
 e[k+'Ready']=true
 }
 if(live){
 check(A);await publish(true)
 for(const p of e.r.filter(x=>x.wait)){
 if(count(e)>=e.capacity)break
 p.wait=false;await notify([p.roll],'Seat confirmed','',system)
 }
 await notify([...owners(),previous,...registered()],'Event updated')
 }else if(A&&!b.draft)await publish()
 else{
 e.status=b.draft?'Draft':S?review:pending
 if(!b.draft)await notify([S?e.faculty:admin.roll],'Event approval requested')
 }
 }else if(['approve','reject','changes'].includes(op)){
 check(e.status===review&&F&&manager(e)||e.status===pending&&A,'Only the current reviewer can decide')
 if(op!=='approve'){
 e.reason=field(b.reason,600);e.status=op==='reject'?'Rejected':'Changes requested'
 await notify(owners(),e.status,e.reason)
 }else if(A)await publish()
 else{e.status=pending;await notify([admin.roll],'Event forwarded for approval');await notify([e.owner],'Forwarded to admin')}
 }else if(op==='cancel'){
 check(A&&e.status===pub)
 e.reason=field(b.reason,600);e.status='Cancelled'
 await notify([...registered(),...owners()],'Event cancelled',e.reason)
 }else if(op==='join'){
 check(S&&eligible(e,me)&&e.status===pub&&now<tm(e.deadline)&&!e.r.some(x=>x.roll===id),'Registration closed or already registered')
 const wait=count(e)>=e.capacity
 e.r.push({roll:id,name:u.name,team:e.team?field(b.team,60):'',wait,pass:crypto.randomBytes(12).toString('hex')})
 await notify([id],wait?'Added to waitlist':'Registration confirmed','',system)
 await notify([e.faculty],'Registration update',count(e)+' registered · '+(e.r.length-count(e))+' waiting',system)
 }else if(op==='leave'){
 check(S&&e.status===pub&&now<tm(e.start)&&e.r.some(x=>x.roll===id))
 e.r=e.r.filter(x=>x.roll!==id)
 const first=e.r.find(x=>x.wait)
 if(first&&count(e)<e.capacity){first.wait=false;await notify([first.roll],'Seat confirmed','',system)}
 }else if(op==='checkin'){
 check(manager(e)&&e.status===pub&&now>=tm(e.start),'Attendance opens at the event start')
 const p=e.r.find(x=>!x.wait&&(b.pass?x.pass===b.pass:x.roll===b.roll))
 check(p,'Invalid pass or participant')
 p.present=b.pass?true:!!b.present
 }else if(op==='complete'){
 check(manager(e)&&e.status===pub&&now>=tm(e.end),'Complete after the event ends')
 e.status=done
 for(const p of e.r)if(p.present&&e.certificate)p.cert=crypto.randomUUID()
 await notify(e.r.filter(x=>x.present).map(x=>x.roll),e.certificate?'Certificate available':'Leave event feedback')
 }else if(op==='feedback'){
 const p=e.r.find(x=>x.roll===id&&x.present)
 check(p&&e.status===done&&Number.isInteger(b.rating)&&b.rating>=1&&b.rating<=5)
 p.rating=b.rating;p.comment=String(b.comment||'').slice(0,500)
 }else check(false)
 if(!['join','leave','feedback','checkin'].includes(op))e.rev++
 const {r,id:eventId,...meta}=e
 await q('UPDATE ev_campus_events SET meta=?,roster=? WHERE id=?',[JSON.stringify(meta),JSON.stringify(r),eventId])
 return {id:eventId}
}
module.exports.handle=async(u,b,send)=>{
 try{await init();return send(await transaction(q=>processEvent(q,u,b)))}
 catch(e){if(!e.safe)console.error('Events',e.message);return send(e.safe?e.message:'Event operation failed',400)}
}
async function reminders(){
 await init()
 await transaction(async q=>{
 await q('SELECT id FROM ev_event_lock WHERE id=1 FOR UPDATE')
 for(const row of await q('SELECT id,meta,roster FROM ev_campus_events')){
 const e=JSON.parse(row.meta),left=tm(e.start)-Date.now()
 if(e.retired||e.status!==pub||e.reminded||left<=0||left>86400000)continue
 const ids=JSON.parse(row.roster).filter(x=>!x.wait).map(x=>x.roll)
 if(ids.length)await deliver(q,system,ids,'Participants','Coming up · '+e.title,e.start+' IST · '+e.venue,'Events','Normal','','events?event='+row.id)
 e.reminded=true;await q('UPDATE ev_campus_events SET meta=? WHERE id=?',[JSON.stringify(e),row.id])
 }
 })
}
module.exports.start=()=>{const run=()=>reminders().catch(e=>console.error('Events',e.message));run();setInterval(run,60000).unref()}
