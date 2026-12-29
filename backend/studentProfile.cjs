const db=require('./db.js')
module.exports=async function profile(u,post,b,send){
 if(u.role!=='Student')return send('Student access required',403)
 const c=await db.getConnection()
 const q=async(sql,args=[])=>(await c.query(sql,args))[0]
 try{
  await q('CREATE TABLE IF NOT EXISTS ev_student_bio(roll VARCHAR(15) PRIMARY KEY,details TEXT NOT NULL,photo MEDIUMTEXT,rev INT DEFAULT 0) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4')
  await c.beginTransaction()
  if(post)await q('SELECT rev FROM ev_office_config WHERE id=1 FOR UPDATE')
  const [person]=await q('SELECT profile FROM ev_office_people WHERE roll=?',[u.roll])
  const office=JSON.parse(person?.profile||'{}')
  const [record]=await q('SELECT * FROM ev_student_bio WHERE roll=?',[u.roll])
  let details=JSON.parse(record?.details||'{}'),photo=record?.photo||'',rev=record?.rev||0
  const mentors=await q("SELECT t.section,f.name,f.roll FROM erp_teaching t JOIN erp_users f ON f.roll=t.faculty_id WHERE t.section=? AND f.role='Faculty' ORDER BY f.roll",[u.section])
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
  Object.assign(sample,{city:'Faridabad, Haryana',skills:'Python, SQL, React',bio:'I enjoy building web apps and exploring machine learning.',interests:'Photography, badminton, coding clubs'})
  const editable=['phone','personalEmail','city','skills','bio','interests']
  const values={},demo=[]
  for(const key of [...editable,'guardian','guardianPhone','semester','mentor','registration','cgpa']){
   const v=['city','skills','bio','interests'].includes(key)?details[key]:office[key]
   if(v==null||!String(v).trim()||v==='Not recorded'){values[key]=sample[key];demo.push(key)}
   else values[key]=v
  }
  if(post){
   const fail=async(msg,status=400)=>{await c.rollback();return send(msg,status)}
   if(b?.rev!==rev||b.originalPhone!==values.phone||b.originalEmail!==values.personalEmail)return await fail('Profile changed. Reload before editing again.',409)
   let sync=false
   for(const key of editable){
    if(!Object.hasOwn(b,key))continue
    const v=b[key]
    if(typeof v!=='string'||v.length>(key==='bio'?600:key==='phone'?20:150))return await fail('Invalid '+key)
    const val=v.trim()
    if(val===values[key])continue
    if(key==='phone'&&val&&(!/^\+?[0-9 ()-]+$/.test(val)||!/^\d{7,15}$/.test(val.replace(/\D/g,''))))return await fail('Enter a phone number with 7 to 15 digits.')
    if(key==='personalEmail'&&val&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val))return await fail('Check your email.')
    if(['phone','personalEmail'].includes(key)){office[key]=val;sync=true}
    else details[key]=val
    values[key]=val||sample[key]
    if(val&&demo.includes(key))demo.splice(demo.indexOf(key),1)
    if(!val&&!demo.includes(key))demo.push(key)
   }
   photo=b.photo??photo
   if(typeof photo!=='string'||photo.length>500000||(photo&&(!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(photo)||Buffer.from(photo.split(',')[1],'base64').at(-1)!==217)))return await fail('Choose a valid profile photo.')
   if(sync){
    await q('INSERT INTO ev_office_people(roll,profile) VALUES(?,?) ON DUPLICATE KEY UPDATE profile=VALUES(profile)',[u.roll,JSON.stringify(office)])
    await q('UPDATE ev_office_config SET rev=rev+1 WHERE id=1')
   }

   await q('INSERT INTO ev_student_bio(roll,details,photo,rev) VALUES(?,?,?,?) ON DUPLICATE KEY UPDATE details=VALUES(details),photo=VALUES(photo),rev=VALUES(rev)',[u.roll,JSON.stringify(details),photo,++rev])
   await q('INSERT INTO ev_office_log(action) VALUES(?)',[u.roll+' updated student profile'])
  }
  const classes=await q("SELECT DISTINCT t.subject,f.name teacher FROM erp_teaching t JOIN erp_users f ON f.roll=t.faculty_id WHERE t.section=? ORDER BY t.subject",[u.section])
  await c.commit()
  return send({...values,demo,photo,rev,classes,name:u.name,email:u.email,roll:u.roll,section:u.section})
 }catch(e){await c.rollback();throw e}finally{c.release()}
}
