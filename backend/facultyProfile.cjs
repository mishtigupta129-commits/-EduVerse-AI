const db=require('./db.js')
module.exports=async function profile(u,post,b,send){
 if(u.role!=='Faculty')return send('Faculty access required',403)
 const c=await db.getConnection()
 const q=async(sql,args=[])=>(await c.query(sql,args))[0]
 try{
  await q('CREATE TABLE IF NOT EXISTS ev_faculty_bio(roll VARCHAR(15) PRIMARY KEY,details TEXT NOT NULL,photo MEDIUMTEXT,rev INT DEFAULT 0) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4')
  await c.beginTransaction()
  if(post)await q('SELECT rev FROM ev_office_config WHERE id=1 FOR UPDATE')
  const [person]=await q('SELECT profile FROM ev_office_people WHERE roll=?',[u.roll])
  const office=JSON.parse(person?.profile||'{}')
  const [record]=await q('SELECT * FROM ev_faculty_bio WHERE roll=?',[u.roll])
  let details=JSON.parse(record?.details||'{}'),photo=record?.photo||'',rev=record?.rev||0
  if(post){
   const fail=async(msg,status=400)=>{await c.rollback();return send(msg,status)}
   if(b?.rev!==rev||b.originalPhone!==(office.phone||''))return await fail('Profile changed. Reload before editing again.',409)
   const values={}
   for(const [key,max] of Object.entries({phone:20,alternate:150,room:80,hours:120,degree:120,focus:150,experience:2,bio:600})){
    const v=b[key]??''
    if(typeof v!=='string'||v.length>max)return await fail('Invalid '+key)
    values[key]=v.trim()
   }
   const {phone,alternate,experience}=values
   if(phone&&(!/^\+?[0-9 ()-]+$/.test(phone)||!/^\d{7,15}$/.test(phone.replace(/\D/g,''))))return await fail('Enter a phone number with 7 to 15 digits.')
   if(alternate&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(alternate))return await fail('Check your alternate email.')
   if(experience&&!/^\d{1,2}$/.test(experience))return await fail('Enter whole years of experience.')
   photo=b.photo??photo
   if(typeof photo!=='string'||photo.length>500000||(photo&&(!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(photo)||Buffer.from(photo.split(',')[1],'base64').at(-1)!==217)))return await fail('Choose a valid profile photo.')
   if(phone!==(office.phone||'')){
    office.phone=phone
    await q('INSERT INTO ev_office_people(roll,profile) VALUES(?,?) ON DUPLICATE KEY UPDATE profile=VALUES(profile)',[u.roll,JSON.stringify(office)])
    await q('UPDATE ev_office_config SET rev=rev+1 WHERE id=1')
   }
   delete values.phone
   details=values
   await q('INSERT INTO ev_faculty_bio(roll,details,photo,rev) VALUES(?,?,?,?) ON DUPLICATE KEY UPDATE details=VALUES(details),photo=VALUES(photo),rev=VALUES(rev)',[u.roll,JSON.stringify(details),photo,++rev])
   await q('INSERT INTO ev_office_log(action) VALUES(?)',[u.roll+' updated faculty profile'])
  }
  const classes=await q("SELECT t.section,t.subject,COUNT(DISTINCT s.roll) students FROM erp_teaching t LEFT JOIN erp_users s ON s.section=t.section AND s.role='Student' WHERE t.faculty_id=? GROUP BY t.section,t.subject ORDER BY t.section,t.subject",[u.roll])
  await c.commit()
  return send({...details,photo,rev,classes,phone:office.phone||'',name:u.name,email:u.email,roll:u.roll,department:office.department||'Computer Science',designation:office.designation||'Faculty Member'})
 }catch(e){await c.rollback();throw e}finally{c.release()}
}
