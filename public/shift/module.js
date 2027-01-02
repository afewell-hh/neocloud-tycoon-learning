const $=id=>document.getElementById(id),key='nct.engineering.shift.v1',hour=3600000,period=730*hour,unit=5780,full=32*unit
const fresh=()=>({step:0,view:0,tourPlan:2,started:null,jump:0,down:null,fix:null,last:0,day:0,extra:null,history:[],lastDrill:-1})
let s=fresh(),local=true,visibleDrill=-1
try{const stored=localStorage.getItem(key);if(stored)s=JSON.parse(stored)}catch{local=false}
const usd=c=>(Math.round(c)/100).toLocaleString('en-US',{style:'currency',currency:'USD'})
function save(){if(local)try{localStorage.setItem(key,JSON.stringify(s))}catch{local=false}
$('save').textContent=local?'Practice save · This browser only · Use one tab.':'Storage unavailable · Keep this tab open. Closing it clears this preview.'}
function account(){
 const t=s.started===null?0:Math.min(period,Math.max(s.last,Date.now()-s.started+s.jump))
 const lost=s.down===null?0:Math.min(hour,Math.max(0,(s.fix??t)-s.down))
 const short=s.down!==null&&s.fix===null&&lost<hour&&t<period
 const earning=s.started!==null&&t<period
 const rate=earning?full-(short?unit:0):0
 const total=Math.round((t*full-lost*unit)/hour)
 return {t,lost,short,earning,rate,total,end:t===period,covered:s.down!==null&&s.fix===null&&!short}
}
function time(ms){return Math.floor(ms/hour)+'h '+String(Math.floor(ms/60000)%60).padStart(2,'0')+'m '+String(Math.floor(ms/1000)%60).padStart(2,'0')+'s'}
function checkpoint(){s.last=account().t;save()}
function btn(label,fn,cls='go'){return '<button class="'+cls+'" onclick="'+fn+'">'+label+'</button>'}
function next(label){return btn(label,'advance('+s.step+')')}
const row=(label,value)=>'<div class="row"><span>'+label+'</span><b>'+value+'</b></div>'
const box=x=>'<div class="sheet">'+x+'</div>'
const explain=text=>'<p>'+text+'</p>'
function show(title,html){$('modal').innerHTML='<div class="row"><span class="eyebrow">Northstar &nbsp; / &nbsp; Operations</span>'+btn('Close','closeModal()','compact')+'</div><h2 id="dialogTitle">'+title+'</h2>'+html;if(!$('modal').open)$('modal').showModal();$('modal').scrollTop=0}
function closeModal(){$('modal').close()}
function math(){const a=account()
show('Where the money goes',explain('Kite reserves all 256 GPUs. The offer assumes 85% billable hours at $8.50 net per GPU-hour. That is a pricing assumption, independent of measured GPU activity.')+
box(row('256 × $8.50 at 100% billing','$2,176.00/h')+row('Agreed average × 85%','$1,849.60/h')+row('One server · 8 GPUs','$57.80/h')+row('730 hours at full delivery','$1,350,208.00'))+
explain('Rent starts after the customer signs at the end of month 2. This preview follows month 3 only. Service is invoiced and settled once at close. Costs and profit are outside this view.')+
box(row('At '+time(a.t)+' of service',usd(a.t*full/hour))+row('Service credit · '+time(a.lost),'−'+usd(a.lost*unit/hour))+row('Net rent so far',usd(a.total)))+
'<p class="sub">Proposed incident rule only. Confirmed loss of one host credits Kite for that host until recovery. A relief team restores service within one hour. Rounded lines may differ by a cent.</p>'+btn(account().end?'Back to settlement':'Back to my shift','closeModal()'))}
function resetAsk(){show('Start the handover again?',explain('This clears the local shift, simulated rent and drill history in this preview.')+btn('Clear and restart','reset()'))}
function reset(){closeModal();s=fresh();$('return').textContent='';save();render();window.scrollTo(0,0)}
function draw(a){
const accepted=s.started!==null,ready=s.step>=4,network=s.step>=3
const status=a.end?'Kite · month-end snapshot':accepted?'Kite · training':s.step===5?'Tests passed · awaiting Kite':ready?'32 attached · tests pending':network?'VPC ready · 0 attached':'Kite · awaiting network'
let svg='<svg viewBox="0 0 476 232" role="img" aria-label="32 servers grouped by number. '+(a.short?'Server 17 is unavailable.':a.earning?'All serving Kite.':status)+'">'
const paint=accepted?'#7aebc6':ready?'#8fbcff':'#58788f'
svg+='<rect x="110" y="1" width="256" height="28" rx="7" fill="#142f3e" stroke="'+paint+'"/><text x="238" y="20" text-anchor="middle" font-size="13" fill="#e9f4ff">'+status+'</text>'
for(let i=0;i<8;i++){
 const x=5+i*59
 if(ready)svg+='<path d="M238 30 V40 H'+(x+25)+' V56" fill="none" stroke="'+paint+'" stroke-width="1.4" '+(a.earning?'class="signal"':'')+'/>'
 for(let j=0;j<4;j++){
 const n=j*8+i+1,y=55+j*45,bad=a.short&&n===17,c=bad?'#ffc070':paint
 svg+='<rect x="'+x+'" y="'+y+'" width="50" height="36" rx="5" fill="'+(bad?'#492e23':accepted?'#113936':'#142b3d')+'" stroke="'+c+'"/><text x="'+(x+7)+'" y="'+(y+18)+'" fill="#f0f7ff" font-size="13">'+String(n).padStart(2,'0')+'</text><text x="'+(x+34)+'" y="'+(y+17)+'" font-size="12" fill="'+c+'">'+(bad?'!':accepted?'✓':'•')+'</text>'
 for(let g=0;g<8;g++)svg+='<rect x="'+(x+6+5*g)+'" y="'+(y+24)+'" width="3.5" height="6" rx=".8" fill="'+c+'"/>'
 }}
$('hall').innerHTML=svg+'</svg>'
$('legend').innerHTML='<span>Each tile · 8 GPUs</span>'+(a.short?'<strong class="gold">Server 17 offline · 248 GPUs serving</strong>':a.end?'At close · 32 servers · 256 GPUs':accepted?'<strong class="mint">32 serving · 256 GPUs</strong>':network?status:'32 installed · 0 serving')
}
const tour=[
['kubectl get switches','Find the frontend switch','Start with inventory. The handover identifies frontend-leaf-01 as the switch for server 17’s tenant access. Notice its full name because port numbers repeat.','Switch in inventory','frontend-leaf-01'],
['kubectl get connection host-17-front -o yaml','Trace the planned link','A Connection describes the planned cable. In this single-link example, the two indented port fields belong to different ends. Read the one under switch. For example, leaf-02/E1/6 means switch leaf-02, interface E1/6. Port numbers can differ from server numbers.'],
['kubectl get agents -o wide','Check the switch agent','An agent applies the controller’s instructions on a switch. Compare its version with the approved handover and check its last heartbeat before relying on the readings.','Agent version / baseline','0.96.0 / 0.96.0'],
['kubectl fabric inspect switch --name frontend-leaf-01 --ports','Read the physical port','Admin up means the port is enabled. Oper up means the link is currently up. Compare the planned endpoint with this switch’s report. An adjacent port can also be up.'],
['Grafana · Interfaces','Compare the dashboard','Grafana shows the trend behind the last reading. Match the switch, port and time range. A healthy link can still carry no tenant traffic before provisioning.',null,'10:00–10:05']
]
function command(){const [cmd,title,tip,key,value]=tour[s.view]
return '<h2>'+title+'</h2><div class="sub">Guided check '+(s.view+1)+' of 5 · Simulated handover at 10:05</div>'+explain(tip)+btn((s.view===4?'Open ':'Run ')+'<code>'+cmd.replace('--ports','<span style="white-space:nowrap">--ports</span>').replace('--name','<span style="white-space:nowrap">--name</span>')+'</code>','run()','')+'<div id="result"></div>'+(s.view?btn('← Previous check','back()','btnlink'):'')}
// A fixed teaching capture. The intended link and switch observation are
// independent. No input is executed or persisted as a lab result.
// Saves created before the revised tour retain the original cabling,
// including when returning straight to the dashboard midway through a shift.
const planned={connection:'host-17-front',server:'server-17/enp2s1',leaf:'frontend-leaf-01',
 get port(){return s.tourPlan===2?'E1/23':'E1/17'}}
