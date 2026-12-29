const db=require('./db.js')
const admin={roll:'@admin',name:'Administrator',role:'Admin'}
const system={roll:'@system',name:'EduVerse',role:'System'}
const label=u=>u.name+' ('+u.roll+') · '+u.role
const cats=['Academic','Assignments','Attendance','Performance','Resources','Announcement','Events','Query','Grievance','Registration']
let ready
async function setup(){
 await require('./registry.cjs').init()
 for(const sql of [
 'CREATE TABLE IF NOT EXISTS ev_mail(id INT AUTO_INCREMENT PRIMARY KEY,author VARCHAR(30),sender VARCHAR(240),audience VARCHAR(240),title VARCHAR(160),message TEXT,category VARCHAR(32),priority VARCHAR(16),url TEXT,route VARCHAR(60),stamp BIGINT,nonce VARCHAR(64),UNIQUE(author,nonce),INDEX(author,id))',
 'CREATE TABLE IF NOT EXISTS ev_receipt(mail INT,recipient VARCHAR(30),seen TINYINT DEFAULT 0,hidden TINYINT DEFAULT 0,PRIMARY KEY(mail,recipient),INDEX(recipient,hidden,seen))',
 'CREATE TABLE IF NOT EXISTS ev_notice_state(id INT PRIMARY KEY,snapshot LONGTEXT)',
 'INSERT IGNORE INTO ev_notice_state VALUES(1,NULL)'
 ])await db.query(sql+' '+(sql.startsWith('CREATE')?'ENGINE=InnoDB DEFAULT CHARSET=utf8mb4':''))
}
const init=()=>ready??=setup().catch(e=>{ready=null;throw e})
const check=(x,msg='Invalid request')=>{if(!x)throw Object.assign(Error(msg),{safe:true})}
async function transaction(fn){
 await init()
 const c=await db.getConnection()
 try{
 await c.beginTransaction()
 const result=await fn(async(sql,args=[])=>(await c.query(sql,args))[0])
 await c.commit()
 return result
 }catch(e){await c.rollback();throw e}finally{c.release()}
}
async function deliver(q,u,ids,audience,title,message,category,priority='Normal',url='',route='',nonce=null){
 if(!ids.length)return
 const {insertId}=await q('INSERT INTO ev_mail(author,sender,audience,title,message,category,priority,url,route,stamp,nonce) VALUES(?,?,?,?,?,?,?,?,?,?,?)',[u.roll,label(u).slice(0,240),audience.slice(0,240),title.slice(0,160),message,category,priority,url,route,Date.now(),nonce])
 await q('INSERT INTO ev_receipt(mail,recipient) VALUES ?',[ids.map(id=>[insertId,id])])
 return ids.length
}
async function directory(q){
 const people=await q("SELECT u.roll,u.name,u.role,u.section,p.profile FROM erp_users u LEFT JOIN ev_office_people p ON p.roll=u.roll WHERE COALESCE(p.disabled,0)=0 AND u.role IN ('Student','Faculty') ORDER BY u.name")
 for(const x of people)x.p=JSON.parse(x.profile||'{}')
 return people
}
async function targets(q,u){
 const people=await directory(q),groups=new Map()
 function add(id,name,x){
 if(!groups.has(id))groups.set(id,{id,name,ids:[]})
 groups.get(id).ids.push(x.roll)
 }
 const one=x=>add('user/'+x.roll,label(x),x)
 if(u.role!=='Admin')one(admin)
 const links=await q('SELECT * FROM erp_teaching')
 for(const x of people){
 const student=x.role==='Student'
 if(u.role==='Student'){
 if(!student&&links.some(l=>l.section===u.section&&l.faculty_id===x.roll))one(x)
 continue
 }
 if(u.role==='Admin'){
 add('all','Everyone · students and faculty',x)
 add(x.role,student?'All students':'All faculty',x)
 let dept=x.p.department||'Computer Science'
 if(dept==='CSE')dept='Computer Science'
 add('dept/'+dept,'Department · '+dept,x)
 if(student)add('sem/'+(x.p.semester||5),'Students · Semester '+(x.p.semester||5),x)
 }else{
 if(!student)continue
 const classes=links.filter(l=>l.faculty_id===u.roll&&l.section===x.section)
 if(!classes.length)continue
 add('mine','All my classes',x)
 for(const l of classes)add('course/'+l.subject,'Subject · '+l.subject,x)
 }
 if(student)add('section/'+x.section,'Students · CSE-'+x.section,x)
 one(x)
 }
 return [...groups.values()].sort((a,b)=>Number(a.id.startsWith('user/'))-Number(b.id.startsWith('user/')))
}
async function handle(u,b,send){
 try{
 const result=await transaction(async q=>{
 const id=u.roll
 if(b.op==='list'||b.op==='bell')await ensureInboxGuides(q,u)
 if(b.op==='targets'||b.op==='send'){
 const list=await targets(q,u)
 const categories=u.role==='Student'?['Query','Grievance']:cats
 if(b.op==='targets')return {list:list.map(({ids,...x})=>({...x,count:ids.length})),categories}
 const t=list.find(x=>x.id===b.target)
 check(t,'Recipient unavailable')
 check(categories.includes(b.category)&&['Normal','High','Urgent'].includes(b.priority))
 for(const [s,max] of [[b.title,150],[b.message,4000],[b.nonce,64]])check(typeof s==='string'&&s.trim()&&s.length<=max,'Check title and message')
 check(typeof b.url==='string'&&b.url.length<=1000&&(!b.url||URL.canParse(b.url)&&new URL(b.url).protocol==='https:'),'Use an HTTPS link')
 if((await q('SELECT id FROM ev_mail WHERE author=? AND nonce=?',[id,b.nonce])).length)return true
 check((await q('SELECT COUNT(*) n FROM ev_mail WHERE author=? AND stamp>?',[id,Date.now()-60000]))[0].n<20,'Please wait a minute')
 return await deliver(q,u,t.ids,t.name,b.title.trim(),b.message.trim(),b.category,b.priority,b.url,'',b.nonce)
 }
 if(b.op==='all')return await q('UPDATE ev_receipt SET seen=1 WHERE recipient=? AND hidden=0',[id]).then(()=>true)
 if(['read','unread','delete'].includes(b.op)){
 check(Number.isInteger(b.id))
 await q('UPDATE ev_receipt SET '+({read:'seen=1',unread:'seen=0',delete:'hidden=1'})[b.op]+' WHERE recipient=? AND mail=?',[id,b.id])
 return true
 }
 const base=' FROM ev_receipt r JOIN ev_mail m ON m.id=r.mail WHERE r.recipient=? AND r.hidden=0'
 const [stats]=await q("SELECT COUNT(*) total,COUNT(IF(seen=0,1,NULL)) unread,COUNT(IF(priority!='Normal',1,NULL)) highCount"+base,[id])
 const cols='m.id,m.sender,m.audience,m.title,m.category,m.priority,m.stamp'
 if(b.op==='bell')return {...stats,rows:await q('SELECT '+cols+',r.seen'+base+' ORDER BY m.id DESC LIMIT 5',[id])}
 if(b.op==='view'){
 check(Number.isInteger(b.id))
 const [row]=await q('SELECT m.*,r.seen FROM ev_mail m LEFT JOIN ev_receipt r ON r.mail=m.id AND r.recipient=? AND r.hidden=0 WHERE m.id=? AND (m.author=? OR r.recipient IS NOT NULL)',[id,b.id,id])
 check(row,'Message unavailable')
 if(row.author!==id)await q('UPDATE ev_receipt SET seen=1 WHERE recipient=? AND mail=?',[id,b.id])
 return {...row,me:id,receiver:row.author===id?row.audience:label(u)}
 }
 check(b.op==='list')
 const sent=b.box==='Sent',args=[id]
 let sql=sent?' FROM ev_mail m WHERE m.author=?':base
 if(!sent&&['Read','Unread'].includes(b.box))sql+=b.box==='Read'?' AND seen=1':' AND seen=0'
 if(b.category){sql+=' AND category=?';args.push(String(b.category))}
 if(b.high)sql+=" AND priority!='Normal'"
 if(b.search){sql+=' AND LOCATE(?,CONCAT_WS(" ",sender,audience,title,message))>0';args.push(String(b.search).slice(0,150))}
 for(const k of ['from','to'])if(b[k]){
 const ms=Date.parse(b[k]+'T00:00:00+05:30')
 check(Number.isFinite(ms))
 sql+=k==='from'?' AND stamp>=?':' AND stamp<?';args.push(ms+(k==='to'?86400000:0))
 }
 const [{n}]=await q('SELECT COUNT(*) n'+sql,args)
 const page=Math.min(Math.max(0,Math.ceil(n/12)-1),Number.isSafeInteger(b.page)?Math.max(0,b.page):0)
 const rows=await q('SELECT '+cols+(sent?',(SELECT COUNT(*) FROM ev_receipt WHERE mail=m.id) delivered':',r.seen')+sql+' ORDER BY m.id DESC LIMIT 12 OFFSET '+page*12,args)
 return {...stats,rows,page,n,cats:[...cats,'Security'],receiver:label(u)}
 })
 return send(result)
 }catch(e){if(!e.safe)console.error('Notifications',e.code||e.message);return send(e.safe?e.message:'Could not process notification',400)}
}
module.exports={handle,admin}
async function scan(q){
 const [state]=await q('SELECT snapshot FROM ev_notice_state WHERE id=1 FOR UPDATE')
 const old=JSON.parse(state.snapshot||'{}'),next={},people=await directory(q)
 const by=new Map(people.map(x=>[x.roll,x]))
 by.set(admin.roll,admin)
 const students=people.filter(x=>x.role==='Student')
 const section=s=>students.filter(x=>s==='*'||x.section===s).map(x=>x.roll)
 const tables=new Set((await q('SHOW TABLES')).map(x=>Object.values(x)[0]))
 const links=await q('SELECT * FROM erp_teaching')
 const teacher=(s,t)=>links.find(l=>l.section===s&&l.subject===t)?.faculty_id
 const day=new Date(Date.now()+19800000).toISOString().slice(0,10)
 const risk=new Set()
 const emit=async(key,value,ids,title,msg,cat,path='',high=false,from=system,force=false)=>{
 const k=JSON.stringify(key),v=JSON.stringify(value)
 next[k]=v
 if((state.snapshot===null&&!force)||old[k]===v)return
 const dest=ids.filter(id=>by.has(id))
 if(dest.length)await deliver(q,from,dest,dest.length===1?label(by.get(dest[0])):'Class · '+dest.length+' recipients',title,msg,cat,high?'High':'Normal','',path)
 }
 for(const x of people){
 await emit(['account',x.roll],1,[admin.roll],'Account registered',label(x),'Registration',x.role==='Student'?'students':'faculty')
 for(const k of ['registration','grievance'])if(x.p[k])await emit([k,x.roll],x.p[k],[x.roll],k==='registration'?'Registration update':'Grievance update',x.p[k],k==='registration'?'Registration':'Grievance')
 }
 for(const l of links)await emit(['course',l.section,l.subject],l.faculty_id,[l.faculty_id],'Course assigned',l.subject+' · CSE-'+l.section,'Academic')
 for(const a of await q('SELECT roll,CAST(day AS CHAR) AS day,slot,subject,present,late FROM erp_marks')){
 await emit(['att',a.roll,a.day,a.slot],[a.present,a.late,a.subject],[a.roll],'Attendance updated',a.subject+' · '+String(a.day).slice(0,10)+' · '+(a.present?a.late?'Late':'Present':'Absent'),'Attendance','attendance')
 }
 for(const a of await q('SELECT roll,subject,COUNT(*) n,SUM(present) p FROM erp_marks GROUP BY roll,subject HAVING SUM(present)*100<75*COUNT(*)')){
 const x=by.get(a.roll)
 if(!x)continue
 risk.add(x.roll)
 const msg=a.subject+' · '+a.p+'/'+a.n+' classes attended'
 await emit(['low',x.roll,a.subject],1,[x.roll],'Attendance below 75%',msg,'Attendance','attendance',true)
 await emit(['lowF',x.roll,a.subject],1,[teacher(x.section,a.subject)],x.name+' · Low attendance',msg,'Attendance','attendance',true)
 }
 const works=tables.has('erp_work')?await q('SELECT assignment_id,roll,submitted FROM erp_work'):[]
 const grades=tables.has('erp_grades')?await q('SELECT * FROM erp_grades'):[]
 if(tables.has('erp_assignments'))for(const a of await q('SELECT * FROM erp_assignments')){
 const title=a.title||a.subject,ids=section(a.section),from=by.get(a.owner_id)||system
 const due=a.due instanceof Date?a.due.toLocaleDateString('sv-SE'):String(a.due||'').slice(0,10)
 await emit(['task',a.id],[title,due,a.details],ids,'Assignment · '+title,a.subject+(due?' · Due '+due:''),'Assignments','assignments',false,from)
 const pending=new Set(ids.filter(id=>!grades.some(g=>g.assignment_id===a.id&&g.roll===id))),review=[]
 for(const w of works.filter(w=>w.assignment_id===a.id)){
 pending.delete(w.roll)
 if(!by.has(w.roll))continue
 await emit(['work',a.id,w.roll],w.submitted,[a.owner_id],'Submission · '+title,w.roll+' submitted work for '+a.subject,'Assignments','assignments',false,by.get(w.roll))
 if(!grades.some(g=>g.assignment_id===a.id&&g.roll===w.roll))review.push(w.roll)
 }
 if(review.length)await emit(['review',a.id],day,[a.owner_id],'Pending evaluation',title+' · '+review.length+' submissions waiting','Assignments','assignments',false,system,true)
 const left=Date.parse(due+'T23:59:59+05:30')-Date.now()
 if(left>0&&left<=86400000)await emit(['due',a.id,due],1,[...pending],'Due today · '+title,a.subject+' · '+due,'Assignments','assignments',true,system,true)
 for(const g of grades.filter(g=>g.assignment_id===a.id)){
 pending.delete(g.roll)
 await emit(['grade',a.id,g.roll],[g.score,g.feedback],[g.roll],'Evaluated · '+title,g.score+'/100 '+(g.feedback||''),'Assignments','assignments',g.score<40,from)
 if(g.score<40){risk.add(g.roll);await emit(['gradeF',a.id,g.roll],g.score,[a.owner_id],'Low assignment score · '+g.roll,title+' · '+g.score+'/100','Assignments','assignments',true)}
 }
 }
 if(tables.has('ev_results')&&tables.has('ev_tests'))for(const r of await q('SELECT r.roll,r.points,t.* FROM ev_results r JOIN ev_tests t ON t.id=r.test_id')){
 const low=r.points*100<40*r.maximum,msg=r.subject+' · '+r.title+' · '+r.points+'/'+r.maximum
 await emit(['exam',r.id,r.roll],[r.points,r.maximum],[r.roll],low?'Low score · Marks updated':'Marks updated',msg,'Performance','performance',low,by.get(r.teacher)||system)
 if(low){risk.add(r.roll);await emit(['examF',r.id,r.roll],r.points,[r.teacher],'Low score · '+r.roll,msg,'Performance','performance',true)}
 }
 if(tables.has('ev_library'))for(const r of await q('SELECT id,title,section,owner,subject FROM ev_library'))
 await emit(['resource',r.id],r.title,section(r.section),'Study material · '+r.subject,r.title,'Resources','resources',false,r.owner?by.get(r.owner)||system:admin)
 if(risk.size)await emit(['risk'],day,[admin.roll],'Daily academic review',risk.size+' students with attendance below 75% or an assessment below 40%. Review subject records for details.','Performance','reports',true,system,true)
 const value=JSON.stringify(next)
 if(value!==state.snapshot)await q('UPDATE ev_notice_state SET snapshot=? WHERE id=1',[value])
}
let running=false
async function tick(){
 if(running)return
 running=true
 try{await transaction(scan)}catch(e){console.error('Notification sync',e.code||e.message)}finally{running=false}
}
module.exports.start=()=>{tick();setInterval(tick,30000).unref()}

