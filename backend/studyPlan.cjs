const db=require('./db.js')
module.exports=async function(u,post,b,send){
 if(u.role!=='Student')return send('Student access required',403)
 await db.query('CREATE TABLE IF NOT EXISTS ev_study_steps(roll VARCHAR(15),study_day DATE,step VARCHAR(255),PRIMARY KEY(roll,study_day,step)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4')
 const day=new Date(Date.now()+19800000).toISOString().slice(0,10)
 if(post){
  if(b?.day!==day||typeof b.step!=='string'||!b.step||b.step.length>255||typeof b.done!=='boolean')return send('Refresh your daily plan.',400)
  await db.query(b.done?'INSERT IGNORE INTO ev_study_steps(roll,study_day,step) VALUES(?,?,?)':'DELETE FROM ev_study_steps WHERE roll=? AND study_day=? AND step=?',[u.roll,day,b.step])
 }
 const [rows]=await db.query('SELECT step FROM ev_study_steps WHERE roll=? AND study_day=?',[u.roll,day])
 const done=rows.map(x=>x.step)
 if(post)return send({done})
 return require('./studentHome.cjs')(u,data=>send({...data,done}))
}
