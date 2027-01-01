// Independent replays of the same booking. Times are on one day in UTC.
export const histories=[
  {
    id:'late',
    report:{ready_at:'12:30',service_from:'12:30',received_at:'12:30'},
    title:'Service began at 12:30 UTC',
    note:'After the clearance hold, the crew handed over all eight hosts at 12:30. Aster accepted service then. The first half hour of the booking was lost.'
  },
  {
    id:'noon',
    report:{ready_at:'12:00',service_from:'12:00',continuous_to:'12:30',received_at:'12:30'},
    title:'Service began at noon UTC',
    note:'Aster accepted all eight hosts at noon and had uninterrupted service through 12:30. Only the report was late. Aster received the full first half hour.'
  },
  {
    id:'unknown',
    report:{ready_at:'12:00',received_at:'12:30'},
    title:'Service start unverified',
    note:'The crew had all eight hosts ready at noon. Ask for Aster’s accepted start time and a record of any interruptions through 12:30. Leave the first half hour unresolved.'
  }
]

export function handoffHint(report,source,decision){
  if(source==='receipt')return 'received_at records when the report reached you. What evidence comes from Aster, even if the times happen to match?'
  if(source==='ready')return 'ready_at covers the crew’s work. A customer can accept service later. Look for the handover time or a gap in the evidence.'
  if(!report.service_from){
    if(source!=='missing')return 'Check the report itself. Is there a service_from entry for Aster?'
    if(decision!=='unknown')return 'Without a confirmed start, neither a delay nor an on-time handover is established. What would you ask for?'
    return ''
  }
  if(source!=='service')return 'Aster’s acceptance is in the report. Find the field that records it.'
  if(decision==='unknown')return 'Aster confirmed a start for this whole group. Use that record to give the CEO a time.'
  if(decision==='noon' && report.service_from==='12:00')return ''
  if(decision==='late' && report.service_from==='12:30')return ''
  return 'Read service_from again. The booking time and the arrival of the report can both differ from the actual start.'
}