const report={leaf:'frontend-leaf-01',get rows(){
 return [
  ['E1/17',s.tourPlan===2?'host-23-front':'host-17-front','up','up'],
  ['E1/18','host-18-front','up','up'],
  ['E1/23',s.tourPlan===2?'host-17-front':'host-23-front','up','up']
 ]
}}
function revealReading(){
 const result=$('result')
 result.tabIndex=-1
 result.focus({preventScroll:true})
 result.scrollIntoView({block:'nearest'})
}
function portFeedback(message,done=false){
 $('portHint').textContent=message
 $('continueTour').innerHTML=done?btn('Next check →','forward()'):''
 const target=done?$('continueTour'):$('portHint')
 target.scrollIntoView({block:'nearest'})
}
function readPlan(){
 const {connection,server,leaf,port}=planned
 $('result').innerHTML=`<div class="capture">
 <div class="eyebrow">Simulated YAML · excerpt</div>
 <pre>apiVersion: wiring.githedgehog.com/v1beta1
kind: Connection
metadata:
  name: ${connection}
  namespace: default
spec:
  unbundled:
    link:
      server:
        port: ${server}
      switch:
        port: <span>${leaf}/${port}</span></pre>
 <form id="tracePort">
  <label for="plannedPort">Which interface on ${leaf} should you inspect?</label>
  <div class="row"><input id="plannedPort" maxlength="64" autocomplete="off" spellcheck="false" autocapitalize="none" aria-describedby="portHint"><button type="submit">Check port</button></div>
 </form>
 <p class="response" id="portHint" role="status"></p><div id="continueTour"></div>
 </div>`
 $('plannedPort').oninput=()=>{$('continueTour').replaceChildren();$('portHint').textContent=''}
 $('tracePort').onsubmit=e=>{
  e.preventDefault()
  const answer=$('plannedPort').value.trim().toLowerCase()
  if([port,leaf+'/'+port].some(x=>x.toLowerCase()===answer)){
   portFeedback('The plan puts '+connection+' on '+leaf+' / '+port+'. Check whether the switch has reported recently before relying on its port state.',true)
  }else{
   portFeedback(answer.includes('enp')||answer.includes('server-')?
    'That is the server end. Follow the indentation under switch and find the port on the other end.':
    'Read the port under switch. Match the switch name first, then keep the entire interface after the first slash, including its own slash.')
  }
 }
 revealReading()
}
function readReport(){
 $('result').innerHTML=`<div class="capture">
 <div class="eyebrow">Simulated port report · 10:05</div>
 <h3>${report.leaf}</h3>
 <p>Select the port you traced for ${planned.connection}. Compare the switch and the entire interface name.</p>
 <details><summary>Review the planned endpoint</summary><p>${planned.leaf} / ${planned.port}</p></details>
 <div class="ports"><div><span>Port</span><span>Connection</span><span>Admin / Oper</span></div>
 ${report.rows.map(([port,name,admin,oper])=>`<button data-port="${port}" aria-pressed="false"><span>${port}</span><span>${name}</span><span>${admin} / ${oper}</span></button>`).join('')}</div>
 <div id="finding"></div><p class="response" id="portHint" role="status"></p><div id="continueTour"></div>
 </div>`
 const rows=$('result').querySelectorAll('[data-port]')
 rows.forEach((button,index)=>button.onclick=()=>{
  const [port,name,admin,oper]=report.rows[index]
  rows.forEach(other=>other.setAttribute('aria-pressed',String(other===button)))
  $('finding').replaceChildren()
  $('continueTour').replaceChildren()
  $('portHint').textContent=''
  if(report.leaf!==planned.leaf||port!==planned.port||name!==planned.connection)
   return portFeedback('That row belongs to a different connection. Match the full switch name and port to the plan before reading the link state.')
  if(admin!=='up'||oper!=='up')
   return portFeedback('Hold here. The planned port is not both enabled and operational. Ask switch operations to review the report.')
  $('finding').innerHTML=`<div class="stack"><b>What can you report about ${port} at 10:05?</b>
  <button data-finding="ready">Kite can reach its private network.</button>
  <button data-finding="link">The port is enabled and the link is up.</button></div>`
  $('finding').querySelector('[data-finding=ready]').onclick=()=>portFeedback('This reading is from a switch. Kite still needs a private network, an attachment and access tests. Which claim can this switch support?')
  $('finding').querySelector('[data-finding=link]').onclick=()=>portFeedback('Admin up means enabled. Oper up means the link was working when sampled. Compare the dashboard next. Tenant access and isolation still need separate tests.',true)
  $('finding').scrollIntoView({block:'nearest'})
 })
 revealReading()
}
function run(){const i=s.view,t=tour[i]
if(i===1)return readPlan()
if(i===3)return readReport()
$('result').innerHTML=box('<div class="eyebrow">Simulated summary · 10:05</div>'+(i===2?row('Agent','frontend-leaf-01'):'')+row(i===4?report.leaf+' / '+planned.port:t[3],t[4])+(i===2?row('Last heartbeat','10:04:54 · 6 s ago')+row('Desired / applied revision','42 / 42'):'')+(i===4?'<div class="plots">'+plot('Link state · up','#70e2bb',9)+plot('Traffic · 0 Gb/s','#9bc8ff',37)+'</div>':''))+(i===4?next('Finish the switch tour →'):btn('Next check →','forward()'))}
function plot(label,color,y){return '<div class="sub">'+label+'<svg viewBox="0 0 150 44"><path d="M0 8H150M0 23H150M0 38H150" stroke="#344b5d"/><path d="M0 '+y+'H150" stroke-width="3" stroke="'+color+'"/></svg></div>'}
function forward(){if(s.view<4)s.view++;save();render(true)}
function back(){s.view--;save();render(true)}
function hint(text){$('note').textContent=text}
function choose(k){if(k==='wire')hint('The port is up. Compare the new Connection with the attachment target before asking anyone to move cables.');else if(k==='refresh')hint('A graph refresh cannot change the attachment. Compare the Connection it selected at the time of the move with the approved target.')}
// K-32 is an offline order. Draft review never changes tenant state.
const orderSubnet='kite/training'
function attachment(){
 return explain('Kite’s private network is ready. All 32 servers are still outside it. A VPCAttachment tells Hedgehog which Connection to join to which subnet.')+
 box('<b>Worked example · server 18</b><p>Its frontend cable is recorded as <code>host-18-front</code>. Pair that name with <code>kite/training</code> to put the link on the training subnet inside Kite’s VPC. The switch port number stays in the Connection record.</p>')+
 explain('The team checked the other 31 drafts. Compare server 17’s proposal below with K-32. Use the menus to correct any mismatch before applying the batch.')+
 box('<div class="eyebrow">Order K-32 · server 17</div>'+row('Frontend Connection',planned.connection)+row('Approved subnet',orderSubnet))+
 '<div class="capture"><div class="sub">Proposed attachment · shortened YAML · simulation</div><pre id="proposal"></pre>'+
 '<label>Connection <select id="draftConnection"><option>host-17-front</option><option>host-23-front</option></select></label>'+
 '<label>Subnet <select id="draftSubnet"><option>kite/staging</option><option>kite/training</option></select></label>'+
 '<button id="checkDraft">Check draft against K-32</button><div role="status" id="draftHint"></div><div id="approval"></div></div>'
}
function matchesOrder(){
 return $('draftConnection').value===planned.connection && $('draftSubnet').value===orderSubnet
}
function bindDraft(){
 const connection=$('draftConnection'),subnet=$('draftSubnet')
 // Restore only known menu options. A restored proposal always requires a fresh check.
 if(s.draft?.connection==='host-23-front')connection.value='host-23-front'
 if(s.draft?.subnet===orderSubnet)subnet.value=orderSubnet
 function update(){
  $('approval').replaceChildren()
  $('draftHint').textContent=''
  $('proposal').textContent='kind: VPCAttachment\nspec:\n  connection: '+connection.value+'\n  subnet: '+subnet.value
 }
 connection.onchange=subnet.onchange=()=>{
  update()
  s.draft={connection:connection.value,subnet:subnet.value}
  save()
 }
 update()
 $('checkDraft').onclick=()=>{
  const valid=matchesOrder()
  const feedback=$('draftHint')
  feedback.className=valid?'mint':'gold'
  feedback.textContent=valid?'K-32 matches. Apply your draft with the other 31, then test tenant access and isolation.':
   connection.value!==planned.connection?'Server 23 already has a draft. Repeating its Connection leaves server 17 out. Match the frontend name in K-32.':
   'Check the part after the slash. The VPC matches, but K-32 authorizes only the training subnet. Change the subnet and check again.'
  $('approval').innerHTML=valid?'<button id="applyOrder" class="go" onclick="advance(3)">Apply 32 attachments →</button>':''
  $('approval').scrollIntoView({block:'nearest'})
 }
}
// The path can finish loading after a saved shift, or change while the link has focus.
const pathLabels={
 connection:'Return to the path to check the cable map →',
 handover:'Return to the installation handover →',
 kite:'Continue to Kite’s reply on the path →',
 growth:'Review Kite’s confirmation on the path →'
}
const defaultReturn='Return to the engineering path →'
let pathLabel=defaultReturn
addEventListener('northstar:shift-return',event=>{
 pathLabel=pathLabels[event.detail]??defaultReturn
 const link=$('shift-return')
 if(link)link.textContent=pathLabel
})
// The task panel is rebuilt at each step, including after a reload.
const missingMark='<p class="gold missing-mark">The path has no saved mark for this shift. Check browser storage before using Restart preview to repeat the exercise. Restart clears this run and its drill history.</p>'
function task(a){
const returnLink=new URLSearchParams(location.search).get('study')==='1'
 ? '<a href="../study/">Return to study catalog →</a>'
 : s.fix===null ? '<a href="../">'+defaultReturn+'</a>'
 : '<a id="shift-return" class="go reply" href="../">'+pathLabel+'</a>'
let chapter=s.step<=1?0:s.step<=4?1:s.step<=6?2:s.step<=9?3:4
let title='',body=''
switch(s.step){
case 0:title='The hall is ready. Why is rent still zero?'
body=explain('Professional Services just installed your first 32 servers. You’re Northstar’s new fabric operator. Kite Robotics needs a private network before its first training job can start.')+
box('<div class="eyebrow">Installation team &nbsp; / &nbsp; Handover</div><p>We’ve checked the hardware. You’ll set up tenant access. Start with server 17’s frontend link.</p><p>Planned switch · <code>frontend-leaf-01</code><br>Connection · <code>host-17-front</code><br>Approved agent · <code>0.96.0</code></p>')+
explain('First, check that the planned switch is in inventory and that the link is up. Then set up access and ask Kite to sign off. Finish the exercise by restoring service after a scheduled server move.')+
'<p class="sub">About 5 minutes · Guided simulation · Basic Kubernetes familiarity helpful</p>'+next('Inspect server 17 →');break
case 1:body=command();break
case 2:title='Give Kite a private network'
body=explain('The simulated switch checks passed. A virtual private cloud (VPC) gives Kite an isolated network. Start with the approved service order. Creating a VPC alone leaves the servers disconnected.')+
box(row('Order K-32 · tenant','Kite Robotics')+row('VPC / subnet','kite/training')+row('Approved range','10.42.0.0/24')+row('Access','32 frontend connections'))+next('Create VPC from order →');break
case 3:title='Review server 17’s attachment'
body=attachment();break
case 4:title='Can Kite use the service?'
body=explain('The switch agents report the requested revision applied. Check what a tenant can actually do. Kite must reach its assigned hosts and stay isolated from other tenants.')+box(row('Attachments applied','32 of 32')+row('Access tests','Pending'))+next('Run the tenant checks →');break
case 5:title='Hand the cluster to Kite'
body=explain('The simulated lab tried to reach each server twice, once as Kite and once as another tenant. Only Kite should get through. The commissioning team tested failover separately using a second frontend path outside this single-link tour.')+box(row('Kite → assigned hosts','32 reached')+row('Other tenant → Kite','32 blocked')+row('Specialist report · frontend failover','Both checks passed')+row('Specialist test · 256 GPUs','100% each minute for 3 min')+'<p class="sub">Commissioning work order WO-01, revision 2. The team recorded three one-minute intervals after recovery from an uplink loss. Separate simulated specialist report.</p>'+row('Customer signature','Pending'))+explain('Submit revision 2. Kite will sign at month 2 close and the first selling hour starts immediately in month 3.')+next('Send to Kite for sign-off →');break
case 6:title='Your first paying customer'
body=explain('Kite signed. All 256 GPUs are reserved. Watch rent accrue, even if you close the browser. Kite pays at the end of this 730-hour selling month.')+
(a.t>=period-hour
 ? explain('The final hour is underway. The team will handle the move. Settle the month, then restart the preview if you want to practice the move.')
 : box('<div class="eyebrow">Kite Robotics &nbsp; / &nbsp; Operations</div><p>“First run is underway. We have a scheduled host move coming up. Can you cover the next shift?”</p>')+
   explain('One task remains. Jump ahead one selling hour to handle the move and retest access and isolation. Skipping it settles the invoice without a restoration mark for this run.')+
   next('Take the next shift · up to +1 hour →'))+later(a);break
case 7:title=a.covered?'Replay · Server 17’s move':'Server 17 missed the move'
body=(a.covered?explain('The relief crew restored service after one hour. The hall shows current service. Review the original ticket below, then repeat the checks for practice.'):'')+explain('Kite lost access to one server after a move. The old connection is isolated. Ticket 17 authorizes one attachment change. Check the new link against the target. If records conflict, stop and contact support.')+
box(row('Approved move','host-17-front → host-17-spare')+row(a.covered?'Link at the move':'Current physical link','host-17-spare · Up')+row(a.covered?'Attachment at the move':'Attachment still selects','host-17-front')+row('Tenant test at move','31 of 32 reached'))+
'<div class="stack">'+btn('Request a cable replacement',"choose('wire')",'')+btn(a.covered?'Review the attachment fix':'Update the attachment to host-17-spare','advance(7)','')+btn('Just refresh the dashboard',"choose('refresh')",'')+'</div>';break
case 8:title=a.covered?'Replay · Verify the restored service':'Prove service is back'
body=(a.covered?explain('The relief crew restored access. Finish this practice retest without adding a service credit.'):'')+explain('The approved attachment now points to host-17-spare on kite/training. The controller applied the change. Recheck both access and isolation before closing the ticket.')+
box(row('Target','host-17-spare')+row('Switch agents','Desired and applied match')+row('Tenant evidence','Recheck required'))+next('Retest access and isolation →');break
case 9:title='Kite has all 32 again'
body=box('<div class="eyebrow">Service update sent to Kite</div><p>We corrected server 17’s network attachment after its move. Tests reached all 32 hosts. The retired path and the separate tenant remain blocked. Please confirm your training job has resumed.</p>')+explain('The credit stops at recovery. Full rent resumes for the remaining service hours.')+
box(row('Verified','32 reached · 32 isolated')+row('Time credited',time(a.lost))+row('Credit to Kite',usd(a.lost*unit/hour)))+
missingMark+'<p>Shift practiced · '+returnLink+'</p>'+
explain('Optional · Advance to the first invoice. The jump includes all remaining hours at full service.')+btn('Settle at month end →','advance(9)','')+later(a);break
case 10:title='First rent collected'
body=(s.fix===null
 ? explain('<strong class="gold">This run adds no practice mark.</strong> '+(s.down===null?'The team handled the move.':'The relief crew restored service.')+' You did not retest access and isolation before the month ended.')
 : explain('<strong class="mint">Shift practiced</strong> · You verified access and isolation after the move.')+missingMark)+
box(row('Scheduled rent',usd(full*730))+row('Service credit','−'+usd(a.lost*unit/hour))+row('Kite paid once',usd(a.total)))+
explain('Kite paid the simulated invoice for month 3. This is rent before operating costs. The practice month ends here.')+
(s.fix===null?btn('Restart to practice the move','resetAsk()'):'')+
'<div class="row">'+returnLink+btn('Spin a practice drill','spin()')+'</div>';break
}
$('task').innerHTML='<div class="steps">'+[0,1,2,3,4].map(i=>'<i class="'+(chapter>i?'done':chapter===i?'now':'')+'"></i>').join('')+'</div><div class="eyebrow">0'+(chapter+1)+' &nbsp; / &nbsp; '+['Handover','Provision','First rent',a.covered?'Service restored':'Restore service','Settlement'][chapter]+'</div>'+(title?'<h2>'+title+'</h2>':'')+body
if(s.step===3)bindDraft()
}
function later(a){
 return '<div class="row">'+(a.t<period-25*hour?btn('Let the hall run for 24 hours','dayJump()','btnlink'):'')+(s.step===6?btn(a.t>=period-hour?'Settle at month end':'Skip the move and settle','finishAsk()','btnlink'):'')+'</div>'
}
function dayJump(){if(![6,9].includes(s.step)||account().t>=period-25*hour)return;s.jump+=24*hour;checkpoint();render(true);$('return').textContent='24 selling hours added · $44,390.40 more rent. Optional requests never interrupt service.'}
function finishAsk(){
 const closing=account().t>=period-hour
 show(closing?'Settle the month?':'Leave the move to the team?',
  explain((closing?'The team is handling the move.':'The team will handle the move.')+' Kite pays the full invoice. Without your retest, this run adds no practice mark. You can restart later to practice.')+
  btn(closing?'Collect the invoice':'Skip and collect','settle()'))
}
function settle(){closeModal();s.jump=period;tick()}
function advance(n){
 if(n!==s.step)return
 if(n===3&&(!$('applyOrder')||!matchesOrder()))return
 const a=account()
 if(n===3)delete s.draft
 if(a.end){tick();return}
 if(n===5){s.started=Date.now();s.last=0}
 if(n===6){s.extra=null;notice();if(a.t>=period-hour){hint('The service window is closing. The move is deferred. Use the practice wheel or finish the month.');return} s.jump+=Math.min(hour,period-a.t-hour);s.down=account().t}
 if(n===8)s.fix=Math.min(a.t,s.down+hour)
 if(n===9){s.extra=null;s.jump+=period-a.t}
 if(n===8)window.dispatchEvent(new Event('northstar:practice-complete'))
 s.step++;$('return').textContent='';checkpoint();render(true)
}
const drills=[
['A quiet switch','Kite asks about a graph at 14:00. The last switch heartbeat and the last graph point are from 13:30. A flat line after that could mean missing data. What should you do?', ['Declare a network outage','Request a current heartbeat and check tenant impact'],'A stale sample leaves the current state unknown. Check the switch agent and customer impact before deciding.',1],
['The duplicate port','A field ticket lists E1/17 without a device name. That port exists on both frontend leaves. What should the field technician get first?', ['The switch name and expected peer from the map','Permission to move both cables'],'The switch and interface together identify the endpoint. Confirm the peer and a fresh observation before any physical action.',0],
['A new team','Kite’s test team needs a temporary subnet. A request lists 02 and 03. The prepared attachment targets 02 and 04. Which action protects the tenant?', ['Apply it and test afterward','Correct the scope and verify both assigned hosts first'],'An attachment controls membership. Compare the targets against the approved request before any change.',1],
['An ordinary handoff','A technician asks whether the inventory record is correct. The device, port and peer match the approved map and a current reading. There is no service complaint.', ['Confirm the inventory check and record the time','Escalate a presumed outage'],'This is enough for an inventory check. Workload performance would require separate evidence.',0]]
function drawDrill(){const menu=drills.map((_,i)=>i).filter(i=>i!==s.lastDrill&&i!==s.extra);const unseen=menu.filter(i=>!s.history.includes(i)),pool=unseen.length?unseen:menu;return pool[Math.floor(Math.random()*pool.length)]}
function spin(id=drawDrill()){visibleDrill=id;s.lastDrill=id;save();const d=drills[id];show('<span class="wheel spin">✦</span>'+d[0],'<span class="tag">Beginner · 1 min · Practice only</span>'+explain(d[1])+'<div id="answers" class="stack">'+d[2].map((x,i)=>btn(x,'answer('+i+')','')).join('')+'</div><p class="sub">Training copy · No effect on customer service. '+(account().earning?'The company clock continues. ':'')+'<span id="count">'+s.history.length+'</span> of '+drills.length+' distinct drills complete.</p>')}
function answer(i){const d=drills[visibleDrill],ok=i===d[4]
 if(ok){if(!s.history.includes(visibleDrill))s.history.push(visibleDrill);if(s.extra===visibleDrill)s.extra=null;save();notice();$('count').textContent=s.history.length}
 $('answers').innerHTML='<b class="'+(ok?'mint':'gold')+'">'+(ok?'Good call.':'Try a different approach.')+'</b>'+d[3]+(ok?btn(account().end?'Back to settlement':'Back to my shift','closeModal()')+btn('Spin again','spin()',''):btn('Try again','spin(visibleDrill)'))}
