// Fictional Hall 02 reimage jobs. Each snapshot has one receipt slot per host.
const jobs=[842,846,841,849,848,845,843,847]
const hosts=jobs.map((job,i)=>({host:i+24,job}))
export const noon=hosts.map(({host,job})=>({
  host,job,receipt:host===29?844:job,result:'PASS'
}))
export const update=noon.map(row=>row.host===29?{...row,receipt:row.job}:row)

export function gaps(rows){
  return hosts.filter(({host,job})=>{
    const matches=rows.filter(row=>row.host===host)
    return matches.length!==1 || matches[0].receipt!==job || matches[0].result!=='PASS'
  }).map(row=>row.host)
}

export function lostHours(minutes){
  return hosts.length*8*minutes/60
}
