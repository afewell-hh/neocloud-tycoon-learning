// Shared by the engineering shift and Hall 01. Times are milliseconds, money is cents.
// Reading a save never advances it, awards practice or touches the CEO account.
;(()=>{
 const key='nct.engineering.shift.v1',hour=3600000,period=730*hour,unit=5780,full=32*unit
 const fields=new Set(['step','view','tourPlan','started','jump','down','fix','last','day','extra','history','lastDrill','draft'])
 const integer=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0&&n<=max
 const drill=n=>integer(n,3)

 function compatible(s){
  if(!s||typeof s!=='object'||Array.isArray(s)||Object.keys(s).some(k=>!fields.has(k)))return false
  // Saves before the second cable plan omitted tourPlan.
  if(!integer(s.step,10)||!integer(s.view,4)||![undefined,1,2].includes(s.tourPlan))return false
  if(!integer(s.jump)||!integer(s.last,period)||!integer(s.day))return false
  if(!Array.isArray(s.history)||!s.history.every(drill)||
    !(s.lastDrill===-1||drill(s.lastDrill))||!(s.extra===null||drill(s.extra)))return false
  if(s.draft!==undefined&&(s.step!==3||!s.draft||typeof s.draft.connection!=='string'||typeof s.draft.subnet!=='string'))return false
  if(s.step<6)return s.started===null&&s.last===0&&s.jump===0&&s.down===null&&s.fix===null
  if(!integer(s.started))return false
  if(s.down===null)return (s.step===6||s.step===10)&&s.fix===null
  if(s.step<7||!integer(s.down,period))return false
  if(s.fix===null)return s.step!==9
  return s.step>=9&&integer(s.fix,period)&&s.fix>=s.down&&s.fix-s.down<=hour
 }

 function project(s,now){
  if(!integer(now)||!compatible(s))return null
  const t=s.started===null?0:Math.min(period,Math.max(s.last,now-s.started+s.jump))
  if((s.down!==null&&s.down>t)||(s.fix!==null&&s.fix>t)||(s.step===10&&t<period))return null
  const lost=s.down===null?0:Math.min(hour,Math.max(0,(s.fix??t)-s.down))
  const end=t===period,earning=s.started!==null&&!end
  const short=s.down!==null&&s.fix===null&&lost<hour&&!end
  const rate=earning?full-(short?unit:0):0
  const total=Math.round((t*full-lost*unit)/hour)
  return {step:s.step,t,lost,short,earning,rate,total,end,collected:end?total:0,
    covered:s.down!==null&&s.fix===null&&!short}
 }

 window.NorthstarShiftV1=Object.freeze({key,hour,period,unit,full,project})
})()
