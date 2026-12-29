const db=require('./db.js'),crypto=require('node:crypto'),fs=require('node:fs')
const derive=require('node:util').promisify(crypto.scrypt)
const keyfile=__dirname+'/.registry-admin'
const hash=async password=>{
 const salt=crypto.randomBytes(20).toString('hex')
 return salt+':'+(await derive(password,salt,64)).toString('hex')
}
const valid=async(password,stored)=>{
 const [salt,value]=stored.split(':')
 return typeof password==='string'&&password.length<=256&&crypto.timingSafeEqual(await derive(password,salt,64),Buffer.from(value,'hex'))
}
const sessions=new Map()
let attempts=[],ready
const defaults={name:'Manav Rachna University',code:'MRU',year:'2026–27',contact:'',attendance:75,score:40}
async function setup(){
 for(const sql of [
 'CREATE TABLE IF NOT EXISTS ev_student_docs(roll VARCHAR(15),levelno INT,extension VARCHAR(4),content MEDIUMBLOB NOT NULL,PRIMARY KEY(roll,levelno)) ENGINE=InnoDB',
 'CREATE TABLE IF NOT EXISTS ev_office_people(roll VARCHAR(15) PRIMARY KEY,disabled TINYINT DEFAULT 0,profile TEXT NOT NULL) ENGINE=InnoDB',
 'CREATE TABLE IF NOT EXISTS ev_office_config(id INT PRIMARY KEY,settings TEXT,rev INT DEFAULT 0) ENGINE=InnoDB',
 'CREATE TABLE IF NOT EXISTS ev_office_log(id INT AUTO_INCREMENT PRIMARY KEY,action VARCHAR(200),created TIMESTAMP DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB',
 "INSERT IGNORE INTO ev_office_config(id,settings) VALUES(1,'{}')",
 ])await db.query(sql)
}
const init=()=>ready??=setup().catch(e=>{ready=null;throw e})
const check=(ok,msg='Invalid input',status=400)=>{if(!ok)throw Object.assign(Error(msg),{status})}
function field(v,n=100,optional=false){
 check(typeof v==='string'&&v.trim().length<=n&&(optional||v.trim())&&!/[\x00-\x1f]/.test(v))
 return v.trim()
}
function number(v,min,max){
 check(Number.isInteger(v)&&v>=min&&v<=max)
 return v
}
const disabled=async roll=>{await init();return !!(await db.query('SELECT disabled FROM ev_office_people WHERE roll=?',[roll]))[0][0]?.disabled}
async function office({token,body:b,post,send,userSessions}){
 let c
 try{
 const now=Date.now()
 for(const [id,expiry] of sessions)if(now>=expiry)sessions.delete(id)
 if(post&&b.action==='login'){
 attempts=attempts.filter(t=>now-t<60000)
 if(attempts.length===10)require('./notices.cjs').warn();check(attempts.length<10,'Wait one minute before retrying.',429)
 attempts.push(now)
 check(String(b.email).trim().toLowerCase()==='admin@eduverse.ai'&&await valid(b.password,(process.env.REGISTRY_ADMIN_HASH || fs.readFileSync(keyfile,'utf8'))),'Check your admin email and password.',403)
 const id=crypto.randomBytes(32).toString('hex')
 sessions.delete(token);sessions.set(id,now+3600000)
 return send({token:id})
 }
 check(sessions.has(token),'Admin sign-in required.',401)
 if(post&&b.action==='campusEvents')return await require('./campusEvents.cjs').handle(require('./notices.cjs').admin,b,send);
 if(post&&b.action==='notices'){const mail=require('./notices.cjs');return await mail.handle(mail.admin,b,send)}
 if(post&&b.action==='session')return send(true)
 if(post&&b.action==='logout'){sessions.delete(token);return send(true)}
 await init()
 c=await db.getConnection()
 const q=async(sql,args=[])=>(await c.query(sql,args))[0]
 await c.beginTransaction()
 const [config]=await q('SELECT settings,rev FROM ev_office_config WHERE id=1'+(post?' FOR UPDATE':''))
   if(post&&b.action==='courseList'){
 const rows=await q('SELECT * FROM ev_catalog ORDER BY subject')
 const teachers=await q("SELECT u.roll,u.name,COALESCE(p.disabled,0) disabled FROM erp_users u LEFT JOIN ev_office_people p ON p.roll=u.roll WHERE u.role='Faculty' ORDER BY u.name")
 const links=await q("SELECT t.section,t.subject,t.faculty_id,COUNT(s.roll) students FROM erp_teaching t LEFT JOIN erp_users s ON s.section=t.section AND s.role='Student' GROUP BY t.section,t.subject,t.faculty_id ORDER BY t.section")
 const history=await courseHistory(q)
 for(const t of links)t.locked=history.has(t.section+'|'+t.subject)
 await c.commit()
 return send({rows,teachers,links,rev:config.rev})
 }
 if(post&&b.action==='facultyList'){
 const rows=await q("SELECT u.roll,u.name,u.email,COALESCE(p.disabled,0) disabled,p.profile FROM erp_users u LEFT JOIN ev_office_people p ON p.roll=u.roll WHERE u.role='Faculty' ORDER BY u.roll")
 const links=await q("SELECT t.faculty_id,t.section,t.subject,COUNT(s.roll) students FROM erp_teaching t LEFT JOIN erp_users s ON s.section=t.section AND s.role='Student' GROUP BY t.faculty_id,t.section,t.subject ORDER BY t.section")
 for(const u of rows){
 const p=JSON.parse(u.profile||'{}')
 delete u.profile
 u.links=links.filter(t=>t.faculty_id===u.roll)
 u.department=p.department||'Computer Science'
 u.designation=p.designation||'Faculty Member'
 u.phone=p.phone||''
 u.status=u.disabled?'Inactive':'Active'
 }
 await c.commit()
 return send({rows,rev:config.rev})
 }
  if(post&&['academicReport','adminOverview'].includes(b.action)){
 const tables=new Set((await q('SHOW TABLES')).map(r=>Object.values(r)[0]))
 const people=await q("SELECT u.roll,u.name,u.section,p.profile FROM erp_users u LEFT JOIN ev_office_people p ON p.roll=u.roll WHERE u.role='Student' ORDER BY u.section,u.roll")
 const courses=await q("SELECT t.section,t.subject,f.name teacher FROM erp_teaching t JOIN erp_users f ON f.roll=t.faculty_id ORDER BY t.subject")
 const attendance=await q('SELECT roll,subject,SUM(present) attended,COUNT(*) total FROM erp_marks GROUP BY roll,subject')
 const assignments=await q("SELECT g.roll,a.subject,AVG(g.score) score,COUNT(g.score) n FROM erp_grades g JOIN erp_assignments a ON a.id=g.assignment_id JOIN erp_teaching t ON t.subject=a.subject AND t.section=a.section AND t.faculty_id=a.owner_id GROUP BY g.roll,a.subject")
 const tests=tables.has('ev_results')?await q("SELECT r.roll,e.subject,AVG(100*r.points/NULLIF(e.maximum,0)) score,COUNT(*) n FROM ev_results r JOIN ev_tests e ON e.id=r.test_id JOIN erp_teaching t ON t.subject=e.subject AND t.section=e.section AND t.faculty_id=e.teacher "+(tables.has('ev_exam_map')?'LEFT JOIN ev_exam_map m ON m.test_id=e.id ':'')+"WHERE e.maximum>0 AND "+(tables.has('ev_exam_map')?'COALESCE(m.component,e.title)':'e.title')+" NOT REGEXP '^CE? *[-.]? *[56]( *·.*)?$' GROUP BY r.roll,e.subject"):[]
 const index=rows=>new Map(rows.map(x=>[x.roll+'|'+x.subject,x]))
 const a=index(attendance),g=index(assignments),e=index(tests)
 const rows=people.map(({roll,name,section,profile})=>{
 const semester=Number(JSON.parse(profile||'{}').semester)||5
 const subjects=courses.filter(t=>t.section===section).map(t=>{
 const k=roll+'|'+t.subject
 return {subject:t.subject,teacher:t.teacher,total:Number(a.get(k)?.total||0),present:Number(a.get(k)?.attended||0),assignment:g.get(k)?.score==null?null:Number(g.get(k).score),exam:e.get(k)?.score==null?null:Number(e.get(k).score),graded:Number(g.get(k)?.n||0),tests:Number(e.get(k)?.n||0)}
 })
 return {roll,name,section,semester,subjects}
 })
if(b.action==='adminOverview'){
 const mean=a=>{const valid=a.filter(Number.isFinite);return valid.length?valid.reduce((x,y)=>x+y,0)/valid.length:null}
 const metrics=rows.map(({name,roll,section,subjects})=>{
 const n=subjects.reduce((s,x)=>s+x.total,0)
 const att=n?subjects.reduce((s,x)=>s+x.present,0)*100/n:null
 const score=mean(subjects.map(x=>mean([x.assignment,x.exam])))
 return {name,roll,section,att,score}
 })
 const risk=metrics.filter(x=>x.att!=null&&x.att<75||x.score!=null&&x.score<40)
 const severity=x=>Math.min((x.att??100)/75,(x.score??100)/40)
 risk.sort((a,b)=>severity(a)-severity(b))
 const courseQueue=[],grievanceQueue=[]
 for(const {name,roll,profile} of people){
 const p=JSON.parse(profile||'{}')
 const item={title:name+' · '+roll,url:'/admin/students?review='+encodeURIComponent(roll)}
 if(p.registration==='Pending')courseQueue.push(item)
 if(['Open','In review'].includes(p.grievance))grievanceQueue.push({...item,title:item.title+' · '+p.grievance})
 }
 const users=await q("SELECT u.role,COUNT(*) n,SUM(COALESCE(p.disabled,0)=0) active FROM erp_users u LEFT JOIN ev_office_people p ON p.roll=u.roll GROUP BY u.role")
 const faculty=users.find(x=>x.role==='Faculty')
 const [catalog]=tables.has("ev_catalog")?await q("SELECT COUNT(*) n,COUNT(IF(archived=0,1,NULL)) active FROM ev_catalog"):await q("SELECT COUNT(DISTINCT subject) n,COUNT(DISTINCT subject) active FROM erp_teaching")
 const events=(await q('SELECT id,meta FROM ev_campus_events')).map(x=>({...JSON.parse(x.meta),id:x.id})).filter(x=>!x.retired&&(x.status!=='Draft'||x.owner==='@admin'))
 const pending=events.filter(x=>x.status==='Pending admin')
 const inbox=" FROM ev_receipt r JOIN ev_mail m ON m.id=r.mail WHERE r.recipient='@admin' AND r.hidden=0"
 const notifications=tables.has('ev_mail')&&tables.has('ev_receipt')?await q('SELECT m.id,m.title,m.sender,m.stamp,r.seen'+inbox+' ORDER BY m.id DESC LIMIT 4'):[]
 const unread=notifications.length?(await q('SELECT COUNT(*) n'+inbox+' AND r.seen=0'))[0].n:0
 const recent=await q("SELECT action,UNIX_TIMESTAMP(created)*1000 stamp FROM ev_office_log ORDER BY id DESC LIMIT 8")
 if(tables.has('ev_mail'))recent.push(...await q("SELECT m.title action,m.stamp,m.route FROM ev_receipt r JOIN ev_mail m ON r.mail=m.id WHERE r.recipient='@admin' AND r.hidden=0 AND (m.nonce IS NULL OR m.nonce NOT LIKE 'guide-v1-%') ORDER BY m.id DESC LIMIT 8"))
 recent.sort((x,y)=>y.stamp-x.stamp)
 const now=new Date(Date.now()+19800000).toISOString().slice(0,16)
 const upcoming=events.filter(x=>x.status==='Published'&&x.start>now).sort((x,y)=>x.start.localeCompare(y.start))
 await c.commit()
 return send({students:rows.length,activeStudents:Number(users.find(x=>x.role==='Student')?.active||0),faculty:faculty?.n||0,activeFaculty:Number(faculty?.active||0),courses:catalog.n,activeCourses:catalog.active,events:events.length,upcoming:upcoming.length,pending:pending.length,review:pending[0]?.id,approvals:[['Event requests',pending.map(x=>({title:x.title+(x.demo?' · Demo':''),url:'/admin/events?event='+x.id}))],['Course registrations',courseQueue],['Open grievances',grievanceQueue]],att:mean(metrics.map(x=>x.att)),score:mean(metrics.map(x=>x.score)),risk,notifications,unread,activity:recent.slice(0,6),stamp:Date.now()})
}

 await c.commit()
 return send({rows})
 }
 if(post&&b.action==='document'){
 const [doc]=await q('SELECT extension,content FROM ev_student_docs WHERE roll=? AND levelno=?',[field(b.roll,15),number(b.level,10,12)])
 check(doc,'No document found.')
 await c.commit()
 return send({ext:doc.extension,data:doc.content.toString('base64')})
 }
 if(!post){
 const users=await q("SELECT u.roll,u.name,u.email,u.role,u.section,p.profile,COALESCE(p.disabled,0) disabled FROM erp_users u LEFT JOIN ev_office_people p ON p.roll=u.roll WHERE u.role='Student' ORDER BY u.section,u.name,u.roll")
 for(const u of users)u.profile=JSON.parse(u.profile||'{}')
 const mentors=await q("SELECT t.section,f.name,f.roll FROM erp_teaching t JOIN erp_users f ON f.roll=t.faculty_id WHERE f.role='Faculty' ORDER BY f.roll")
 for(const u of users){
 const p=u.profile
 const n=Number(u.roll.replace(/\D/g,''))||1
 const family=u.name.trim().split(/\s+/).pop()
 const team=mentors.filter(m=>m.section===u.section)
 const m=team[(n-1)%team.length]
 const phone=(k,id=n)=>'000'+k+String(id).padStart(6,'0')
 const sample={phone:phone(1),personalEmail:u.roll.toLowerCase()+'@example.test',
 guardian:['Vikram','Manish','Rakesh','Arun','Sanjay','Deepak','Rajesh','Amit','Pankaj','Vivek','Rohit'][n%11]+' '+family,
 mother:['Reena','Sunita','Pooja','Kavita','Neha','Renu','Anita','Suman','Geeta'][n%9]+' '+family,
 guardianPhone:phone(2),motherPhone:phone(3),parentEmail:'family.'+u.roll.toLowerCase()+'@example.test',
 mentor:m?.name||'Demo mentor '+u.section,mentorPhone:phone(4,Number(m?.roll.slice(3))||1),
 tenth:(71+(n*17%260)/10).toFixed(1)+'%',twelfth:(68+(n*31%300)/10).toFixed(1)+'%',
 cgpa:(6+(n*73%380)/100).toFixed(2),semester:5,registration:n%29?'Registered':'Pending',grievance:n%31?'No grievance':'Resolved'}
 u.demo=[]
 for(const [k,v] of Object.entries(sample))if(p[k]==null||String(p[k]).trim()===''||p[k]==='Not recorded'){p[k]=v;u.demo.push(k)}
 }
 const tables=new Set((await q('SHOW TABLES')).map(r=>Object.values(r)[0]))
 const attendance=await q('SELECT roll,subject,SUM(present) attended,COUNT(*) total FROM erp_marks GROUP BY roll,subject')
 const exams=tables.has('ev_results')?await q("SELECT r.roll,t.subject,AVG(100*r.points/NULLIF(t.maximum,0)) score FROM ev_results r JOIN ev_tests t ON t.id=r.test_id WHERE t.title NOT REGEXP '^CE? *[56]([^0-9]|$)' GROUP BY r.roll,t.subject"):[]
 const grades=await q('SELECT g.roll,a.subject,AVG(g.score) score FROM erp_grades g JOIN erp_assignments a ON g.assignment_id=a.id GROUP BY g.roll,a.subject')
 const result={docs:await q("SELECT roll,levelno FROM ev_student_docs"),users,attendance,exams,grades,rev:config.rev,settings:defaults,teaching:await q("SELECT section,subject FROM erp_teaching ORDER BY subject")}
 await c.commit()
 return send(result)
 }
 check(b.rev===config.rev,'Records changed. Refresh and try again.',409)
 let log,expire
 if(b.action==='courseSave'||b.action==='courseArchive'){
 const subject=field(b.subject),[old]=await q('SELECT * FROM ev_catalog WHERE subject=? FOR UPDATE',[subject])
 check(!old||subject===old.subject,'Use the exact course name.')
 if(b.action==='courseArchive'){
 check(old,'Course not found.')
 const archive=number(b.archived,0,1)
 await q('UPDATE ev_catalog SET archived=? WHERE subject=?',[archive,subject])
 log=(archive?'Archived ':'Restored ')+subject
 }else{
 check(b.create===true?!old:!!old,'Check the course name or refresh the page.')
 check(!old?.archived,'Restore this course first.')
 const code=field(b.code,24).toUpperCase(),dept=field(b.department,80),term=number(b.semester,1,8),credits=number(b.credits,0,30)
 check(/^[A-Z0-9][A-Z0-9._-]*$/.test(code),'Use letters, digits, dots, underscores or hyphens in the code.')
 check(!(await q('SELECT subject FROM ev_catalog WHERE code=? AND subject<>?',[code,subject])).length,'Course code already exists.')
 if(old)await q('UPDATE ev_catalog SET code=?,department=?,semester=?,credits=?,sample=? WHERE subject=?',[code,dept,term,credits,old.sample&&!b.confirmDetails?1:0,subject])
 else await q('INSERT INTO ev_catalog(subject,code,department,semester,credits,sample) VALUES(?,?,?,?,?,0)',[subject,code,dept,term,credits])
 const links=await q('SELECT section,subject,faculty_id FROM erp_teaching FOR UPDATE')
 const history=await courseHistory(q)
 const affected=new Set()
 check(b.allocations&&typeof b.allocations==='object')
 for(const section of ['A','B','C','D']){
 const previous=links.find(x=>x.subject===subject&&x.section===section)?.faculty_id||''
 const teacher=field(b.allocations[section],15,true)
 if(previous===teacher)continue
 check(!history.has(section+'|'+subject),'Section '+section+' has linked academic records. Existing allocation retained.')
 if(teacher){
 const [member]=await q("SELECT u.roll FROM erp_users u LEFT JOIN ev_office_people p ON p.roll=u.roll WHERE u.role='Faculty' AND u.roll=? AND COALESCE(p.disabled,0)=0",[teacher])
 check(member?.roll===teacher,'Select active faculty.')
 check(!links.some(x=>x.subject!==subject&&x.faculty_id===teacher&&x.section===section),'This faculty already teaches section '+section+'.')
 }
 if(previous){affected.add(previous);await q('DELETE FROM erp_teaching WHERE section=? AND subject=?',[section,subject])}
 if(teacher){affected.add(teacher);await q('INSERT INTO erp_teaching(section,subject,faculty_id) VALUES(?,?,?)',[section,subject,teacher])}
 }
 for(const id of affected){
 const assigned=await q('SELECT section FROM erp_teaching WHERE faculty_id=? ORDER BY section',[id])
 check(assigned.length<=3,'Maximum three sections per faculty member.')
 await q("UPDATE erp_users SET section=? WHERE role='Faculty' AND roll=?",[assigned.map(x=>x.section).join(''),id])
 }
 log=(old?'Updated ':'Added ')+subject
 }
 }else

  if(b.action==='facultySave'||b.action==='facultyStatus'){
 const roll=field(b.roll,15)
 check(/^FAC[0-9]{3,8}$/.test(roll),'Use FAC followed by 3 to 8 digits.')
 const [old]=await q('SELECT role,roll FROM erp_users WHERE roll=? FOR UPDATE',[roll])
 const add=b.action==='facultySave'&&b.create===true
 check(add?!old:old?.role==='Faculty'&&old.roll===roll,'Check faculty ID. It may already be in use.')
 if(!add)expire=roll
 if(b.action==='facultyStatus'){
 const off=number(b.disabled,0,1)
 await q("INSERT INTO ev_office_people(roll,disabled,profile) VALUES(?,?,'{}') ON DUPLICATE KEY UPDATE disabled=VALUES(disabled)",[roll,off])
 log=(off?'Suspended ':'Restored ')+roll
 }else{
 const name=field(b.name),email=field(b.email,150).toLowerCase()
 check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)&&email!=='admin@eduverse.ai','Enter a valid faculty email.')
 const [prev]=await q('SELECT profile FROM ev_office_people WHERE roll=?',[roll])
 const profile={...JSON.parse(prev?.profile||'{}'),phone:field(b.phone||'',30,true),department:field(b.department),designation:field(b.designation)}
 if(add||b.password)check(typeof b.password==='string'&&b.password.length>=12&&b.password.length<=128,'Use a password of 12–128 characters.')
 if(add)await q("INSERT INTO erp_users(roll,name,email,role,section,passhash) VALUES(?,?,?,'Faculty','',?)",[roll,name,email,await hash(b.password)])
 else{
 await q('UPDATE erp_users SET name=?,email=? WHERE roll=?',[name,email,roll])
 if(b.password)await q('UPDATE erp_users SET passhash=? WHERE roll=?',[await hash(b.password),roll])
 }
 await q('INSERT INTO ev_office_people(roll,profile) VALUES(?,?) ON DUPLICATE KEY UPDATE profile=VALUES(profile)',[roll,JSON.stringify(profile)])
 log=(add?'Created ':'Edited ')+roll
 }
 }else
 if(b.action==='person'){
 const roll=field(b.roll,15),name=field(b.name),email=field(b.email,150).toLowerCase(),student=b.role==='Student'
 check(student)
 check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)&&email!=='admin@eduverse.ai','Invalid or reserved email.')
 const [old]=await q('SELECT role,section,roll FROM erp_users WHERE roll=? FOR UPDATE',[roll])
 check(b.create?!old:old?.role===b.role&&old.roll===roll,'Check account ID or role.')
 const profile=b.semester?{semester:number(Number(b.semester),1,8)}:{}
 for(const k of ['phone','guardian','guardianPhone','mentor','mother','motherPhone','parentEmail','tenth','twelfth','mentorPhone','registration','grievance','cgpa','personalEmail'])profile[k]=field(b[k]||'',150,true)
 if(!old){
 check((student?/^CSE\d{3,8}$/:/^FAC\d{3,8}$/).test(roll),'Use CSE followed by 3–8 digits.')
 check(!student||/^[ABCD]$/.test(field(b.section,1)))
 check(typeof b.password==='string'&&b.password.length>=12&&b.password.length<=128,'Password requires 12–128 characters.')
 await q('INSERT INTO erp_users(roll,name,email,role,section,passhash) VALUES(?,?,?,?,?,?)',[roll,name,email,b.role,student?b.section:'',await hash(b.password)])
 }else{
 await q('UPDATE erp_users SET name=?,email=? WHERE roll=?',[name,email,roll])
 if(b.password){check(typeof b.password==='string'&&b.password.length>=12&&b.password.length<=128);await q('UPDATE erp_users SET passhash=? WHERE roll=?',[await hash(b.password),roll]);expire=roll}
 }
 const [prior]=await q('SELECT profile FROM ev_office_people WHERE roll=?',[roll])
 const saved=JSON.parse(prior?.profile||'{}')
 for(const key of Object.keys(profile))if(!Object.hasOwn(b,key))delete profile[key]
 Object.assign(profile,{...saved,...profile})
 await q('INSERT INTO ev_office_people(roll,profile) VALUES(?,?) ON DUPLICATE KEY UPDATE profile=VALUES(profile)',[roll,JSON.stringify(profile)])
 for(const level of [10,12]){
 const data=b['file'+level]
 if(!data)continue
 check(typeof data==='string'&&data.length<2800000,'File too large')
 const bytes=Buffer.from(data,'base64'),sig=bytes.subarray(0,8).toString('hex')
 const ext=sig.startsWith('255044462d')?'pdf':sig.startsWith('ffd8ff')?'jpg':sig==='89504e470d0a1a0a'?'png':''
 check(ext&&bytes.length<=2097152,'Choose a PDF, JPG or PNG up to 2 MB.')
 await q('INSERT INTO ev_student_docs VALUES(?,?,?,?) ON DUPLICATE KEY UPDATE extension=VALUES(extension),content=VALUES(content)',[roll,level,ext,bytes])
 }
 log=(old?'Updated ':'Created ')+roll
 }else if(b.action==='status'){
 const roll=field(b.roll,15).toUpperCase()
 check((await q("SELECT roll FROM erp_users WHERE roll=? AND role='Student'",[roll])).length)
 const off=number(b.disabled,0,1)
 await q("INSERT INTO ev_office_people(roll,disabled,profile) VALUES(?,?,'{}') ON DUPLICATE KEY UPDATE disabled=VALUES(disabled)",[roll,off])
 expire=roll;log=(off?'Suspended ':'Restored ')+roll
 }else check(false)
 await q('UPDATE ev_office_config SET rev=rev+1 WHERE id=1')
 await q('INSERT INTO ev_office_log(action) VALUES(?)',[log])
 await c.commit()
 if(expire)for(const [id,s] of userSessions)if(s.user.roll===expire)userSessions.delete(id)
 return send(true)
 }catch(e){
 if(c)await c.rollback()
 if(!e.status)console.error('Office:',e.code||e.name)
 return send(e.status?e.message:e.code==='ER_DUP_ENTRY'?'Duplicate email, ID or teaching allocation.':'Check database setup and field values.',e.status||400)
 }finally{c?.release()}
}
module.exports={office,disabled,hash,keyfile,init}

