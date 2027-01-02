'use strict';
const $=id=>document.getElementById(id);
const connections={"E1/1/1": ["compute-001", "scaleout-nic-0-port-0", "15362"], "E1/1/2": ["compute-001", "scaleout-nic-1-port-0", "15364"], "E1/2/1": ["compute-002", "scaleout-nic-0-port-0", "15380"], "E1/2/2": ["compute-002", "scaleout-nic-1-port-0", "15382"], "E1/3/1": ["compute-003", "scaleout-nic-0-port-0", "15398"], "E1/3/2": ["compute-003", "scaleout-nic-1-port-0", "15400"], "E1/4/1": ["compute-004", "scaleout-nic-0-port-0", "15416"], "E1/4/2": ["compute-004", "scaleout-nic-1-port-0", "15418"], "E1/5/1": ["compute-005", "scaleout-nic-0-port-0", "15434"], "E1/5/2": ["compute-005", "scaleout-nic-1-port-0", "15436"], "E1/6/1": ["compute-006", "scaleout-nic-0-port-0", "15452"], "E1/6/2": ["compute-006", "scaleout-nic-1-port-0", "15454"], "E1/7/1": ["compute-007", "scaleout-nic-0-port-0", "15470"], "E1/7/2": ["compute-007", "scaleout-nic-1-port-0", "15472"], "E1/8/1": ["compute-008", "scaleout-nic-0-port-0", "15488"], "E1/8/2": ["compute-008", "scaleout-nic-1-port-0", "15490"], "E1/9/1": ["compute-009", "scaleout-nic-0-port-0", "15506"], "E1/9/2": ["compute-009", "scaleout-nic-1-port-0", "15508"], "E1/10/1": ["compute-010", "scaleout-nic-0-port-0", "15524"], "E1/10/2": ["compute-010", "scaleout-nic-1-port-0", "15526"], "E1/11/1": ["compute-011", "scaleout-nic-0-port-0", "15542"], "E1/11/2": ["compute-011", "scaleout-nic-1-port-0", "15544"], "E1/12/1": ["compute-012", "scaleout-nic-0-port-0", "15560"], "E1/12/2": ["compute-012", "scaleout-nic-1-port-0", "15562"], "E1/13/1": ["compute-013", "scaleout-nic-0-port-0", "15578"], "E1/13/2": ["compute-013", "scaleout-nic-1-port-0", "15580"], "E1/14/1": ["compute-014", "scaleout-nic-0-port-0", "15596"], "E1/14/2": ["compute-014", "scaleout-nic-1-port-0", "15598"], "E1/15/1": ["compute-015", "scaleout-nic-0-port-0", "15614"], "E1/15/2": ["compute-015", "scaleout-nic-1-port-0", "15616"], "E1/16/1": ["compute-016", "scaleout-nic-0-port-0", "15632"], "E1/16/2": ["compute-016", "scaleout-nic-1-port-0", "15634"], "E1/17/1": ["compute-017", "scaleout-nic-0-port-0", "15650"], "E1/17/2": ["compute-017", "scaleout-nic-1-port-0", "15652"], "E1/18/1": ["compute-018", "scaleout-nic-0-port-0", "15668"], "E1/18/2": ["compute-018", "scaleout-nic-1-port-0", "15670"], "E1/19/1": ["compute-019", "scaleout-nic-0-port-0", "15686"], "E1/19/2": ["compute-019", "scaleout-nic-1-port-0", "15688"], "E1/20/1": ["compute-020", "scaleout-nic-0-port-0", "15704"], "E1/20/2": ["compute-020", "scaleout-nic-1-port-0", "15706"], "E1/21/1": ["compute-021", "scaleout-nic-0-port-0", "15722"], "E1/21/2": ["compute-021", "scaleout-nic-1-port-0", "15724"], "E1/22/1": ["compute-022", "scaleout-nic-0-port-0", "15740"], "E1/22/2": ["compute-022", "scaleout-nic-1-port-0", "15742"], "E1/23/1": ["compute-023", "scaleout-nic-0-port-0", "15758"], "E1/23/2": ["compute-023", "scaleout-nic-1-port-0", "15760"], "E1/24/1": ["compute-024", "scaleout-nic-0-port-0", "15776"], "E1/24/2": ["compute-024", "scaleout-nic-1-port-0", "15778"], "E1/25/1": ["compute-025", "scaleout-nic-0-port-0", "15794"], "E1/25/2": ["compute-025", "scaleout-nic-1-port-0", "15796"], "E1/26/1": ["compute-026", "scaleout-nic-0-port-0", "15812"], "E1/26/2": ["compute-026", "scaleout-nic-1-port-0", "15814"], "E1/27/1": ["compute-027", "scaleout-nic-0-port-0", "15830"], "E1/27/2": ["compute-027", "scaleout-nic-1-port-0", "15832"], "E1/28/1": ["compute-028", "scaleout-nic-0-port-0", "15848"], "E1/28/2": ["compute-028", "scaleout-nic-1-port-0", "15850"], "E1/29/1": ["compute-029", "scaleout-nic-0-port-0", "15866"], "E1/29/2": ["compute-029", "scaleout-nic-1-port-0", "15868"], "E1/30/1": ["compute-030", "scaleout-nic-0-port-0", "15884"], "E1/30/2": ["compute-030", "scaleout-nic-1-port-0", "15886"], "E1/31/1": ["compute-031", "scaleout-nic-0-port-0", "15902"], "E1/31/2": ["compute-031", "scaleout-nic-1-port-0", "15904"], "E1/32/1": ["compute-032", "scaleout-nic-0-port-0", "15920"], "E1/32/2": ["compute-032", "scaleout-nic-1-port-0", "15922"], "E1/33": ["scaleout-plane-a-spine-01", "E1/1", "15938"], "E1/34": ["scaleout-plane-a-spine-01", "E1/2", "15939"], "E1/35": ["scaleout-plane-a-spine-01", "E1/3", "15940"], "E1/36": ["scaleout-plane-a-spine-01", "E1/4", "15941"], "E1/37": ["scaleout-plane-a-spine-01", "E1/5", "15942"], "E1/38": ["scaleout-plane-a-spine-01", "E1/6", "15943"], "E1/39": ["scaleout-plane-a-spine-01", "E1/7", "15944"], "E1/40": ["scaleout-plane-a-spine-01", "E1/8", "15945"], "E1/41": ["scaleout-plane-a-spine-01", "E1/9", "15946"], "E1/42": ["scaleout-plane-a-spine-01", "E1/10", "15947"], "E1/43": ["scaleout-plane-a-spine-01", "E1/11", "15948"], "E1/44": ["scaleout-plane-a-spine-01", "E1/12", "15949"], "E1/45": ["scaleout-plane-a-spine-01", "E1/13", "15950"], "E1/46": ["scaleout-plane-a-spine-01", "E1/14", "15951"], "E1/47": ["scaleout-plane-a-spine-01", "E1/15", "15952"], "E1/48": ["scaleout-plane-a-spine-01", "E1/16", "15953"], "E1/49": ["scaleout-plane-a-spine-02", "E1/1", "15954"], "E1/50": ["scaleout-plane-a-spine-02", "E1/2", "15955"], "E1/51": ["scaleout-plane-a-spine-02", "E1/3", "15956"], "E1/52": ["scaleout-plane-a-spine-02", "E1/4", "15957"], "E1/53": ["scaleout-plane-a-spine-02", "E1/5", "15958"], "E1/54": ["scaleout-plane-a-spine-02", "E1/6", "15959"], "E1/55": ["scaleout-plane-a-spine-02", "E1/7", "15960"], "E1/56": ["scaleout-plane-a-spine-02", "E1/8", "15961"], "E1/57": ["scaleout-plane-a-spine-02", "E1/9", "15962"], "E1/58": ["scaleout-plane-a-spine-02", "E1/10", "15963"], "E1/59": ["scaleout-plane-a-spine-02", "E1/11", "15964"], "E1/60": ["scaleout-plane-a-spine-02", "E1/12", "15965"], "E1/61": ["scaleout-plane-a-spine-02", "E1/13", "15966"], "E1/62": ["scaleout-plane-a-spine-02", "E1/14", "15967"], "E1/63": ["scaleout-plane-a-spine-02", "E1/15", "15968"], "E1/64": ["scaleout-plane-a-spine-02", "E1/16", "15969"]};
let cage=17,leg=1;
function draw(id){
 const nv=id==='nv', x=i=>nv?91+i*60+Math.floor(i/2)*9:87+i*61.5+Math.floor(i/4)*10;
 const metal='url(#'+id+'metal)', vent='url(#'+id+'vent)';
 const rect=(x,y,w,h,c,r=0,s='none')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" rx="'+r+'" stroke="'+s+'"/>';
 const screw=(a,b)=>'<circle cx="'+a+'" cy="'+b+'" r="8" fill="#252c34" stroke="#8e999b"/><path stroke="#858d92" stroke-width="2" d="M'+(a-4)+' '+b+'h8m-4 -4v8"/>';
 let html='<svg viewBox="0 0 1200 266" role="group" aria-label="'+(nv?'NVIDIA SN5610':'Whitebox example with Broadcom Tomahawk 5')+' switch, cable side"><defs><linearGradient id="'+id+'metal" x2="0%" y2="100%"><stop stop-color="#fff"/><stop offset=".25" stop-color="#939fa6"/><stop offset=".7" stop-color="#526069"/><stop offset="1" stop-color="#c7d2d4"/></linearGradient><pattern id="'+id+'vent" width="9" height="9" patternUnits="userSpaceOnUse"><rect x="1" y="1" width="6" height="6" rx="1" fill="#111a22"/></pattern></defs>';
 html+=rect(3,37,1194,222,nv?'#b8b29d':'#36404a',6,'#213442')+rect(5,40,1190,3,metal)+rect(5,252,1190,4,metal)+rect(88,45,1010,12,vent)+rect(88,238,1010,12,vent);
 function utility(a,b,w,h){return rect(a,b,w,h,metal,2,'#1a232d')+rect(a+4,b+4,w-8,h-8,'#10151e',1)+rect(a+8,b+6,w-16,3,'#7a7462')}
 if(nv){
  for(const a of [11,1119])html+=rect(a,46,70,60,vent)+rect(a,184,70,63,vent);
  html+=utility(23,114,46,28)+utility(23,149,46,28)+utility(1132,109,39,34)+utility(1132,145,39,34)+rect(1142,99,20,6,'#1f2934');
 }else{
  for(const a of [4,1152])html+=rect(a,39,44,218,'#41484d',4)+screw(a+22,88)+screw(a+22,210)+rect(a+11,143,22,11,'#fdfdfd',5);
  html+=rect(51,45,32,205,vent)+utility(1106,54,37,35)+utility(1106,90,37,35)+utility(1106,176,37,26)+utility(1106,203,37,26)+rect(1112,132,25,9,'#0e1922',1,'#9ca5a4')+rect(1107,149,35,20,vent);
 }
 html+=rect(87,145,1011,5,nv?'#85806c':'#1b232e')+'<text x="43" y="22" class="col" text-anchor="middle">COL.</text>';
 for(let i=0;i<16;i++){
  html+='<g transform="translate('+x(i)+' 0)" class="column"><g class="locator" visibility="hidden">'+rect(1,1,55,27,'#b1f1df',6)+'<path d="M20 28h17l-8.5 8z" fill="#087564"/></g><text class="col" x="28.5" y="21" text-anchor="middle">'+(i+1)+'</text>';
  for(let j=0;j<4;j++){
   const n=4*i+j+1,y=60+j*40+(j>=2?16:0);
   html+='<g class="port" role="button" tabindex="-1" data-num="'+n+'" aria-label="Cage '+n+', column '+(i+1)+', row '+(j+1)+'" transform="translate(0 '+y+')"><rect width="57" height="38" fill="'+metal+'" class="edge" rx="2" stroke="#202933"/><rect class="well" x="3" y="3" width="51" height="32" rx="2"/><path d="M5 9v19m47-19v19" stroke="#69717a" stroke-width="2"/><path d="M14 '+(j<2?3:35)+'h29" stroke="#cad3d9" stroke-width="1.7"/><text class="n" x="28.5" y="27" text-anchor="middle">'+n+'</text><rect width="57" height="38" class="focus" rx="2"/></g>';
  }
  html+='</g>';
 }
 const rail=$(id);
 rail.innerHTML=html+'</svg>';
 for(const g of rail.querySelectorAll('.port')){
  const n=Number(g.dataset.num);
  g.onclick=()=>show(n,leg);
  g.onkeydown=e=>{
   const r=(n-1)%4;
   const target={ArrowLeft:n-4,ArrowRight:n+4,ArrowUp:r?n-1:n,ArrowDown:r<3?n+1:n,' ':n,Enter:n}[e.key];
   if(!target)return;
   e.preventDefault();
   if(target<1||target>64)return;
   show(target,leg);
   rail.querySelector('.selected').focus({preventScroll:true});
  };
 }
}
function center(){
 for(const rail of document.querySelectorAll('.rail')){
  const target=rail.querySelector('.selected').getBoundingClientRect();
  const box=rail.getBoundingClientRect();
  if(target.left<box.left+18||target.right>box.right-18)rail.scrollLeft+=target.left-box.left+(target.width-box.width)/2;
 }
}
function show(n,l){
 cage=n;leg=l;
 const col=Math.floor((n-1)/4)+1,row=(n-1)%4,split=n<=32;
 const port='E1/'+n+(split?'/'+l:'');
 const [remote,iface,cable]=connections[port];
 $('pick').value=n;
 for (const [i,id] of ['one','two'].entries()){
  $(id).disabled=!split; $(id).setAttribute('aria-pressed',split&&l===i+1);
 }
 $('name').innerHTML='E1/<b>'+n+'</b>'+(split?'/<em>'+l+'</em>':'');
 $('pos').textContent='Cage '+n+' · column '+col+' from the left · '+['top row','second row','third row','bottom row'][row];
 $('what').textContent=split?'The final /'+l+' selects the '+(l===1?'first':'second')+' link in cage '+n+'.':'This uplink uses the whole cage. Its name ends at '+n+'.';
 $('trace').innerHTML='<code>scaleout-plane-a-leaf-01</code> ↔ <code>'+remote+'</code> · <code>'+iface+'</code>';
 $('context').textContent='OPG-256 plan · cable '+cable;
 $('sub').textContent='scaleout-plane-a-leaf-01';
 $('related').innerHTML='Switch port <code>'+port+'</code> connects to '+(split?'server':'spine switch')+' <code>'+remote+'</code> on <code>'+iface+'</code>.';
 $('jump').hidden=!split;
 $('type').textContent=split?'One cage, two logical ports':'One cage, one uplink';
 $('legs').innerHTML=(split?[1,2]:[0]).map(i=>'<div class="'+(!i||i===l?'chosen':'')+'"><b>E1/'+n+(i?'/'+i:'')+'</b><span>'+(i?400:800)+' GbE</span></div>').join('');
 if(split)Array.from($('legs').children).forEach((tile,index)=>{
  const choice=document.createElement('button');
  choice.innerHTML=tile.innerHTML;
  choice.className=tile.className;
  choice.setAttribute('aria-pressed',index+1===l);
  choice.onclick=()=>{show(n,index+1);$('legs').children[index].focus({preventScroll:true})};
  tile.replaceWith(choice);
 });
 $('explain').textContent=split?'In cages 1–32, each link gets four of the eight lanes.':'This plan uses cages 33–64 for links to spine switches. Each has a single interface, so there is no breakout suffix.';
 for(const rail of document.querySelectorAll('.rail')){
  rail.querySelectorAll('.port').forEach(g=>{
   const selected=Number(g.dataset.num)===n;
   g.classList.toggle('selected',selected);
   g.setAttribute('aria-pressed',selected);g.setAttribute('tabindex',selected?0:-1);
  });
  rail.querySelectorAll('.column').forEach((g,i)=>{
   g.querySelector('.locator').setAttribute('visibility',i+1===col?'visible':'hidden');
   g.querySelector('.col').classList.toggle('active',i+1===col);
  });
 }
 center();
}
for(let n=1;n<=64;n++)$('pick').add(new Option(n,n));
draw('ds');draw('nv');
$('pick').onchange=()=>show(Number($('pick').value),leg);
$('one').onclick=()=>show(cage,1);$('two').onclick=()=>show(cage,2);
$('example').onclick=()=>show(17,1);
window.addEventListener('resize',center);
show(cage,leg);
function cabling(id,mode,label){
 const mobile=matchMedia('screen and (max-width:760px)').matches;
 const W=mobile?510:940,H=mobile?236:156,Y=H/2,D=mobile?53:33;
 const pair=mode!==3,optic=mode===2, end=W-(mobile?62:190),start=mobile?60:154,mid=(start+end)/2;
 const steel='url(#steel'+mode+')', dark='#163248', jacket='#405664';
 const rect=(x,y,w,h,c,r=0,stroke='none')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+stroke+'"/>';
 const line=(d,c,w,extra='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" '+extra+'/>';
 const tx=(x,y,t,c='',align='middle')=>'<text x="'+x+'" y="'+y+'" class="'+c+'" text-anchor="'+align+'">'+t+'</text>';
 const device=(x,y,wide,high)=>rect(x,y,wide,high,dark,5)+rect(x+5,y+5,wide-10,high-10,'#0a1a23',3,'#6c8590');
 function plug(x,y,w,h,reverse=false){
  let a=rect(x,y,w,h,steel,3,'#607584');
  for(let j=0;j<5;j++) a+=rect(x+5+j*4,y+3,2,h-6,'#6c8089',1);
  a+=rect(x+w-10,y+2,8,h-4,'#283e4f',2);
  return reverse?'<g transform="translate('+(2*x+w)+' 0) scale(-1 1)">'+a+'</g>':a;
 }
 let s='<svg role="img" aria-label="'+label+'" viewBox="0 0 '+W+' '+H+'"><defs><linearGradient id="steel'+mode+'" x2="0%" y2="100%"><stop stop-color="#fafcfc"/><stop offset=".3" stop-color="#b1c1ca"/><stop offset=".6" stop-color="#e7ecee"/><stop offset="1" stop-color="#8399a4"/></linearGradient></defs>';
 s+=device(start-50,Y-39,72,78)+plug(start-22,Y-31,optic?102:80,62);
 if(mobile) s+=tx(start+26,24,'Switch cage');
 else s+=tx(16,Y-4,'Switch','', 'start')+tx(16,Y+18,'1 cage','note','start');
 if(!pair) s+=device(end-22,Y-39,72,78)+plug(end-58,Y-31,80,62,true);
 if(mode===1){
  s+=rect(start+53,Y-19,mid-start-40,38,jacket,7)+rect(mid-18,Y-23,47,46,'#253f50',6);
  for(let j=0;j<4;j++)s+=rect(mid-12+j*8,Y-20,3,40,'#5c747d',1);
 }else if(mode===3){
  s+=rect(start+52,Y-21,end-start-104,42,jacket,4)+rect(start+66,Y-18,end-start-132,36,'#536978',4);
 }
 for(let i=1;i<=2;i++){
  const sign=i===1?-1:1,to=pair?Y+sign*D:Y+sign*10,from=Y+sign*(optic?17:10);
  if(pair)s+=device(end-15,to-24,64,48)+plug(end-41,to-17,61,34,true);
  const path=mode===1?'M'+(start-1)+' '+from+' H'+mid+' C'+(mid+42)+' '+from+' '+(mid+48)+' '+to+' '+(end-61)+' '+to+' H'+(end+6):mode===2?'M'+(start-1)+' '+from+' H'+(start+95)+' C'+(start+144)+' '+from+' '+(end-128)+' '+to+' '+(end-60)+' '+to+' H'+(end+6):'M'+(start-1)+' '+from+' H'+(end+6);
  if(mode===1)s+=line('M'+(mid+7)+' '+from+' C'+(mid+42)+' '+from+' '+(mid+48)+' '+to+' '+(end-61)+' '+to+' H'+(end-39),jacket,16);
  if(optic){
   s+=rect(start+48,from-13,33,26,'#193a3d',2)+rect(start+57,from-10,41,20,'#519387',3)+rect(start+81,from-8,23,16,'#26454b',3);
   s+=line('M'+(start+102)+' '+from+' C'+(start+144)+' '+from+' '+(end-128)+' '+to+' '+(end-60)+' '+to+' H'+(end-38),'#e8b837',14);
   s+=rect(end-69,to-11,30,22,'#519387',2)+rect(end-78,to-8,14,16,'#26454b',2);
  }
  s+='<g class="'+(i===1?'first':'second')+'">'+line(path,'#f9faf9',9)+line(path,'currentColor',6,i===2?'stroke-dasharray="12 4"':'')+rect(start-39,Y+sign*17-15,37,30,'currentColor',4)+tx(start-20,Y+sign*17+6,'/'+i,'mark')+'</g>';
  if(!mobile&&pair)s+=tx(end+61,to+6,'NIC '+(i-1),'','start');
  if(mobile&&pair)s+=tx(W-12,i===1?25:H-10,'NIC '+(i-1),'note','end');
 }
 if(!pair){
  if(mobile)s+=tx(W-12,24,'ConnectX-8','','end');
  else s+=tx(end+61,Y-4,'ConnectX-8','','start')+tx(end+61,Y+18,'1 cage','note','start');
 }
 s+=tx(mid,mobile?56:25,['','1 × 800G plug','2 MPO sockets','1 × 800G cable'][mode],'note');
 s+=tx(mid,mobile?H-35:H-13,['','2 × 400G tails','2 fiber cables','2 × 400G links'][mode],'note');
 $(id).innerHTML=s+'</svg>';
}
function diagrams(){
 cabling('splitArt',1,'One switch plug carries both groups until the cable branches to two 400G plugs.');
 cabling('opticArt',2,'One transceiver has two MPO connectors. Each takes its own 400G fiber cable.');
 cabling('directArt',3,'Both 400G groups stay inside a single cable with one plug at each end.');
}
function traceLink(i){
 $('cables').dataset.follow=i;
 ['both','path1','path2','bare'].forEach((key,j)=>$(key).setAttribute('aria-pressed',i===j));
 $('read').textContent=['Each line represents four lanes.','/1 follows the solid line. /2 still shares the cage.','/2 follows the dashed line. /1 still shares the cage.','Signal paths hidden. Count the plugs at each end.'][i];
}
['both','path1','path2','bare'].forEach((key,j)=>$(key).onclick=()=>traceLink(j));
diagrams();
matchMedia('screen and (max-width:760px)').addEventListener('change',diagrams);
window.addEventListener('beforeprint',diagrams);
window.addEventListener('afterprint',diagrams);

const rows=[["compute-017", "scaleout-nic-0-port-0", "scaleout-plane-a-leaf-01", "E1/17/1"], ["compute-017", "scaleout-nic-0-port-1", "scaleout-plane-b-leaf-01", "E1/17/1"], ["compute-017", "scaleout-nic-1-port-0", "scaleout-plane-a-leaf-01", "E1/17/2"], ["compute-017", "scaleout-nic-1-port-1", "scaleout-plane-b-leaf-01", "E1/17/2"], ["compute-017", "scaleout-nic-2-port-0", "scaleout-plane-a-leaf-02", "E1/17/1"], ["compute-017", "scaleout-nic-2-port-1", "scaleout-plane-b-leaf-02", "E1/17/1"], ["compute-017", "scaleout-nic-3-port-0", "scaleout-plane-a-leaf-02", "E1/17/2"], ["compute-017", "scaleout-nic-3-port-1", "scaleout-plane-b-leaf-02", "E1/17/2"], ["compute-017", "scaleout-nic-4-port-0", "scaleout-plane-a-leaf-03", "E1/17/1"], ["compute-017", "scaleout-nic-4-port-1", "scaleout-plane-b-leaf-03", "E1/17/1"], ["compute-017", "scaleout-nic-5-port-0", "scaleout-plane-a-leaf-03", "E1/17/2"], ["compute-017", "scaleout-nic-5-port-1", "scaleout-plane-b-leaf-03", "E1/17/2"], ["compute-017", "scaleout-nic-6-port-0", "scaleout-plane-a-leaf-04", "E1/17/1"], ["compute-017", "scaleout-nic-6-port-1", "scaleout-plane-b-leaf-04", "E1/17/1"], ["compute-017", "scaleout-nic-7-port-0", "scaleout-plane-a-leaf-04", "E1/17/2"], ["compute-017", "scaleout-nic-7-port-1", "scaleout-plane-b-leaf-04", "E1/17/2"], ["compute-021", "scaleout-nic-0-port-0", "scaleout-plane-a-leaf-01", "E1/21/1"], ["compute-021", "scaleout-nic-0-port-1", "scaleout-plane-b-leaf-01", "E1/21/1"], ["compute-021", "scaleout-nic-1-port-0", "scaleout-plane-a-leaf-01", "E1/21/2"], ["compute-021", "scaleout-nic-1-port-1", "scaleout-plane-b-leaf-01", "E1/21/2"], ["compute-021", "scaleout-nic-2-port-0", "scaleout-plane-a-leaf-02", "E1/21/1"], ["compute-021", "scaleout-nic-2-port-1", "scaleout-plane-b-leaf-02", "E1/21/1"], ["compute-021", "scaleout-nic-3-port-0", "scaleout-plane-a-leaf-02", "E1/21/2"], ["compute-021", "scaleout-nic-3-port-1", "scaleout-plane-b-leaf-02", "E1/21/2"], ["compute-021", "scaleout-nic-4-port-0", "scaleout-plane-a-leaf-03", "E1/21/1"], ["compute-021", "scaleout-nic-4-port-1", "scaleout-plane-b-leaf-03", "E1/21/1"], ["compute-021", "scaleout-nic-5-port-0", "scaleout-plane-a-leaf-03", "E1/21/2"], ["compute-021", "scaleout-nic-5-port-1", "scaleout-plane-b-leaf-03", "E1/21/2"], ["compute-021", "scaleout-nic-6-port-0", "scaleout-plane-a-leaf-04", "E1/21/1"], ["compute-021", "scaleout-nic-6-port-1", "scaleout-plane-b-leaf-04", "E1/21/1"], ["compute-021", "scaleout-nic-7-port-0", "scaleout-plane-a-leaf-04", "E1/21/2"], ["compute-021", "scaleout-nic-7-port-1", "scaleout-plane-b-leaf-04", "E1/21/2"]];
for(const row of rows){
 const tr=$('offline').querySelector('tbody').insertRow();
 for(const cell of row)tr.insertCell().textContent=cell;
 const use=document.createElement('button');
 use.type='button';
 use.textContent='Use row';
 use.setAttribute('aria-label','Use row for '+row[0]+' '+row[1]);
 use.onclick=()=>{
  $('sw').value=row[2];
  $('port').value=row[3];
  $('sw').dispatchEvent(new Event('input',{bubbles:true}));
  $('offline').open=false;
  const check=document.querySelector('#job button[type=submit]');
  check.focus({preventScroll:true});
  check.scrollIntoView({block:'center'});
 };
 tr.insertCell().append(use);
}
const matches=rows.filter(r=>r[0]==='compute-021'&&r[1]==='scaleout-nic-5-port-1');
const byId=id=>document.getElementById(id), note=byId('note'),attempts=[];
const equal=(s,t)=>s.trim().toLowerCase()===t.toLowerCase();
document.querySelector('form').oninput=()=>{byId('complete').hidden=true;note.textContent=''};
document.querySelector('form').onsubmit=e=>{
 e.preventDefault();
 if(matches.length!==1){note.textContent='There is no unique row to check. No result recorded.';return}
 const sw=byId('sw').value.trim(),port=byId('port').value.trim();
 if(!sw||!port){note.textContent='Enter both values.';return}
 const switchOK=equal(sw,matches[0][2])||equal(sw,matches[0][2].replace('scaleout-','be-')),portOK=equal(port,matches[0][3]);
 attempts.push({attempt:attempts.length+1,switch:sw,port,switchOK,portOK,matched:switchOK&&portOK});
 byId('save').hidden=false;byId('complete').hidden=!(switchOK&&portOK);
 if(switchOK&&portOK) window.dispatchEvent(new Event('northstar:practice-complete'));
 note.textContent=switchOK&&portOK?'':switchOK?'The switch matches. Check the complete side_b_interface value, including the final breakout number.':portOK?'The port matches. Recheck side_b_device for port 1 on this server. Include the plane and leaf number.':'Check that compute-021 and scaleout-nic-5-port-1 appear together on the row you are reading.';
};
byId('save').onclick=()=>{const blob=new Blob([JSON.stringify({edition:4,labels:"training",revision:'9e39c73ae6d98d5f35e62640ad22240c9c462230',server:matches[0][0],adapterPort:matches[0][1],attempts},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Port-lookup-attempts.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};

const pages=[...document.querySelectorAll('.page')],labels=['Topology','Server','Planes','Rails','Switch','Cables','Map','Hedgehog','Wiring','Work order'];
let active=0;
function go(i,scroll=true){
 active=i;
 // Only remember which section this history entry was showing. A section
 // never proves completion. Frame checks the saved practice separately.
 if(scroll && (i===9 || history.state?.northstarWorkOrder)){
  try{history.replaceState({...history.state,northstarWorkOrder:i===9},'')}catch{}
 }
 pages.forEach((p,j)=>{p.hidden=i!==j;p.tabIndex=-1;$('steps').children[j].setAttribute('aria-current',i===j?'step':'false')});
 if(i!==2)$('film').pause();
 $('prev').hidden=i===0;$('next').hidden=i===9;
 if(i<9)$('next').textContent=labels[i+1]+'  →';
 if(scroll){pages[i].focus({preventScroll:true});$('steps').scrollIntoView({block:'start'})}
 if(i===4)center();if(i===9)positionResult();
}
labels.forEach((label,i)=>{const b=document.createElement('button');b.innerHTML='<span>'+String(i+1).padStart(2,'0')+'</span> '+label;b.onclick=()=>go(i);$('steps').append(b)});
$('prev').onclick=()=>go(active-1);$('next').onclick=()=>go(active+1);
for(let i=1;i<=8;i++){
 const b=document.createElement('button');b.className='gpu';b.setAttribute('aria-label','Trace GPU '+i);
 const fins=Array.from({length:10},(_,j)=>'<path stroke="#71919e" d="M'+(17+j*7.3)+' 14v51"/>').join('');
 b.innerHTML='<svg aria-hidden="true" viewBox="0 0 100 158"><rect x="9" y="8" width="82" height="65" rx="6" fill="#0c2232" stroke="#517486"/>'+fins+'<rect x="16" y="24" width="68" height="31" fill="#142e40" stroke="#7da0ac" rx="3"/><text x="50" y="45" font-weight="700" font-size="17" text-anchor="middle">GPU '+i+'</text><g class="lit"><path d="M50 73v18m-3 27v11l-15 10v13m21-34v11l15 10v13" fill="none" stroke="#6deed4" stroke-width="3"/><rect x="12" y="89" width="76" height="32" fill="#125e5c" stroke="#7cd6bf" rx="4"/><text x="50" y="110" font-size="16" font-weight="600" text-anchor="middle">CX-8</text><rect x="21" y="141" width="22" height="11" rx="2" fill="#77e3cc"/><rect x="57" y="141" width="22" height="11" rx="2" fill="#ffce7a"/></g></svg>';
 b.onclick=()=>{for(const x of $('machine').children)x.setAttribute('aria-pressed',x===b);
 $('serverRead').innerHTML='<b>GPU '+i+' &nbsp; → &nbsp; ConnectX-8 adapter '+i+'</b><span>400G to plane A &nbsp; + &nbsp; 400G to plane B</span>'};
 $('machine').append(b)
}
$('machine').children[0].click();
const names=['side_a_device','side_a_interface','side_b_device','side_b_interface'];
const demos=rows.filter(r=>r[0]==='compute-017');
for(const i of [1,0,2]){
 const b=document.createElement('button');
 b.innerHTML=demos[i].map((v,j)=>'<span><small>'+names[j]+'</small>'+v+'</span>').join('');
 b.onclick=()=>{
  for(const x of $('worked').children)x.setAttribute('aria-pressed',x===b);
  $('coach').textContent=['Correct. Cable 15650 reaches scaleout-plane-a-leaf-01 at E1/17/1. The final /1 identifies the first link in cage 17.','Same adapter, other plane. Compare port 1 with port 0. The leaf name changed even though the interface label looks identical.','Same switch cage, different adapter. NIC 1 reaches /2. Look for NIC 0 on port 0.'][i];
  if(i===0)$('proof').open=true;
 };
 $('worked').append(b)
}
$('jump').onclick=e=>{e.preventDefault();go(5)};

function positionResult(){
 if($('resultPanel').hidden)return;
 const area=$('resultArt'),target=area.querySelector('.selected').getBoundingClientRect(),box=area.getBoundingClientRect();
 area.scrollLeft+=target.left-box.left+(target.width-area.clientWidth)/2
}
$('inspect').onclick=()=>{
 const opened=$('resultPanel').hidden;
 $('resultPanel').hidden=!opened;
 $('inspect').setAttribute('aria-expanded',opened);
 $('inspect').textContent=opened?'Hide the panel':'Find this cage on the panel';
 if(!opened)return;
 const svg=$('ds').firstElementChild.cloneNode(true);
 svg.setAttribute('aria-label','Celestica DS5000, leaf B03, cage 21 in column 6, first row');
 svg.setAttribute('role','img');
 svg.querySelectorAll('defs').forEach(g=>g.remove());
 svg.querySelectorAll('.port').forEach(g=>{
  for(const key of ['tabindex','role','aria-pressed','aria-label'])g.removeAttribute(key);
  g.classList.toggle('selected',g.dataset.num==='21')
 });
 svg.querySelectorAll('.column').forEach((g,i)=>{
  g.querySelector('.locator').setAttribute('visibility',i===5?'visible':'hidden');
  g.querySelector('.col').classList.toggle('active',i===5)
 });
 $('resultArt').innerHTML=svg.outerHTML.replaceAll('url(#ds','url(#res').replace(/<svg[^>]*>/,m=>m+$('ds').querySelector('defs').outerHTML.replaceAll('id="ds','id="res'));positionResult()
};
window.addEventListener('resize',positionResult);

$('cut').textContent=matches[0].slice(0,2).join('  /  ')+' → '+matches[0].slice(2).join('  /  ');
$('download').onclick=()=>{
 if($('complete').hidden)return;
 const data=[names,matches[0]].map(r=>r.join(',')).join('\r\n')+'\r\n';
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([data],{type:'text/csv'}));link.download='Northstar-training-labels-9e39c73.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
const resumeOrder=history.state?.northstarWorkOrder===true;
go(resumeOrder?9:0,false);
if(resumeOrder){
 history.scrollRestoration='manual';
 window.addEventListener('pageshow',()=>requestAnimationFrame(()=>{
  history.scrollRestoration='auto';
  if(active!==9)return;
  const prior=$('priorLookup');
  const target=prior.hidden?$('job'):prior.querySelector('a');
  target.focus({preventScroll:true});
  (prior.hidden?target:prior).scrollIntoView({block:prior.hidden?'start':'center'});
 }),{once:true});
}


const film=$('film');
document.querySelectorAll('.chapters button').forEach(b=>b.onclick=()=>{
 film.currentTime=Number(b.dataset.sec);film.play().catch(()=>{});film.scrollIntoView({block:'center'})
});
let rail=1,mode=0,plane=0;
const leafOf=n=>(n-1)%4+1;
const companion=n=>n>4?n-4:n+4;
const pressed=(id,i)=>[...$(id).children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
const group=(id,set)=>[...$(id).children].forEach((b,j)=>b.onclick=()=>{set(j);renderPath()});
const grid=$('rackgrid');
for(let r=0;r<4;r++){
 const l=document.createElement('span');l.textContent=['Position','Server 01','Server 02','Server 32'][r];grid.append(l);
 for(let i=1;i<=8;i++){
  const el=document.createElement(r===0?'button':'span');el.textContent=i;el.dataset.col=i;
  if(!r){el.setAttribute('aria-label','Follow rail '+i);el.onclick=()=>{rail=i;renderPath()}}
  grid.append(el)
 }
 if(r===2){const skip=document.createElement('div');skip.className='ellipsis';skip.textContent='· · ·  Servers 03–31  · · ·';grid.append(skip)}
}
group('quickDest',i=>mode=i);group('peerMode',i=>mode=i);group('whichPlane',i=>plane=i);
function renderPath(){
 const mate=companion(rail),a=leafOf(rail),dest=[rail,mate,rail%8+1][mode],b=leafOf(dest);
 const letter=plane?'B':'A',color=plane?'#ffce7a':'#70ebcf';
 grid.querySelectorAll('[data-col]').forEach(e=>{
  const match=+e.dataset.col===rail;
  e.classList.toggle('picked',match);
  if(e.tagName==='BUTTON')e.setAttribute('aria-pressed',match)
 });
 $('railbrief').textContent='Rail '+rail+' follows position '+rail+' on all 32 servers. Each of those NICs has one link to plane A and one to plane B.';
 pressed('quickDest',mode);pressed('peerMode',mode);pressed('whichPlane',plane);
 const x=i=>75+(i-1)*150;
 const text=(xx,y,t,sz=20,col='#eaf6f7')=>'<text style="font:600 '+sz+'px system-ui;fill:'+col+'" x="'+xx+'" y="'+y+'" text-anchor="middle">'+t+'</text>';
 const box=(xx,y,w,h,c)=>'<rect x="'+(xx-w/2)+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="9" fill="#102c40" stroke="'+c+'" stroke-width="2"/>';
 const line=(coords,stroke,w)=>'<path d="M'+coords+'" fill="none" stroke="'+stroke+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+w+'"/>';
 let drawing='';
 for(const sx of [190,410]){
  for(let k=1;k<=4;k++)drawing+=line(sx+' 50 L'+x(k)+' 125','#567686',2);
 }
 const route='130 293 L130 261 L'+(x(a)-21)+' 220 L'+(x(a)-21)+' 188 '+(a===b?'':'L'+x(a)+' 125 L190 50 L'+x(b)+' 125 ')+'L'+(x(b)+21)+' 188 L'+(x(b)+21)+' 220 L470 261 L470 293';
 drawing+=line(route,'#112c41',12)+line(route,color,6);
 for(const [j,sx] of [190,410].entries()){
  const c=j===0&&a!==b?color:'#678498';
  drawing+=box(sx,5,172,49,c)+text(sx,37,'Spine '+letter+(j+1),21)
 }
 for(let j=1;j<=4;j++){
  const c=j===a||j===b?color:'#678498';
  drawing+=box(x(j),124,138,69,c)+text(x(j),152,'Leaf '+letter+j,21)+text(x(j),178,'Rails '+j+' + '+(j+4),18,c===color?color:'#c7dbe3')
 }
 for(const [i,xx] of [130,470].entries())drawing+=box(xx,285,246,66,color)+text(xx,312,'Server 0'+(i+1),19)+text(xx,338,'Position '+(i?dest:rail),20,color);
 const result='Server 01 position '+rail+' to server 02 position '+dest+' via leaf '+letter+a+(a===b?' only.':' → spine '+letter+'1 → leaf '+letter+b+'.');
 $('topology').innerHTML='<svg viewBox="0 0 600 360" role="img" aria-label="'+result+'">'+drawing+'</svg>';
 $('routeInfo').textContent=result;
 const focus=[letter+a,letter+b];
 for(const leaf of $('railAtlas').querySelectorAll('[data-leaf]')){
  const hit=focus.includes(leaf.dataset.leaf);
  leaf.classList.toggle('hit',hit);leaf.classList.toggle('fade',!hit);
 }
 $('railAtlas').querySelectorAll('[data-net]').forEach(g=>g.classList.toggle('fade',+g.dataset.net!==plane+1));
 const boxView=$('railAtlas');
 boxView.scrollLeft=(plane?.75:.25)*boxView.scrollWidth-boxView.clientWidth/2;
 $('railSummary').textContent='Plane '+letter+'  ·  '+(a===b?'Leaf '+letter+a+' serves rails '+a+' and '+(a+4)+'. Both endpoints meet here.':'Leaves '+letter+a+' and '+letter+b+' connect through a spine.');

 $('railCompare').innerHTML=['<b>One switch.</b> The two NICs occupy the same position on their servers. Their links meet on leaf '+letter+a+'. Try “Different leaf” to see the longer route.','<b>One switch again.</b> Positions '+rail+' and '+mate+' are different rails, but NVIDIA pairs them on this same leaf. One rail doesn’t need a whole switch here.','<b>Three switches.</b> Positions '+rail+' and '+dest+' land on different leaves. Here a spine connects those leaves, adding two switch traversals compared with the same-rail path.'][mode]+' Change the plane and watch the switch names change. The GPU positions stay the same.';
}
renderPath();
const excerpts=[["apiVersion: wiring.githedgehog.com/v1beta1", "kind: Connection", "metadata:", "  name: training-cable-15650", "  namespace: default", "spec:", "  unbundled:", "    link:", "      server:", "        port: compute-017/scaleout-nic-0-port-0", "      switch:", "        port: scaleout-plane-a-leaf-01/E1/17/1"], ["apiVersion: wiring.githedgehog.com/v1beta1", "kind: Connection", "metadata:", "  name: training-cable-15651", "  namespace: default", "spec:", "  unbundled:", "    link:", "      server:", "        port: compute-017/scaleout-nic-0-port-1", "      switch:", "        port: scaleout-plane-b-leaf-01/E1/17/1"]];
let whichLink=0,whichEnd=0;
function compareEnds(){
 pressed('links',whichLink);pressed('ends',whichEnd);
 const row=demos[whichLink],letter=whichLink?'b':'a';
 $('fileName').textContent='Connection · scale-out plane '+letter.toUpperCase();
 $('ends').querySelectorAll('button').forEach((b,i)=>b.querySelector('span').textContent=row[2*i]+' / '+row[2*i+1]);
 $('wireCode').replaceChildren();
 excerpts[whichLink].forEach((line,i)=>{
  const e=document.createElement('span');e.textContent=line;e.className=[9,11][whichEnd]===i?'match':'';$('wireCode').append(e)
 });
 $('wireRead').textContent=whichEnd?'Side B identifies the switch and its interface. On leaf 01 in plane '+letter.toUpperCase()+', E1/17/1 means cage 17, link 1.':'Side A identifies the server and its interface. On compute-017, follow NIC 0 to port '+whichLink+'.'

}
[...$('links').children].forEach((b,i)=>b.onclick=()=>{whichLink=i;compareEnds()});
[...$('ends').children].forEach((b,i)=>b.onclick=()=>{whichEnd=i;compareEnds()});
compareEnds();
const workForm=document.querySelector('form');
workForm.addEventListener('submit',()=>{
 if($('complete').hidden){
  $('note').scrollIntoView({block:'center'});
  return;
 }
 $('offline').open=false;
 $('record').open=false;
 const link=$('complete').querySelector('a[data-return]');
 link.focus({preventScroll:true});
 $('complete').scrollIntoView({block:'center'});
});
const lookup=document.querySelector('#offline tbody');
$('serverFilter').onchange=()=>{for(const tr of lookup.rows)tr.hidden=$('serverFilter').value!==''&&tr.cells[0].textContent!==$('serverFilter').value;lookup.closest('.scroll').scrollTop=0};

const legendText=[
 ['Every server reaches both planes','Inside a server, GPUs use scale-up links. Between servers they use the scale-out network above. The two networks below carry client and storage traffic or manage hardware.'],
 ['Scale-up · inside one server','The eight GPUs share a high-speed network inside each server. NVLink carries data between GPUs and the internal switches, called NVSwitches.'],
 ['Scale-out · GPU Compute','A GPU sending an update to a peer on another server uses a ConnectX-8 network adapter. Each of the eight adapters reaches both A and B. These planes are two separate sets of switches.'],
 ['Frontend · CPU Converged','The host loads training data from storage and serves clients via a separate dual-port BlueField-3. A site may also allow Internet access through a gateway.'],
 ['Out-of-band management','A dedicated port reaches the baseboard management controller (BMC). An operator can inspect hardware even if the host operating system has stopped.']
];
let network=0;
function panTo(i){
 const box=$('atlas'),x=[.5,.5,.25,.28,.78][i],y=[.5,.55,.2,.83,.83][i];
 box.scrollLeft=x*box.scrollWidth-box.clientWidth/2;box.scrollTop=y*box.scrollHeight-box.clientHeight/2;
}
function pickNetwork(i){
 network=i;pressed('scope',i);
 $('atlas').querySelectorAll('[data-net]').forEach(g=>g.classList.toggle('fade',!!i&&![[1,2,3,4,5],[5],[1,2],[3],[4]][i].includes(+g.dataset.net)));
 $('legend').innerHTML='<b>'+legendText[i][0]+'</b><p>'+legendText[i][1]+'</p>';
 panTo(i)
}
[...$('scope').children].forEach((b,i)=>b.onclick=()=>pickNetwork(i));
const clusterHint=$('zoomHint').textContent;
$('zoom').onclick=()=>{
 const on=$('atlas').classList.toggle('zoomed');
 $('zoom').setAttribute('aria-pressed',on);$('zoom').textContent=on?'Fit diagram':'Enlarge';
 $('zoomGuide').hidden=!on;
 panTo(network)
};
function showServer(single){
 $('oneBox').setAttribute('aria-pressed',single);$('oneBox').textContent=single?'Show all 32 servers':'Show one server';
 for(const cls of ['allUnits','unitZoom','clusterMgmt','oneMgmt']){
  $('atlas').querySelector('.'+cls).setAttribute('display',single===['unitZoom','oneMgmt'].includes(cls)?'inline':'none');
 }
 $('zoomHint').textContent=single?'Eight scale-out network adapters (NICs), plus a separate BlueField-3 for the frontend and a baseboard management controller (BMC) port. Each NIC above the GPUs reaches both planes.':clusterHint;
 $('clusterGuide').hidden=single;
 $('serverGuide').hidden=!single;
 compactView();
 pickNetwork(network)
}
const lossText=['Every server can use both scale-out planes. Focus on the first leaf in A.','Leaf A1 is down. A* means partial access to A. All 32 servers lose their links to A1. The other three leaves in A and all of B remain.','Plane A is down. Every server still has a path into B. Software decides whether a running job can continue.'];
[...$('outages').children].forEach((btn,i)=>btn.onclick=()=>{
 pressed('outages',i);
 $('planeAtlas').querySelector('[data-net="1"]').classList.toggle('down',i===2);
 $('planeAtlas').querySelector('[data-leaf="A1"]').classList.toggle('down',i===1);
 const view=$('planeAtlas');
 view.querySelectorAll('[data-up="A1"]').forEach(g=>g.classList.toggle('broken',i===1));
 view.querySelector('.counter-A text').textContent=[256,192,0][i]+' active links to servers';
 view.querySelector('.counter-B text').textContent='256 active links to servers';
 view.querySelector('.reach text').textContent=['Every server reaches both planes','Every server loses two A links','Only plane B is available'][i];
 for (const label of view.querySelectorAll('.serverA text'))label.textContent=['A','A*','–'][i];
 view.scrollTop=0;view.scrollLeft=0;
 $('predict').textContent=lossText[i]+' Each leaf serves 64 links. '+[256,192,0][i]+' remain in A and 256 in B.';

});
$('outages').children[0].click();
const compact=document.createElement('div');
compact.className='compactAtlas';
$('atlas').append(compact);
function compactView(){
 const single=$('oneBox').getAttribute('aria-pressed')==='true';
 compact.innerHTML='<b class="whole">Scale-out / GPU Compute</b>'+
 ['A','B'].map((tag,j)=>'<div class="tile" data-net="'+(j+1)+'" style="color:'+(j?'#ffce7a':'#6ce7c6')+'"><b>Plane '+tag+'</b><i></i><i></i>Switches</div>').join('')+
 '<div class="whole">'+(single?'1 server · 8 scale-out NICs':'32 servers · 256 GPUs')+'<div class="unit">'+
 Array.from({length:single?8:32},(_,i)=>'<span>'+(single?i+1+'<br><small>A <em>B</em></small>':String(i+1).padStart(2,'0')+'<br><small>A <em>B</em></small>')+'</span>').join('')+'</div>Each '+(single?'adapter':'server')+' reaches A and B</div>'+
 '<div class="tile whole" data-net="5" style="color:#f4ecd6"><b>Scale-up · inside each server</b>8 GPUs · NVLink &amp; NVSwitch</div>'+
 '<div class="tile" data-net="3" style="color:#95c7ff"><b>Frontend</b>CPU Converged<i></i>'+(single?'BlueField-3<br>2 × 400G':'Clients &amp; storage')+'</div>'+
 '<div class="tile" data-net="4" style="color:#d6b2ff"><b>Out-of-band</b>Management<i></i>'+(single?'BMC port':'Hardware access')+'</div>';
}
$('oneBox').onclick=()=>showServer($('oneBox').getAttribute('aria-pressed')==='false');
showServer(false);
