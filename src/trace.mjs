export const connection='server-17--unbundled--leaf-03'
const switchName='leaf-03'
const socket='E1/12'
export const endpoint=switchName+'/'+socket
export const samples=[
  {name:switchName,time:'2026-12-30T12:09:30Z',interfaces:{'E1/11':'down','E1/12':'up'}},
  {name:switchName,time:'2026-12-30T12:06:30Z',interfaces:{'E1/11':'down','E1/12':'up'}},
  {name:switchName,time:'2026-12-30T12:09:30Z',interfaces:{'E1/11':'up','E1/12':'down'}}
]

function ageSeconds(time){
  if(typeof time!=='string'||!/^2026-12-30T12:[0-5]\d:[0-5]\dZ$/.test(time))return NaN
  return (Date.parse('2026-12-30T12:10:00Z')-Date.parse(time))/1000
}

export function current(time){
  const age=ageSeconds(time)
  return age>=0 && age<=180
}

const worker={host:'server-17',iface:'enp2s1'}
export const workerPort=worker.host+'/'+worker.iface
const reading={...worker,time:'2026-12-30T12:09:45Z',carrier:0}
export const workerReplies=[
  {...reading,carrier:1},
  {...reading,iface:'enp2s2',carrier:1},
  reading,
  {...reading,time:'2026-12-30T12:06:59Z'}
]

// Compare a supplied Linux reading only after a recent switch-down report.
export function compareWorker(reply){
  const request='Please supply a fresh carrier reading for '+workerPort+' with its time.'
  if(reply?.host!==worker.host || reply?.iface!==worker.iface)return {
    call:'port',
    hint:'Compare '+reply?.host+'/'+reply?.iface+' with '+workerPort+'. A different interface can have its own link.',
    note:'The reply covers '+reply?.host+'/'+reply?.iface+'. '+request
  }
  if(!current(reply.time))return {
    call:'time',
    hint:'Check the time against 12:07:00 through 12:10:00 UTC before using the digit.',
    note:(ageSeconds(reply.time)>180?'The reading at '+reply.time.slice(11,19)+' UTC is too old. ':'No usable timestamp. ')+request
  }
  if(![0,1].includes(reply.carrier))return {call:'unknown',note:'No usable carrier value. '+request}
  const call=reply.carrier?'up':'down'
  return {
    call,
    hint:'The worker port and time match the request. Read the digit under the command. A carrier of 1 means up and 0 means down.',
    note:workerPort+' reported '+call+' at '+reply.time.slice(11,19)+' UTC (carrier '+reply.carrier+').'
  }
}

function duration(age){
  const m=Math.floor(age/60),s=age%60
  return [m && m+' minute'+(m===1?'':'s'),(!m||s) && s+' second'+(s===1?'':'s')].filter(Boolean).join(' ')
}

const actions={
  new:'Please get a fresh port observation for '+endpoint+' with its timestamp.',
  up:'Record this link observation in the maintenance ticket. No repeat reading needed.',
  down:'Please check the read-only link status of '+workerPort+' and share its timestamp so we can compare both ends.'
}

export function assess(sample){
  const age=ageSeconds(sample?.time)
  const oper=sample?.interfaces?.[socket]
  if(sample?.name!==switchName || !['up','down'].includes(oper) || !(age>=0))
    return {call:'new',report:'No usable dated observation for '+endpoint+'.',action:actions.new}
  const call=current(sample.time)?oper:'new'
  const report='The Agent reported the link '+oper+' at '+sample.time.slice(11,19)+' UTC. That was '+duration(age)+' ago, '+(call==='new'?'outside':'within')+' the requested window.'
  return {call,report,action:actions[call]}
}

export function agentYaml(sample){
  return `kind: Agent
metadata:
  name: ${sample.name}
status:
  lastHeartbeat: "${sample.time}"
  state:
    interfaces:
${Object.entries(sample.interfaces).map(([port,oper])=>`      ${port}:
        admin: up
        oper: ${oper}`).join('\n')}`
}

function normalize(input){
  return input.trim().replace(/[ \t]+/g,' ')
}

export function accepts(input,command){
  return normalize(input)===command
}

export function correction(input,command){
  const [tool,verb,type,name,...tail]=normalize(input).split(' ')
  const [,,kind,id]=command.split(' ')
  if(tool!=='kubectl'||verb!=='get')return 'Start with kubectl get to read one record.'
  if(type!==kind)return 'Use the type '+kind+' immediately after get.'
  if(name!==id){
    if(kind==='connection')return 'Copy the full connection name from the attachment. Keep the double hyphens on both sides of unbundled.'
    if(kind==='agent')return 'Use only the switch name before the first slash in the switch port.'
    return 'Use kite-worker as the attachment name, including the hyphen.'
  }
  if(tail.join(' ')!=='-o yaml')return 'Finish with exactly -o yaml (lowercase letter o). Remove any extra text.'
  return ''
}

export const records=[
  {
    title:'Find the worker assignment',
    command:'kubectl get vpcattachment kite-worker -o yaml',
    task:'The work order names the attachment kite-worker. Use vpcattachment as the type and kite-worker as the name.',
    yaml:`kind: VPCAttachment
metadata:
  name: kite-worker
spec:
  connection: ${connection}
  subnet: kite-practice/workers`,
    read:'Under spec, subnet names the network segment for Kite’s workers. The highlighted value is one connection name. Keep both pairs of hyphens when you copy it.'
  },
  {
    title:'Follow the planned cable',
    command:`kubectl get connection ${connection} -o yaml`,
    task:'Use connection as the type. For the name, copy the full value after connection above.',
    yaml:`kind: Connection
metadata:
  name: ${connection}
spec:
  unbundled:
    link:
      server:
        port: ${workerPort}
      switch:
        port: ${endpoint}`,
    read:'Unbundled means one link here. Follow the indentation. The port under server belongs to the worker. The port under switch gives the switch name before the first slash and its socket after it. For example, leaf-02/E1/5 means socket E1/5 on leaf-02.'
  },
  {
    title:'Read the switch report',
    command:'kubectl get agent leaf-03 -o yaml',
    task:'The Agent reports what the switch saw. Use agent as the type and just the switch name from the planned cable above.',
    yaml:agentYaml(samples[0]),
    read:'Match the socket under interfaces to the plan. Read its own pair of lines. The neighboring socket can have a different link state.'
  }
]
