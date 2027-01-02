import {assess} from './service.mjs'

// One shift, UTC. All worker observations use enp2s1. Only the selected
// request changes when the crew returns. Both guest attempts time out.
function client(host,address,time){
  return {host,address,time,leaseHost:host,lease:address,sourceHost:host,source:address,reply:'Kite ready'}
}
function attempt(time,request,event=request){
  return {time,request,event,outside:'timeout',decision:'deny'}
}
export const before={worker:client('04','10.10.20.11','11:58'),guest:attempt('11:59','Q210')}
const spare=client('17','10.10.20.42','12:02')
const retained=attempt('12:03','Q218')
const copied={...spare,time:before.worker.time,sourceHost:before.worker.host,source:before.worker.address}
export const shifts=[
  [{worker:copied,guest:retained},{worker:{...spare,time:'12:06'},guest:retained}],
  [{worker:spare,guest:attempt('12:03','Q232','Q231')},{worker:spare,guest:attempt('12:06','Q235')}]
]

// Times are UTC on one day. A missing observation cannot prove freshness.
function afterMove(time){
  return typeof time==='string' && /^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/.test(time) && time>'12:00'
}

export function report({worker,guest}){
  const result=assess({...worker,...guest})
  if(result.guest==='exposed')throw Error('Guest access requires escalation outside this move exercise')
  if(worker.host!==spare.host||!afterMove(worker.time)||result.worker!=='verified')return 'worker'
  if(!afterMove(guest.time)||result.guest!=='blocked')return 'guest'
  return 'pass'
}
