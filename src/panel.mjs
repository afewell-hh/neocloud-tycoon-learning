// Independent, fictional replays. Both reads use the same simulated store.
function task(target,port,window,brief){
 return {target,start:{device:'leaf-01',port,window},brief}
}
export const cases=[
 task('E1/5','E1/1','ticket','Kite’s image worker connects to E1/5. The shift lead opened a saved dashboard. Does it show the port in the ticket?'),
 task('E1/5','E1/5','earlier','It’s the next day. The same port has a new blank chart. Today’s monitoring started at 11:42 UTC. Check which minutes the chart covers.'),
 task('E1/12','E1/12','ticket','A second worker uses E1/12. The operator saw no graph here either. Did the request finish?'),
 task('E1/9','E1/9','ticket','You’re covering a teammate’s shift on E1/9 with a read-only account. The shift lead needs both a reading and a verified explanation of the blank panel. Who can finish the review?')
]
export function scopeFor(i){
 return {device:'leaf-01',port:cases[i].target,window:'ticket'}
}
export function lookup(i,scope,direct=false){
 if(!direct && i===3)return {status:'denied'}
 if(scope.device!=='leaf-01'||scope.window!=='ticket')return {status:'empty'}
 if(scope.port==='E1/7')return {status:'sample',value:42,time:'11:59:50'}
 if(scope.port!==cases[i].target)return {status:'empty'}
 if(i===2)return {status:'error'}
 if(i===1)return {status:'empty'}
 return {status:'sample',value:0,time:'11:59:35'}
}
export function mismatch(i,scope){
 const expected=scopeFor(i)
 if(scope.device!==expected.device)return 'The ticket names a different switch. Select '+expected.device+'.'
 if(scope.port!==expected.port)return 'The ticket names '+expected.port+'. Change the interface and inspect it again.'
 if(scope.window!==expected.window)return 'The ticket runs from 11:45 to noon UTC. Check the panel time range.'
 return ''
}
export function decide(i,scope,inspected,compared,choice){
 const retry=hint=>({ok:false,hint,note:''})
 if(!inspected)return retry('Open the panel inspector for the current selection first.')
 const warning=mismatch(i,scope)
 if(warning)return retry(warning)
 if(!compared)return retry('Run the separate check for the ticket before filing a report.')
 if(choice==='dispatch')return retry('Which reading establishes a physical fault? Check what actually came back from each request.')
 const result=lookup(i,scope)
 const direct=lookup(i,scopeFor(i),true)
 const [answer,hint,note]={
  denied:['access','Can you verify the panel request itself with these permissions?',
   'The separate check found '+direct.value+'% at '+direct.time+' UTC. The panel request is still unverified. Ask a dashboard owner to inspect it.'],
  error:['failure','Did the requests return successful results? Check the status before interpreting the graph.',
   'Both requests timed out. Retry the read and report persistent failures to monitoring support. Utilization is unknown.'],
  empty:['gap','Two successful queries returned no matching series. Is there a measured value?',
   'Neither successful read matched a series. Utilization is unknown. Check exported labels and collection coverage for this interface.'],
  sample:['sample','Check the last observed percentage and its own timestamp.',
   'The original panel selected '+cases[i].start.port+'. With the right port, both reads show '+direct.value+'% at '+direct.time+' UTC. Report that sample only.']
 }[result.status]
 if(choice!==answer)return retry(hint)
 return {ok:true,hint:'',note:'leaf-01 · '+scope.port+' · 11:45–12:00 UTC. '+note+' Kite’s service remains unverified.'}
}
