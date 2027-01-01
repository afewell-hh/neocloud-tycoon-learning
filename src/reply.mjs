import {shifts} from './move.mjs'
import {workerPort} from './trace.mjs'

// Same fictional shift and UTC date. Each report describes one attempt.
// The lease and actual interface address are observed at request time.
export const earlier=shifts[0][1].worker
const iface=workerPort.split('/')[1]
export const destination='https://10.10.10.20:8443/ready'
const attempt={...earlier,iface,leaseIface:iface,sourceIface:iface,destination,time:'12:10:10'}
export const checks=[
  attempt,
  {...attempt,reply:'timeout'},
  {...attempt,time:earlier.time+':00'},
  {...attempt,lease:'10.10.20.11'},
  {...attempt,destination:'https://10.10.10.21:8443/ready'},
  {...attempt,time:'12:10:31'},
  {...attempt,sourceHost:'04',source:'10.10.20.11'}
]

function repeat(reason){
  return {call:'repeat',reason}
}

export function review(check){
  const time=check?.time
  if(typeof time!=='string'||!/^\d\d:\d\d:\d\d$/.test(time))
    return repeat('We need the attempt time in UTC.')
  if(time<'12:10:00')return repeat('The attempt at '+time+' predates the request at 12:10:00.')
  if(time>'12:10:30')return repeat('The attempt at '+time+' is later than our review at 12:10:30. Verify the clock.')
  if(check.host!==earlier.host||check.iface!==iface||check.address!==earlier.address)
    return repeat('The worker and address must match the assignment.')
  if(check.leaseHost!==check.host||check.leaseIface!==iface||check.lease!==check.address)
    return repeat('The lease must confirm that '+workerPort+' holds '+earlier.address+'. Verify the lease first.')
  if(check.sourceHost!==check.host||check.sourceIface!==iface||check.source!==check.address)
    return repeat('The request source differs from the assigned worker. A reply to another machine only tells us about that machine.')
  if(check.destination!==destination)
    return repeat('The destination differs from the readiness address on server-03. Another service could give the same reply.')
  if(check.reply==='Kite ready')
    return {call:'ready',reason:'The time, worker, lease and destination match. “Kite ready” confirms a reply on this attempt only.'}
  if(check.reply==='timeout')
    return {call:'timeout',reason:'The time, worker, lease and destination match. The worker waited until the deadline without a reply. We don’t know why.'}
  return repeat('The report lacks a clear result.')
}
