const db=require('./db.js')
module.exports=async function facultyHome(u,slots,send){
 if(u.role!=='Faculty')return send('Faculty access required',403)
 const c=await db.getConnection()
 try{
 await c.beginTransaction()
 const q=async(sql,args=[u.roll])=>(await c.query(sql,args))[0]
 const tables=new Set((await q('SHOW TABLES',[])).map(x=>Object.values(x)[0]))
 const day=new Date(Date.now()+19800000).toISOString().slice(0,10)
 const classes=await q("SELECT DISTINCT section,subject FROM erp_teaching WHERE faculty_id=? ORDER BY section,subject")
 const members=await q("SELECT s.section,s.roll,s.name,t.subject FROM erp_teaching t JOIN erp_users s ON s.section=t.section AND s.role='Student' WHERE t.faculty_id=?")
 const today=await q("SELECT t.section,t.subject,m.slot,COUNT(*) n,SUM(m.present) p FROM erp_teaching t JOIN erp_users s ON s.section=t.section AND s.role='Student' JOIN erp_marks m ON m.roll=s.roll AND m.subject=t.subject WHERE t.faculty_id=? AND m.day=? GROUP BY t.section,t.subject,m.slot ORDER BY m.slot",[u.roll,day])
 const assigned=" FROM erp_assignments a JOIN erp_teaching t ON t.section=a.section AND t.subject=a.subject AND t.faculty_id=a.owner_id JOIN erp_users s ON s.section=a.section AND s.role='Student' "
 const queue=tables.has('erp_work')?await q("SELECT a.id,a.section,a.subject,a.title,CAST(a.due AS CHAR) due,COUNT(*) n"+assigned+"JOIN erp_work w ON w.assignment_id=a.id AND w.roll=s.roll LEFT JOIN erp_grades g ON g.assignment_id=a.id AND g.roll=w.roll WHERE t.faculty_id=? AND g.score IS NULL GROUP BY a.id,a.section,a.subject,a.title,a.due ORDER BY a.due,a.id"):[]
 const events=tables.has('ev_campus_events')?(await q("SELECT id,meta FROM ev_campus_events",[])).map(x=>({...JSON.parse(x.meta),id:x.id})).filter(x=>!x.retired&&x.faculty===u.roll&&x.status==='Pending faculty').map(({id,title,organizer,start})=>({id,title,organizer,start})):[]
 const inbox=tables.has('ev_receipt')?await q('SELECT m.id,m.title,m.sender,m.stamp,r.seen FROM ev_receipt r JOIN ev_mail m ON m.id=r.mail WHERE r.recipient=? AND r.hidden=0 ORDER BY m.id DESC LIMIT 4'):[]
 await c.commit()
 return send({name:u.name,stamp:Date.now(),day,classes,students:new Set(members.map(x=>x.roll)).size,today:today.length,queue,events,inbox})
 }catch(err){await c.rollback();console.error('Faculty overview',err.code);return send('Could not load faculty records. Check the ERP server.',500)}
 finally{c.release()}
}