async function courseHistory(q){
 const tables=new Set((await q('SHOW TABLES')).map(r=>Object.values(r)[0]))
 const used=new Set()
 for(const [table,sql] of [
 ['erp_marks','SELECT DISTINCT u.section,m.subject FROM erp_marks m JOIN erp_users u ON u.roll=m.roll'],
 ['erp_assignments','SELECT DISTINCT section,subject FROM erp_assignments'],
 ['ev_tests','SELECT DISTINCT section,subject FROM ev_tests'],
 ['ev_library','SELECT DISTINCT section,subject FROM ev_library WHERE owner IS NOT NULL']]){
 if(tables.has(table))for(const r of await q(sql))used.add(r.section+'|'+r.subject)
 }
 return used
}
async function initCatalogue(){
 await db.query("CREATE TABLE IF NOT EXISTS ev_catalog(subject VARCHAR(100) PRIMARY KEY,code VARCHAR(24) UNIQUE NOT NULL,department VARCHAR(80) NOT NULL,semester INT NOT NULL,credits INT NOT NULL,archived TINYINT DEFAULT 0,sample TINYINT DEFAULT 1) ENGINE=InnoDB")
 const [rows]=await db.query('SELECT DISTINCT subject FROM erp_teaching ORDER BY subject')
 for(const [i,r] of rows.entries()){
 if((await db.query('SELECT subject FROM ev_catalog WHERE subject=?',[r.subject]))[0].length)continue
 let code='CSE'+(501+i)
 while((await db.query('SELECT subject FROM ev_catalog WHERE code=?',[code]))[0].length)code+='X'
 await db.query("INSERT INTO ev_catalog(subject,code,department,semester,credits) VALUES(?,?,'Computer Science',5,?)",[r.subject,code,i%2?3:4])
 }
}
module.exports.initCatalogue=initCatalogue