module.exports.warn=()=>transaction(async q=>{
 const [last]=await q("SELECT id FROM ev_mail WHERE author='@system' AND category='Security' AND stamp>? LIMIT 1",[Date.now()-60000])
 if(!last)await deliver(q,system,[admin.roll],'Administrator','Login attempts exceeded','Several login attempts reached the configured limit. Review recent access.','Security','High')
}).catch(e=>console.error('Login alert',e.code))

const guides={"Student":[["Resources","DBMS lab preparation","Please review the SQL examples in Learning Resources and bring your queries to the next lab.","resources","Varun Kapoor · Faculty"],["Academic","Semester record verification","Please check the marks shown for each subject. Include the subject and assessment name when reporting a discrepancy.","performance","Examination Office · Admin"],["Assignments","Project submission checklist","Include your roll number, source files and a short explanation of your approach in your project submission.","assignments","Ananya Mehta · Faculty"],["Attendance","Attendance correction requests","Review your subject attendance. Share the class date and slot with the concerned faculty member if you find a missing entry.","attendance","Academic Office · Admin"]],"Faculty":[["Resources","Request for lecture notes","Could you please share the notes from the last lecture? I would like to review the examples before the lab.","resources","Riya Bansal · Student"],["Performance","Internal assessment review","Please check the assessment totals for your sections before sharing results with students.","performance","Examination Office · Admin"],["Query","Clarification on project submission","Should I include the project report in the same file as the source code or submit a separate link?","assignments","Aarav Jain · Student"],["Attendance","Class register verification","Please check the dates and lecture slots in your attendance register and review any missing entries.","attendance","Academic Office · Admin"]],"Admin":[["Registration","Course registration assistance","My semester registration is showing as pending. Could you please confirm which details I need to complete?","students","Riya Bansal · Student"],["Academic","Section allocation review","Please confirm the faculty allocation for the database lab before the next practical session.","faculty","Varun Kapoor · Faculty"],["Academic","Course catalogue correction","Could you verify the credits listed for the programming lab against the current syllabus?","courses","Ananya Mehta · Faculty"],["Grievance","Attendance record review","My corrected attendance is still missing from the semester summary. Please review my record.","reports","Aarav Jain · Student"]]}
 async function ensureInboxGuides(q,u){
 const prefix='guide-v1-'+u.role+'-'
 const [{n}]=await q("SELECT COUNT(*) n FROM ev_mail m JOIN ev_receipt r ON r.mail=m.id WHERE m.author='@system' AND m.nonce LIKE ? AND r.recipient=?",[prefix+'%',u.roll])
 if(Number(n)>=4){
 const [old]=await q("SELECT id FROM ev_mail WHERE author='@system' AND nonce LIKE ? AND sender='EduVerse · System' LIMIT 1",[prefix+'%'])
 if(!old)return
 }
 for(const [i,[category,title,message,route,person]] of guides[u.role].entries()){
 const key=prefix+i
 const sampleSender=person+" · Demo"
 await q("INSERT INTO ev_mail(author,sender,audience,title,message,category,priority,url,route,stamp,nonce) VALUES('@system',?,?,?,?,?, 'Normal','',?,?,?) ON DUPLICATE KEY UPDATE sender=?,title=?,message=?,category=?,route=?",[sampleSender,u.role,title,message,category,route,Date.now(),key,sampleSender,title,message,category,route])
 await q("INSERT IGNORE INTO ev_receipt(mail,recipient) SELECT id,? FROM ev_mail WHERE author='@system' AND nonce=?",[u.roll,key])
 }
 }

Object.assign(module.exports,{transaction,deliver,admin,system,directory})
