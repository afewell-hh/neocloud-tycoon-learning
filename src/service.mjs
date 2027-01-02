// Independent, supervised snapshots on the same two subnets.
// Guest identity, service and UTC start time are fixed within each pair.
function pair(host,last,minute,id,changes={}){
  const address='10.10.20.'+last
  return {
    host, leaf:Number(host)>=17?'leaf-03':'leaf-02', address, leaseHost:host, lease:address, sourceHost:host, source:address, reply:'Kite ready',
    time:'10:'+minute+':03', request:'Q'+id, outside:'timeout', event:'Q'+id, decision:'deny',
    ...changes
  }
}
export const example=pair('04',11,14,28)
export const sets=[
  [
    pair('09',16,15,34,{sourceHost:'19',source:'10.10.20.61'}),
    pair('12',18,17,42),
    pair('10',24,20,53,{event:'Q52'}),
    pair('14',31,21,60,{outside:'Kite ready',decision:'allow'}),
    pair('11',27,24,78,{lease:'10.10.20.72'})
  ],[
    pair('15',35,25,81,{event:'Q82'}),
    pair('13',38,27,95,{leaseHost:'12'}),
    pair('16',26,29,107,{outside:'Kite ready',decision:'allow'}),
    pair('17',42,31,118),
    pair('18',45,34,124,{sourceHost:'08'})
  ]
]
export function assess(t){
  const worker=!t.host || !t.address || t.host!==t.leaseHost || t.lease!==t.address ? 'lease'
    : t.sourceHost!==t.host || t.source!==t.address || t.reply!=='Kite ready' ? 'source' : 'verified'
  const guest=t.outside==='Kite ready' ? 'exposed'
    : t.outside==='timeout' && t.request && t.request===t.event && t.decision==='deny' ? 'blocked' : 'unknown'
  const action=guest==='exposed' ? 'escalate'
    : worker==='verified' && guest==='blocked' ? 'pass' : 'hold'
  return {worker,guest,action}
}
