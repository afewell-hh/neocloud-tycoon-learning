// Fictional inbound utilization on leaf-01. All times are on the same UTC day.
export const ports=Object.freeze(['E1/5','E1/1','E1/8','E1/12','E1/3','E1/7'])
const noon=12*60*60

function observedAt(age){
  return new Date((noon-age)*1000).toISOString().slice(11,19)
}

export function query(port){
  const reading=fixture(port)
  return reading && {switch:'leaf-01',interface:port,evaluationUTC:'12:00:00',...reading}
}

function fixture(port){
  const sample=(value,age,collector='collector-a')=>({port,collector,value,age,time:observedAt(age)})
  switch(port){
    case 'E1/5': return {status:'success',samples:[sample(0,25)]}
    case 'E1/1': return {status:'success',samples:[]}
    case 'E1/8': return {status:'success',samples:[sample(0,180)]}
    case 'E1/12': return {status:'error',samples:[],error:'Query timeout'}
    case 'E1/3': return {status:'success',samples:[sample(0,25),sample(42,25,'collector-b')]}
    case 'E1/7': return {status:'success',samples:[sample(42,90)]}
    default: return null
  }
}

const label=value=>typeof value==='string' && value.trim()!==''

export function classify(result){
  if(!Array.isArray(result?.samples))return 'unknown'
  const {status,samples,error}=result
  if(status==='error')return label(error) && !samples.length?'error':'unknown'
  if(status!=='success' || error!==undefined)return 'unknown'
  if(!samples.length)return 'empty'
  const collectors=new Set()
  for(const sample of samples){
    if(!label(sample?.port) || sample.port!==samples[0].port ||
       !label(sample.collector) || collectors.has(sample.collector) ||
       !Number.isFinite(sample.value) || sample.value<0 || sample.value>100 ||
       !Number.isInteger(sample.age) || sample.age<0 || sample.age>noon ||
       sample.time!==observedAt(sample.age))return 'unknown'
    collectors.add(sample.collector)
  }
  if(samples.length>1)return 'multiple'
  if(samples[0].age>90)return 'stale'
  return samples[0].value===0?'zero':'traffic'
}

// Collector order can change without changing what was observed.
function matchesRead(port,result){
  const expected=query(port)
  if(result.switch!==expected.switch || result.interface!==expected.interface ||
     result.evaluationUTC!==expected.evaluationUTC)return false
  if(result.status!==expected.status || result.error!==expected.error ||
     result.samples.length!==expected.samples.length)return false
  return expected.samples.every(sample=>result.samples.some(row=>
    row.port===sample.port && row.collector===sample.collector &&
    row.value===sample.value && row.age===sample.age && row.time===sample.time))
}

function retry(hint){
  return {ok:false,hint,report:''}
}

export function assess(target,selected,result,choice){
  if(!ports.includes(target))return retry('Choose a port to investigate.')
  if(target!==selected)return retry(`Select ${target} on leaf-01 and run the query again.`)
  if(!result)return retry(`Run the query for ${target} before making a call.`)
  const outcome=classify(result)
  if(outcome==='unknown' || !matchesRead(target,result))
    return retry(`The evidence does not match this read. Run the query again for ${target}.`)

  const [sample,other]=result.samples
  function handoff(hint,note){
    if(choice!==outcome)return retry(hint)
    return {ok:true,hint:'',report:`leaf-01 ${target} · inbound utilization · 12:00 UTC. ${note} Service health remains unknown.`}
  }
  switch(outcome){
    case 'empty':
      return handoff('The query succeeded. Count the samples. Is there a numeric value to report?',
        'No series matched. Verify the port labels and collection coverage before retrying.')
    case 'error':
      return handoff('Check the query status before counting samples. Did the request complete?',
        'The query timed out. Retry the read and escalate repeated timeouts to the monitoring team.')
    case 'multiple':
      return handoff('Compare the collector labels. Which single source can you justify using?',
        `At ${sample.time} UTC, ${sample.collector} reported ${sample.value}% and ${other.collector} reported ${other.value}%. Confirm the intended collector and query it directly.`)
    case 'stale':
      return handoff('Compare the sample age with the 90-second limit before using its value.',
        `The ${sample.value}% reading at ${sample.time} UTC is ${sample.age} seconds old. Check collection and obtain a fresh sample.`)
    case 'zero':
    case 'traffic':
      return handoff('One sample qualifies at 90 seconds or less. Read the percentage in that sample.',
        `One fresh sample measured ${sample.value}% at ${sample.time} UTC (${sample.age} seconds old). Check the service directly before judging its health.`)
  }
}
