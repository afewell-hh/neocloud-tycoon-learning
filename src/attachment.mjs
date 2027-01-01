import {current} from './trace.mjs'

function ticket(worker,leaf,port){
  return {worker,leaf,port,connection:worker+'--unbundled--'+leaf}
}

export const tickets=[
  ticket('server-12','leaf-01','E1/9'),
  ticket('server-26','leaf-04','E1/8'),
  ticket('server-17','leaf-03','E1/12'),
  ticket('server-08','leaf-02','E1/6')
]

// Independent synthetic snapshots per ticket. Shorten the objects but retain every list entry.
const subnet='kite-practice/workers'
const attachments=[
  {name:'kite-worker',connection:tickets[2].connection,subnet},
  {name:'kite-worker-26',connection:tickets[1].connection,subnet}
]
const heartbeats={
  'leaf-01':'2026-12-30T12:09:30Z',
  'leaf-04':'2026-12-30T12:06:59Z',
  'leaf-03':'2026-12-30T12:07:00Z',
  'leaf-02':'2026-12-30T12:09:45Z'
}
const timeout='Error from server (Timeout) while listing VPCAttachments'
// Two independent rehearsals at the same time. The only changed record field
// is the subnet of the attachment for server-17. Never combine their records.
const staging='kite-practice/staging'
const scope={context:'hall-01',namespace:'default',complete:true}
export const moves=[staging,subnet].map(assigned=>({
  ...tickets[2],source:{...scope},
  entries:[
    {name:'kite-slot-41',connection:tickets[1].connection,subnet},
    {name:'kite-slot-57',connection:tickets[2].connection,subnet:assigned}
  ]
}))
const listFor=ticket=>ticket.worker==='server-08'?null:('entries' in ticket?ticket.entries:attachments)

export function inspectMove(connection,entries,source){
  if(source?.context!==scope.context || source.namespace!==scope.namespace ||
     source.complete!==true || !Array.isArray(entries))return {state:'unknown'}
  const own=entries.filter(row=>row.connection===connection)
  const old=own.find(row=>row.subnet===staging)
  if(old)return {state:'conflict',row:old}
  const match=own.find(row=>row.subnet===subnet)
  return match?{state:'match',row:match}:{state:'absent'}
}

function record(id,label,resource,yaml,compact){
  return {id,label,command:'kubectl get '+resource+' -o yaml',yaml:'# Simulated excerpt\n'+yaml,compact}
}

export function reads(ticket){
  const {worker,leaf,port,connection}=ticket
  const list=listFor(ticket)
  const heartbeat=heartbeats[leaf]
  const extra=ticket.entries?'\n    staging:\n      subnet: 10.10.30.0/24':''
  const server=worker+'/enp2s1'
  const endpoint=leaf+'/'+port
  return [
    {id:'context',label:'Context',command:'kubectl config current-context',yaml:'hall-01',compact:'hall-01'},
    record('vpc','VPC','vpc kite-practice',`kind: VPC
metadata:
  name: kite-practice
  namespace: default
spec:
  subnets:
    workers:
      subnet: 10.10.20.0/24${extra}`,'default · '+subnet+' · 10.10.20.0/24'+(extra?'\n'+staging+' · 10.10.30.0/24':'')),
    list?record('attachments','Attachments','vpcattachment',`# Complete list in default
kind: List
items:
${list.map(item=>`  - kind: VPCAttachment
    metadata:
      name: ${item.name}
      namespace: default
    spec:
      connection: ${item.connection}
      subnet: ${item.subnet}`).join('\n')}`,
      'Complete list in default\n'+list.map(item=>item.name+' · '+item.connection+' · '+item.subnet).join(ticket.entries?'\n\n':'\n')):
      {id:'attachments',label:'Attachments',command:'kubectl get vpcattachment -o yaml',yaml:timeout,compact:timeout},
    record('connection','Connection','connection '+connection,`kind: Connection
metadata:
  name: ${connection}
  namespace: default
spec:
  unbundled:
    link:
      server:
        port: ${server}
      switch:
        port: ${endpoint}`,connection+'\n'+server+' → '+endpoint),
    record('agent','Agent','agent '+leaf,`kind: Agent
metadata:
  name: ${leaf}
  namespace: default
  generation: 42
status:
  lastAppliedGen: 42
  lastHeartbeat: "${heartbeat}"
  state:
    interfaces:
      ${port}:
        admin: up
        oper: up`,leaf+' · requested 42 · applied 42\nHeartbeat '+heartbeat+'\n'+port+' · admin up · oper up')
  ]
}

