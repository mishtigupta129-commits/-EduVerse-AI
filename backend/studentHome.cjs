const db=require('./db.js')
module.exports=async function studentHome(u,send){
 if(u.role!=='Student')return send('Student access required',403)
 const q=async(sql,args=[])=>(await db.query(sql,args))[0]
 const tables=new Set((await q('SHOW TABLES')).map(x=>Object.values(x)[0]))
 const day=new Date(Date.now()+19800000).toISOString().slice(0,10)
 const subjects=await q('SELECT DISTINCT subject FROM erp_teaching WHERE section=? ORDER BY subject',[u.section])
 const marks=await q('SELECT subject,COUNT(*) n,SUM(present) attended FROM erp_marks WHERE roll=? AND day<=? GROUP BY subject',[u.roll,day])
 const scores=tables.has('ev_results')?await q("SELECT e.subject,AVG(100*r.points/NULLIF(e.maximum,0)) score FROM ev_results r JOIN ev_tests e ON e.id=r.test_id JOIN erp_teaching t ON t.subject=e.subject AND t.section=e.section AND t.faculty_id=e.teacher "+(tables.has('ev_exam_map')?'LEFT JOIN ev_exam_map m ON m.test_id=e.id ':'')+"WHERE r.roll=? AND e.section=? AND e.maximum>0 AND "+(tables.has('ev_exam_map')?'COALESCE(m.component,e.title)':'e.title')+" NOT REGEXP '^CE? *[-.]? *[56]( *·.*)?$' GROUP BY e.subject",[u.roll,u.section]):[]
 for(const row of subjects){
  const m=marks.find(x=>x.subject===row.subject),s=scores.find(x=>x.subject===row.subject)
  row.n=Number(m?.n||0)
  row.attended=Number(m?.attended||0)
  row.score=s?.score==null?null:Number(s.score)
 }
 const work=tables.has('erp_work')
 const tasks=tables.has('erp_assignments')?(await q("SELECT a.*,"+(work?'w.roll':'NULL')+" done FROM erp_assignments a JOIN erp_teaching t ON t.section=a.section AND t.subject=a.subject AND t.faculty_id=a.owner_id "+(work?'LEFT JOIN erp_work w ON w.assignment_id=a.id AND w.roll=? ':'')+"WHERE a.section=?",work?[u.roll,u.section]:[u.section])).filter(x=>x.due&&x.title).map(x=>({title:x.title,subject:x.subject,done:!!x.done,due:x.due instanceof Date?[x.due.getFullYear(),String(x.due.getMonth()+1).padStart(2,'0'),String(x.due.getDate()).padStart(2,'0')].join('-'):String(x.due).slice(0,10)})):[]
 const inbox=tables.has('ev_receipt')?await q('SELECT m.title,m.sender,m.stamp,r.seen FROM ev_receipt r JOIN ev_mail m ON m.id=r.mail WHERE r.recipient=? AND r.hidden=0 ORDER BY m.id DESC LIMIT 3',[u.roll]):[]
 const config=tables.has('ev_office_config')?(await q('SELECT settings FROM ev_office_config WHERE id=1'))[0]:null
 const threshold=Number(JSON.parse(config?.settings||'{}').attendance??75)
 return send({name:u.name,day,subjects,tasks,inbox,threshold})
}
