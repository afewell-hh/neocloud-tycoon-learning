import test from 'node:test'
import assert from 'node:assert/strict'
import {desk,inspect,decide,choose} from '../src/rollback.mjs'
test('Use the diff and ownership even when HEAD changes',()=>{
 for(const t of desk){
  assert.equal(choose(t,t.add),true)
  for(const pick of [t.keep,t.undo,'',undefined])assert.equal(choose(t,pick),false)
 }
})
test('An old sync, successful cleanup, failed lookup and a replacement demand different decisions',()=>{
 assert.deepEqual(desk.map(inspect),['wait','close','read','stop','close'])
 for(const t of desk){
  for(const action of ['wait','read','close','stop','kite','']){
   const r=decide(t,action)
   assert.equal(!!r.note,action===inspect(t))
   if(r.note)assert.match(r.note,/Kite.*separate/)
   else assert.ok(r.hint)
  }
 }
})
test('Blank stdout alone cannot pass. Scope, revision, successful query and original object all matter',()=>{
 const pass=desk[1]
 for(const [key,value] of Object.entries({context:'prod',ns:'other',query:'other',owned:false,prune:false,createdUid:'',undoOf:pass.keep,attached:true,conflict:true,synced:false,revision:pass.keep,revisionApplied:false,exit:1,liveUid:pass.createdUid,terminating:true})){
  assert.notEqual(inspect({...pass,[key]:value}),'close',key)
 }
 assert.equal(inspect({...pass,exit:1}),'read')
 assert.equal(inspect({...pass,liveUid:'new'}),'stop')
 assert.equal(inspect({...pass,revision:pass.keep}),'wait')
})
test('Every VPC name fits the archived Hedgehog training profile',()=>{
 for(const {name} of desk){
  assert.match(name,/^[a-z][a-z0-9-]*[a-z0-9]$/)
  assert.ok(name.length<=11,name)
 }
})
test('The displayed revert must be distinct from the addition and the retained change',()=>{
 for(const t of desk){
  assert.equal(new Set([t.add,t.keep,t.undo]).size,3)
  for(const undo of [t.add,t.keep])assert.equal(inspect({...t,undo,revision:undo}),'stop')
 }
})
