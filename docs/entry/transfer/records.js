// Each file is a separate possible shift. Only the request ID varies between
// the two observers' identifiers. They share the assigned scope and UTC time.
const shifts = [
  {
    tenant:'Kite', network:'kite-practice', worker:'04', service:'03',
    guest:'guest-2', target:'model', address:'10.10.10.20:8443/ready',
    files:[{time:'09:12:06', request:'Q17', event:'Q16'}]
  },
  {
    tenant:'Lark', network:'lark-blue', worker:'09', service:'10',
    guest:'guest-6', target:'catalog', address:'10.31.10.24:9443/status',
    files:[
      {time:'13:02:14', request:'L52', event:'L51'},
      {time:'13:07:51', request:'L86', event:'L86'},
      {time:'13:09:42', request:'L97', event:'L97', exposed:true}
    ]
  },
  {
    tenant:'Oriole', network:'oriole-west', worker:'12', service:'11',
    guest:'guest-8', target:'archive', address:'10.44.10.21:8443/health',
    files:[
      {time:'15:53:07', request:'A60', event:'A60'},
      {time:'15:45:12', request:'A24', event:'A25'},
      {time:'15:57:34', request:'A83', event:'A83', workerTimeout:true}
    ]
  }
]

function attachments({network, worker, service}) {
  const excerpt = (host, leaf, subnet) => `kind: VPCAttachment
spec:
  connection:
    server-${host}--unbundled--leaf-${leaf}
  subnet: ${network}/${subnet}`
  const rows = [excerpt(service,'01','service'), excerpt(worker,'02','workers')]
  return (worker === '09' ? rows.reverse() : rows).join('\n---\n')
}

function answer(file) {
  if (file.exposed) return 'outside'
  if (file.workerTimeout) return 'worker'
  return file.request === file.event ? 'pass' : 'seek'
}
