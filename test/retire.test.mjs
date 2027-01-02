import test from 'node:test'
import assert from 'node:assert/strict'
import {inventory,plan,checks,judge} from '../src/retire.mjs'
const selected=['server-05-worker-nodes','server-01-web-servers']
const approve=(changes={})=>plan({targets:selected,backup:true,records:inventory,context:'vlab',namespace:'default',...changes})
test('Confirm exact authorized attachment records and local backup before any change',()=>{
 assert.equal(approve(),'ready')
 for(const patch of [{context:'other'},{namespace:'other'},{backup:false},{records:[]},{targets:[...selected,selected[1]]},{targets:[selected[0]]},{targets:[selected[0],inventory[1].name]},{records:[...inventory,{...inventory[0],name:'late-server'}]},{records:inventory.map(r=>({...r,connection:'other'}))}])assert.notEqual(approve(patch),'ready')
})
test('The switch decision changes with the phase, identity and evidence',()=>{
 assert.deepEqual(checks.map(judge),['wait','retire','stop','close'])
 const before=checks[1],after=checks[3]
 assert.equal(judge({...before,rows:after.rows}),'retire')
 assert.equal(judge({...after,rows:before.rows}),'wait')
 for(const t of [before,after]){
  for(const patch of [{refs:1},{readOK:false},{rows:[]},{rows:[...t.rows,t.rows[0]]},{rows:t.rows.slice(1)},{present:!t.present},{phase:'other'}])assert.equal(judge({...t,...patch}),'stop')
  for(const update of [{name:'leaf-05'},{name:'leaf-01'},{desired:null,applied:null},{desired:0,applied:0},{attached:true},{applied:1},{vpc:null}]){
   const rows=t.rows.map((r,i)=>i===3?{...r,...update}:r)
   assert.notEqual(judge({...t,rows}),judge(t))
  }
 }
 assert.equal(judge({...checks[0],elapsed:600}),'stop')
})
test('The scoped API read has to confirm absence of both names as well as zero subnet references',()=>{
 for(const step of checks){
  for(const absent of [undefined,[],selected.slice(0,1),[selected[0],selected[0]],[...selected,'another']]){
   assert.equal(judge({...step,absent}),'stop')
  }
  assert.equal(judge({...step,absent:selected}),judge(step))
 }
})
