// Run with Node 20+. Only public portfolio assets are served over HTTP.
const http = require('node:http')
const fs = require('node:fs')
const {resolve,join,extname,sep}=require('node:path')
const {homedir}=require('node:os')
const {services}=require('./content.cjs')
const root=resolve(__dirname,'..')
const inbox=resolve(process.env.INQUIRY_DIR||join(process.env.LOCALAPPDATA||homedir(),'PortfolioPreview','inbox'))
if(inbox.toLowerCase().startsWith(root.toLowerCase()))throw Error('Keep inquiries outside the public site')
const port=Number(process.env.PORT||43117)
const host='127.0.0.1'
const local='http://'+host+':'+port
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2','.pdf':'application/pdf','.mp4':'video/mp4'}
const counts=new Map()
function reply(res,status){
  res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'})
  res.end(JSON.stringify({ok:status===201}))
}
async function inquiry(req,res){
  const origin=req.headers.origin
  if(origin!==local&&origin!=='http://localhost:'+port&&(!process.env.INQUIRY_ORIGIN||origin!==process.env.INQUIRY_ORIGIN))return reply(res,403)
  res.setHeader('Access-Control-Allow-Origin',origin)
  res.setHeader('Access-Control-Allow-Methods','POST')
  res.setHeader('Access-Control-Allow-Headers','Content-Type')
  res.setHeader('Vary','Origin')
  if(req.method==='OPTIONS'){res.writeHead(204);return res.end()}
  if(req.method!=='POST')return reply(res,405)
  if(req.headers['content-type']?.split(';')[0]!=='application/json')return reply(res,415)
  const parts=[]
  let size=0
  for await(const chunk of req){
    size+=chunk.length
    if(size>12288)return reply(res,413)
    parts.push(chunk)
  }
  let data
  try{data=JSON.parse(Buffer.concat(parts).toString('utf8'))}catch{return reply(res,400)}
  const {name,email,type,message}=data||{}
  if(![name,email,type,message].every(f=>typeof f==='string'&&f.trim().length>0)||
    name.length>80||email.length>254||message.length>1200||/[\r\n]/.test(name)||
    !/^[^\s@]+@[^\s@]+$/.test(email)||![...services.map(s=>s[0]),'Something else'].includes(type))return reply(res,422)
  const now=Date.now()
  const ip=req.socket.remoteAddress
  const recent=(counts.get(ip)||[]).filter(t=>now-t<60000)
  if(recent.length>=8)return reply(res,429)
  counts.set(ip,[...recent,now])
  await fs.promises.mkdir(inbox,{recursive:true,mode:0o700})
  const record={received:new Date(now).toISOString(),name:name.trim(),email,type,message:message.trim()}
  await fs.promises.appendFile(join(inbox,'inquiries.jsonl'),JSON.stringify(record)+'\n',{mode:0o600})
  reply(res,201)
}
http.createServer((req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff')
  const path=new URL(req.url,local).pathname
  if(path==='/api/inquiries')return inquiry(req,res).catch(()=>reply(res,500))
  if(!['GET','HEAD'].includes(req.method))return reply(res,405)
  const file=path==='/'?'index.html':path.slice(1)
  if(!/^(?:[a-z-]+\.html|work\/[a-z-]+\.html|style\.css|portfolio\.js|Syed-Usman-Shah-CV\.pdf|assets\/(?:[\w-]+\/)*[\w.-]+)$/.test(file))return reply(res,404)
  const mime=types[extname(file)]
  const target=resolve(root,file)
  const info=fs.statSync(target,{throwIfNoEntry:false})
  if(!mime||!target.startsWith(root+sep)||!info?.isFile())return reply(res,404)
  const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'')
  const start=range?Number(range[1]):0
  const end=range?.[2]?Math.min(Number(range[2]),info.size-1):info.size-1
  if(start>end)return reply(res,416)
  if(range)res.setHeader('Content-Range',`bytes ${start}-${end}/${info.size}`)
  res.writeHead(range?206:200,{'Content-Type':mime,'Content-Length':end-start+1,'Accept-Ranges':'bytes','Cache-Control':'no-cache'})
  if(req.method==='HEAD')return res.end()
  const stream=fs.createReadStream(target,{start,end})
  stream.on('error',()=>res.destroy())
  res.on('close',()=>stream.destroy())
  stream.pipe(res)
}).listen(port,host,()=>console.log('Portfolio preview',local,'Private inbox',inbox))