// Only surface evidence after its simulated lookup. A timeout must never
// fall back to the previous ticket's list, even in compact mode.
export function notes(ticket,seen){
  const entries=seen.has('attachments')?listFor(ticket):undefined
  const sample=seen.has('agent')?reads(ticket).find(r=>r.id==='agent').compact:''
  return {entries,sample}
}

function retry(hint,field='action'){
  return {ok:false,hint,field,report:''}
}

export function assess(ticket,seen,decision,citation){
  if(!moves.includes(ticket) && (!ticket || typeof ticket!=='object' || 'entries' in ticket || !tickets.some(t=>t.worker===ticket?.worker && t.connection===ticket.connection && t.leaf===ticket.leaf && t.port===ticket.port)))
    return retry('Choose a worker ticket.')
  const {worker,connection,leaf,port}=ticket
  const list=listFor(ticket)
  const heartbeat=heartbeats[leaf]
  const endpoint=leaf+'/'+port
  function accept(note){
    return {ok:true,hint:'',report:`Kite · ${worker} · hall-01/default · 30 Dec 2026, 12:10 UTC. ${note} Tenant traffic and isolation remain unverified.`}
  }

  if(moves.includes(ticket)){
    const pending=['Context','VPC','Connection','Attachments'].filter(label=>!seen.has(label.toLowerCase()))
    if(pending.length)return retry('Read the remaining records before you decide. '+pending.join(' · '))
  }
  if(!seen.has('context'))return retry('Check which cluster will answer your reads.')
  if(!seen.has('attachments'))return retry('Read the attachment list. Check whether the request succeeded before comparing entries.')
  if(!citation)return retry('Choose the attachment evidence to include in the ticket.','citation')
  if(!list){
    if(citation!=='unknown')return retry('The lookup timed out. Did you actually receive a complete list?')
    if(decision!=='retry')return retry('A timeout returned no list. Which action would give you evidence about the assignment?')
    return accept('The attachment list timed out. Assignment is unknown. The shift operator should repeat the read before deciding.')
  }
  if(!seen.has('vpc'))return retry('Read the VPC to confirm the target subnet.')
  if(!seen.has('connection'))return retry('Read the Connection to check which cable belongs to this worker.')
  const move=ticket.entries?inspectMove(connection,list,ticket.source):null
  if(move?.state==='unknown')return retry('Read a complete list for hall-01 in the default namespace.')
  if(move?.state==='conflict'){
    if(citation!==move.row.name)
      return retry('Find the row for the requested Connection. Cite it even if the subnet differs.','citation')
    if(decision!=='conflict')
      return retry('Kite asked to replace staging. Check the subnet on this Connection before sending the worker for tests.')
    return accept('Hold testing. Attachment '+move.row.name+' specifies '+staging+' for '+connection+
      '. Kite requested '+subnet+' in its place. Ask the configuration team to review that assignment. This review made no changes.')
  }
  const match=move?move.row:list.find(item=>item.connection===connection && item.subnet===subnet)
  if(move && match && citation!==match.name)return retry('Cite the entry for this Connection. A different worker can share the same subnet.','citation')
  if(citation!==(match?.name??'absent'))
    return retry('Check the Connection and subnet together in the same row. Only a complete list can establish a missing assignment.')
  if(!match){
    if(decision!=='missing')return retry('Compare the full Connection name with every entry for '+subnet+'. A shared subnet alone cannot identify this worker.')
    return accept('The complete list has no attachment for '+connection+' on '+subnet+'. Hold for the configuration team to review the assignment.')
  }
  if(!seen.has('agent'))return retry('Read the Agent for the switch named in the Connection. Check the heartbeat and that port’s state.')
  const evidence='Attachment '+match.name+' specifies '+subnet+' for '+connection+'. '+
    (move?'The complete list shows no staging assignment for this Connection. ':'')+endpoint+' reported admin up and oper up at '+heartbeat.slice(11,19)+' UTC with generation 42 applied.'
  if(!current(heartbeat)){
    if(decision!=='stale')return retry('Compare the heartbeat with 12:07:00 UTC. Even an up link needs a recent observation.')
    return accept(evidence+' At 181 seconds old, the report missed the cutoff by one second. Hold and ask switch operations for a fresh report.')
  }
  if(decision!=='test')return retry('The window includes 12:07:00 UTC. Compare the generations and both port states. Which check is still ahead?')
  return accept(evidence+' The report is exactly 180 seconds old, within the limit. The tenant test team can check Kite access and isolation.')
}
