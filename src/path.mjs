import catalog from './catalog.json' with {type:'json'}

// The Tycoon growth preview reads these same four edition-specific flags.
// A practice result is reusable. A handoff still needs a choice on the path.
const practice=id=>'nct.studio.practice.v'+catalog.find(e=>e.id===id).edition+'.'+id
export const keys={
  connection:practice('connection'),
  handover:'nct.studio.path.v1.handover',
  shift:practice('shift'),
  kite:'nct.studio.path.v1.kite'
}
export function nextStep(read){
  return Object.keys(keys).find(step=>read(keys[step])!=='yes') ?? 'growth'
}