function notice(){$('extra').innerHTML=s.extra===null?'':'<div class="row sheet"><span>Optional desk request · '+drills[s.extra][0]+'</span>'+btn('Review','spin(s.extra)','')+btn('Dismiss','dismiss()','btnlink')+'</div>'}
function dismiss(){s.extra=null;save();notice()}
function opportunity(a){
 if(!a.earning||document.hidden)return
 const day=Math.floor(a.t/(24*hour));if(day<=s.day)return
 s.day=day
 if(s.step!==7&&s.step!==8&&s.extra===null&&Math.random()<(s.step===6 ? .10 : .40))s.extra=drawDrill()
 checkpoint();notice()
}
let previous=''
function tick(){
 const a=account()
 if(a.end&&s.step!==10){closeModal();s.step=10;s.extra=null;checkpoint();render();return}
 opportunity(a)
 $('clock').textContent=s.started===null?'Month 2 · Installed':a.end?'Month 3 · Settled':'Month 3 · '+time(a.t)
 $('rate').textContent=usd(a.rate);$('income').textContent=usd(a.total);$('cash').textContent=usd(a.end?a.total:0)
 $('paid').textContent=a.end?'Invoice paid once':'At month close'
 $('gap').textContent=a.end?'Preview ended':a.rate===full?'Full contract rate':usd(full-a.rate)+'/h below potential'
 const closing=s.step===6&&a.t>=period-hour
 const newKey=[s.step,a.covered,a.end,closing].join()
 if(previous!==newKey){previous=newKey;draw(a)
 if(closing)task(a)
 $('state').textContent=a.end?'Paid':a.short?'Service credit':a.earning?'In service':s.step===5?'Awaiting Kite':s.step>=3?'Provisioning':'Installed'
 $('why').textContent=a.end?'Month complete':a.short?'Server 17 unavailable':a.covered?'Relief crew restored access':a.earning?'Full service':s.step<3?'No tenant network':s.step===3?'No hosts attached':s.step===4?'Access unverified':'Awaiting signature'
 $('reason').textContent=a.end?'One invoice settled. No future rent modeled.':a.short?'New training rule · Kite receives $57.80 per hour of confirmed downtime for server 17. The relief crew covers you after one hour, even while away.':a.covered?'Recovery was automatic after one hour. Finish the training replay to review the fix.':a.earning?'Rent accrues while away. No service penalty from practice drills.':'Installation alone earns no rent. Connect Kite, verify access and secure acceptance.'
 $('actions').innerHTML=a.short?btn('Simulate 15 minutes of downtime','delay()','btnlink'):''
 if(a.covered&&[7,8].includes(s.step)){task(a);hint('')}
 }
 $('elapsed').innerHTML=s.started===null?'':'<div class="bar"><i style="width:'+100*a.t/period+'%"></i></div><div class="sub">'+time(a.t)+' of 730 hours · Credit '+usd(a.lost*unit/hour)+'</div>'
}
function delay(){if(account().short){s.jump+=hour/4;checkpoint();tick()}}
function render(focus=false){
 document.body.classList.toggle("opening",s.step===0)
 $('note').textContent=''
 task(account());tick();notice()
 if(!focus)return
 $('task').focus({preventScroll:true})
 if(s.step===1){
  // The phone's start control sits above the cards. Keep the command in view
  // after that control disappears, even on a short screen.
  const command=$('task').querySelector('button')
  const bounds=command.getBoundingClientRect()
  if($('job').getBoundingClientRect().top<0 || bounds.bottom>innerHeight){
   $('job').scrollIntoView({block:'start'})
   command.scrollIntoView({block:'nearest'})
  }
 }else if(innerWidth<=800&&[6,7,9,10].includes(s.step)){
  document.querySelector('.cards').scrollIntoView()
 }else if($('job').getBoundingClientRect().top<0){
  $('job').scrollIntoView({block:'start'})
 }
}
function resume(){const a=account(),last=s.last;if(a.t-last>5000)$('return').textContent='Since your last save · '+time(a.t-last)+' elapsed. Earnings include that time.';checkpoint();render()}
addEventListener('pagehide',checkpoint);document.addEventListener('visibilitychange',()=>document.hidden?checkpoint():resume())
resume();setInterval(tick,500)
