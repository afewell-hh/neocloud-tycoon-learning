// Closed set of fictional command replays. Short IDs are unique within each ticket.
function record(name,createdUid,add,keep,undo){
 return {name,createdUid,add,keep,undo,undoOf:add,context:'vlab',ns:'default',query:name,
   owned:true,prune:true,attached:false,conflict:false,synced:true,revision:undo,revisionApplied:true,exit:0,liveUid:null,terminating:false}
}
const first=record('camera-lab','bc32-17','ac317ae','b891ff4','ea847c4')
export const desk=[
 {...first,revision:first.keep,revisionApplied:false,liveUid:first.createdUid},
 first,
 {...record('render-lab','da84-91','ce216ac','f711ace','acb5a91'),exit:1},
 {...record('batch-lab','f8bc-42','f17ac56','ff8913b','bb86125'),liveUid:'d2ad-77'},
 record('export-lab','c312-52','b691c07','e412f90','ce76190')
]
export function choose(t,id){
 return !!t.add && t.add===id && t.add!==t.keep && t.owned && !t.attached && !t.conflict
}
export function inspect(t){
 if(!choose(t,t.undoOf)||!t.undo||t.undo===t.add||t.undo===t.keep||!t.createdUid||!t.prune||t.context!=='vlab'||t.ns!=='default'||!t.name||t.query!==t.name)return 'stop'
 if(t.exit!==0)return 'read'
 if(t.liveUid!==null && t.liveUid!==t.createdUid)return 'stop'
 if(!t.synced||!t.revisionApplied||t.revision!==t.undo||t.terminating||t.liveUid!==null)return 'wait'
 return 'close'
}
export const actions=[
 ['close','Close the cleanup ticket only'],
 ['wait','Wait for reconciliation and check again'],
 ['stop','Stop and ask the owner about a different resource'],
 ['read','Repeat the failed read before deciding'],
 ['kite','Close both cleanup and Kite’s service ticket']
]
export function decide(t,id){
 const expected=inspect(t)
 const notes={
  wait:'The controller still shows '+t.revision+'. Wait for '+t.undo+' and recheck the VPC. Escalate if the change window expires.',
  read:'The request failed. There is no reliable answer about the VPC. Retry the read in the same context and escalate repeated failures.',
  stop:'The name matches but the UID changed from '+t.createdUid+' to '+t.liveUid+'. Leave this resource alone and ask the owner to reconcile the records.',
  close:'The revert '+t.undo+' undid '+t.add+'. Argo CD applied that revision and the named read confirmed absence. Close this cleanup.'
 }
 const hints={
  wait:'Compare the revision beside Synced with the revert ID. Is the original VPC still present?',
  read:'Check the exit code. Did the API answer the question?',
  stop:'Compare the original UID with the current UID. Does the name still refer to the same object?',
  close:'Check the revert, synced revision, scope and exit code together. What is left to verify for cleanup alone?'
 }
 return id===expected?{note:t.name+' · '+notes[expected]+' Kite’s upload ticket stays separate.',hint:''}:
  {note:'',hint:id==='kite'?'No worker used the rehearsal VPC. Which upload did these commands actually test?':hints[expected]}
}
