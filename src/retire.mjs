// Fictional extracts scoped to the training cluster's default namespace.
export const inventory=[
 {name:'server-01-web-servers',subnet:'vision-lab/web-servers',connection:'server-01--mclag--leaf-01--leaf-02'},
 {name:'server-03-vision-lab',subnet:'test-vpc/review',connection:'server-03--unbundled--leaf-01'},
 {name:'server-05-worker-nodes',subnet:'vision-lab/worker-nodes',connection:'server-05--eslag--leaf-03--leaf-04'}
]
const approved=[inventory[0],inventory[2]]
export function plan({targets,backup,records,context,namespace}){
 if(context!=='vlab'||namespace!=='default'||!Array.isArray(records)||records.some(r=>!r?.name||!r?.subnet||!r?.connection))return 'stop'
 const refs=records.filter(r=>r.subnet.startsWith('vision-lab/'))
 if(refs.length!==2||new Set(records.map(r=>r.name)).size!==records.length||
   !approved.every(a=>refs.some(r=>a.name===r.name&&a.subnet===r.subnet&&a.connection===r.connection)))return 'stop'
 if(!Array.isArray(targets)||targets.length!==2||!approved.every(a=>targets.includes(a.name)))return 'scope'
 return backup===true?'ready':'backup'
}
const leaves=['leaf-01','leaf-02','leaf-03','leaf-04']
function snapshot(phase,time,elapsed){
 const present=phase==='attachments'
 const rows=leaves.map((name,i)=>{
  const desired=(present?21:22)+3*i
  return {name,desired,applied:desired,attached:false,vpc:present}
 })
 return {phase,time,elapsed,present,readOK:true,refs:0,absent:approved.map(a=>a.name),rows}
}
const lag=snapshot('attachments','14:01',60)
lag.rows[3].applied--
const report=snapshot('vpc','14:05',60)
// A copied handoff can repeat an observation. A live API list would not.
report.rows[3]={...report.rows[2]}
export const checks=[lag,snapshot('attachments','14:04',240),report,snapshot('vpc','14:06',120)]
export function judge(t){
 if(!['attachments','vpc'].includes(t.phase)||t.readOK!==true||t.refs!==0||t.present!==(t.phase==='attachments'))return 'stop'
 if(!Array.isArray(t.absent)||t.absent.length!==2||!approved.every(a=>t.absent.includes(a.name)))return 'stop'
 const rows=t.rows
 if(!Array.isArray(rows)||rows.length!==4||!leaves.every(name=>rows.some(r=>r?.name===name)))return 'stop'
 if(rows.some(r=>![r.desired,r.applied].every(n=>Number.isSafeInteger(n)&&n>0)||typeof r.vpc!=='boolean'||typeof r.attached!=='boolean'))return 'stop'
 if(rows.some(r=>r.desired!==r.applied||r.attached||(!t.present&&r.vpc)))return t.elapsed<600?'wait':'stop'
 return t.present?'retire':'close'
}
