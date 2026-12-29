import React,{useState,useEffect,useRef} from 'react'
import {Bell,Eye,Send,Trash2,AlertTriangle,MailOpen,X,Paperclip,Search} from 'lucide-react'
import {erp} from './erp'
import './central.css'
const portal=()=>location.pathname.split('/')[1]
const api=(op,params={})=>erp(portal()==='admin'?'/registry':'/notices',{...params,action:'notices',op})
const refresh=()=>window.dispatchEvent(new Event('evmail'))
function useFeed(op,f={}){
 const [d,D]=useState(null),[error,E]=useState('')
 useEffect(()=>{
 let alive=true,n=0;D(null)
 const load=async()=>{const i=++n;try{const r=await api(op,f);if(alive&&i===n){D(r);E('')}}catch(e){if(alive&&i===n)E(e.message)}}
 const first=setTimeout(load,150),t=setInterval(load,15000)
 window.addEventListener('evmail',load)
 return ()=>{alive=false;clearTimeout(first);clearInterval(t);window.removeEventListener('evmail',load)}
 },[JSON.stringify(f)])
 return [d,error]
}
export function NoticeBell(){
 const [d,error]=useFeed('bell'),[open,O]=useState(false),ref=useRef()
 useEffect(()=>{const close=e=>{if(!ref.current?.contains(e.target))O(false)};document.addEventListener('pointerdown',close);return ()=>document.removeEventListener('pointerdown',close)},[])
 const path='/'+portal()+'/notifications'
 return <div className="evn bellwrap" ref={ref} onKeyDown={e=>e.key==='Escape'&&O(false)}><button aria-label="Notifications" aria-expanded={open} onClick={()=>O(!open)}><Bell size={19}/>{d?.unread>0&&<sup>{d.unread}</sup>}</button>
 {open&&<div className="panel popup"><b>Recent notifications</b>{error||d?.rows.map(x=><a href={path+'?view='+x.id} key={x.id}>{!x.seen&&'🔵 '}{x.title}<small>{x.sender}</small></a>)}{d&&!d.rows.length&&<small>Inbox empty</small>}<a href={path}>View all notifications →</a></div>}</div>
}
function Modal({close,title,children}){
 const ref=useRef()
 useEffect(()=>{ref.current.showModal()},[])
 return <dialog ref={ref} onCancel={close}><div className="bar"><b>{title}</b><button aria-label="Close" onClick={close}><X size={19}/></button></div><section>{children}</section></dialog>
}
const date=t=>new Date(t).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})
const base={box:'All',page:0}
export default function Central(){
 const [f,F]=useState(base),[d,error]=useFeed('list',f),[msg,M]=useState(''),[view,V]=useState(),[form,S]=useState(),[busy,B]=useState(false),[fail,H]=useState('')
 const set=x=>F({...f,page:0,...x})
 async function act(op,id){
 try{H('');M('')
 if(op==='delete'&&!confirm('Remove this message from your inbox?'))return
 const r=await api(op,op==='targets'?{}:{id})
 if(op==='view'){V(r);if(location.search.includes('view='))history.replaceState(history.state,'',location.pathname)}
 if(op==='targets'){
 const reply=id&&r.list.find(x=>x.id==='user/'+id.author)
 if(id&&!reply){H('Sender is no longer available');V(null);return}
 V(null);S({...r,reply:reply?.id,title:id?('Re · '+id.title).slice(0,150):'',nonce:crypto.randomUUID()})
 }
 refresh()
 }catch(e){H(e.message)}
 }
 useEffect(()=>{const id=Number(new URLSearchParams(location.search).get('view'));if(id)act('view',id)},[])
 async function submit(e){
 e.preventDefault()
 const fields=Object.fromEntries(new FormData(e.currentTarget))
 if(!confirm('Send to '+form.list.find(x=>x.id===fields.target).name+'?'))return
 B(true);H('')
 try{await api('send',{...fields,nonce:form.nonce});S(null);M('Notification sent');F({...base,box:'Sent'});refresh()}catch(e){H(e.message)}finally{B(false)}
 }
 return <div className="evn center">
 <div className="line"><div><h1>Central Notifications</h1><small>{d?.receiver} · ERP inbox</small></div><button disabled={!d?.unread} onClick={()=>act('all')}>Mark all as read</button><button className="primary" onClick={()=>act('targets')}><Send size={16}/>{portal()==='student'?'Send query':'Compose'}</button></div>
 <div className="stats">{[['Total received','total',Bell],['Unread','unread',MailOpen],['High priority','highCount',AlertTriangle]].map(([label,k,I],i)=><button key={k} onClick={()=>F({...base,box:i===1?'Unread':'All',high:i===2})}><div>{label}<strong>{d?.[k]??'—'}</strong></div><I size={20}/></button>)}</div>
 <div className="panel"><div className="filters">
 <label>Search<input value={f.search||''} placeholder="Title, message or name" onChange={e=>set({search:e.target.value})}/></label>
 {['from','to'].map(k=><label key={k}>{k==='from'?'From':'To'} date · IST<input type="date" value={f[k]||''} onChange={e=>set({[k]:e.target.value})}/></label>)}
 <label>Category<select value={f.category||''} onChange={e=>set({category:e.target.value})}><option value="">All categories</option>{d?.cats.map(c=><option key={c}>{c}</option>)}</select></label>
 <button onClick={()=>F(base)}>Reset</button></div>
 <div className="tabs">{['All','Unread','Read','Sent'].map(k=><button className={f.box===k?'primary':''} key={k} onClick={()=>set({box:k})}>{k}</button>)}<button aria-pressed={!!f.high} onClick={()=>set({high:!f.high})}>{f.high?'✓ ':''}High priority</button></div></div>
 {f.from>f.to&&f.to&&<p>Choose an end date on or after the start date.</p>}
 <div role="status">{error||fail||msg||(d?d.n+' communications':'Loading…')}</div>
 {d?.rows.map(x=>{
 const sent=x.delivered!=null,unread=!sent&&!x.seen
 return <article key={x.id} className={'panel '+(unread?'fresh':'')}><div className="line"><h2>{unread&&<i/>}{x.title}</h2><span>{x.category}</span>{x.priority!=='Normal'&&<em>{x.priority}</em>}</div>
 <div className="details">{[['Communication from',x.sender],['Sent to',sent?x.audience:d.receiver],['Communication date',date(x.stamp)],['Medium','ERP Notification'],['Status',sent?'Sent · '+x.delivered:unread?'Unread':'Read']].map(([k,v])=><div key={k}><small>{k}</small>{v}</div>)}</div>
 <div className="tabs"><button className="primary" onClick={()=>act('view',x.id)}><Eye size={16}/>View</button>{!sent&&<><button onClick={()=>act(unread?'read':'unread',x.id)}>Mark as {unread?'read':'unread'}</button><button aria-label="Delete" onClick={()=>act('delete',x.id)}><Trash2 size={16}/></button></>}</div></article>})}
 {d&&!d.n&&<div className="panel">No notifications in this view.</div>}
 {d?.n>12&&<div className="tabs"><button disabled={!d.page} onClick={()=>set({page:d.page-1})}>Previous</button>Page {d.page+1} of {Math.ceil(d.n/12)}<button disabled={(d.page+1)*12>=d.n} onClick={()=>set({page:d.page+1})}>Next</button></div>}
 {view&&<Modal title={view.title} close={()=>V(null)}><small>{view.sender} → {view.receiver}<br/>{date(view.stamp)} IST</small><p>{view.message}</p>{view.url&&<a href={view.url} target="_blank" rel="noopener noreferrer"><Paperclip size={16}/> Attachment link · {new URL(view.url).hostname} ↗</a>}<div className="tabs">{view.route&&<a href={'/'+portal()+'/'+view.route}>Open {view.route} →</a>}{view.nonce&&view.author!=="@system"&&view.author!==view.me&&<button className="primary" onClick={()=>act('targets',view)}>Reply</button>}<button onClick={()=>V(null)}>Close</button></div></Modal>}
 {form&&<Modal title="New communication" close={()=>!busy&&S(null)}><form onSubmit={submit}>
 <label>Send to<select name="target" required defaultValue={form.reply||""}><option value="">Choose recipient</option>{form.list.map(o=><option value={o.id} key={o.id}>{o.name} · {o.count}</option>)}</select></label>
 <label>Category<select name="category">{form.categories.map(c=><option key={c}>{c}</option>)}</select></label>
 <label>Priority<select name="priority"><option>Normal</option><option>High</option><option>Urgent</option></select></label>
 <label>Communication title<input name="title" defaultValue={form.title} required maxLength={150}/></label><label>Message<textarea name="message" required maxLength={4000} rows={5}/></label>
 <label>Attachment link (optional)<input name="url" type="url" placeholder="https://" maxLength={1000}/></label>
 {fail&&<div role="alert">{fail}</div>}<button disabled={busy} className="primary">{busy?'Sending…':'Send notification'}</button></form></Modal>}
 </div>
}
