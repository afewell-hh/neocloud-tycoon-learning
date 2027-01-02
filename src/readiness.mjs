// Independent fictional snapshots. Each interface sample shares its Agent heartbeat.
function snapshot(host,leaf,port,heartbeat,requested,applied,oper='up'){
  return {host,leaf:'leaf-'+leaf,port:'E1/'+port,heartbeat,requested,applied,admin:'up',oper}
}
const example=snapshot('03','01',7,'10:08:25',41,41)
export const cases=[
  [example,
   snapshot('12','02',8,'10:04:42',42,42),
   snapshot('18','03',8,'10:07:36',19,19),
   snapshot('26','04',6,'10:08:57',32,31),
   snapshot('07','01',11,'10:08:25',41,41,'down')],
  [example,
   snapshot('28','04',9,'10:07:56',35,34),
   snapshot('14','02',9,'10:05:59',44,44),
   snapshot('05','01',4,'10:08:48',43,43,'down'),
   snapshot('19','03',4,'10:06:00',21,21)]
]
export function assess(ticket){
  const seconds=time=>Date.parse('2026-12-30T'+time+'Z')/1000
  const age=seconds('10:09:00')-seconds(ticket.heartbeat)
  const fresh=age>=0 && age<=180
  const matched=ticket.requested===ticket.applied
  const up=ticket.admin==='up' && ticket.oper==='up'
  const action=fresh && matched && up?'test':'hold'
  const endpoint=ticket.leaf+'/'+ticket.port
  return {age,endpoint,fresh,matched,up,action}
}
