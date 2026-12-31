// The team confirms both endpoints. Each network entry is from the same
// minute and host as the attempt, which does not guarantee the same ID.
function timeout(request,event=request){
  return {time:'12:07',request,reply:'timeout',event,decision:'deny'}
}
function answered(request,time='12:07'){
  return {time,request,reply:'Kite ready',event:request,decision:'allow'}
}
export const example=timeout('A2','A1')
export const sets=[
  [answered('R53'),timeout('R67'),timeout('R42','R41')],
  [timeout('T85'),answered('T12','11:58'),answered('T74')]
]

export function decision(row){
  if(typeof row.time!=='string'||!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(row.time)||row.time<='12:00'||row.time>'12:10')return 'recheck'
  if(row.reply==='Kite ready')return 'escalate'
  return row.reply==='timeout' && typeof row.request==='string' && row.request.trim() && row.request===row.event && row.decision==='deny' ? 'pass' : 'recheck'
}
