import { createReadStream, existsSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const root=process.cwd(),types={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8"},hits=new Map();
const send=(res,status,payload)=>{res.writeHead(status,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"});res.end(JSON.stringify(payload))};
const read=req=>new Promise((ok,bad)=>{let body='';req.on('data',c=>{body+=c;if(body.length>30000){bad(Error('Request too large'));req.destroy()}});req.on('end',()=>ok(body))});
createServer(async(req,res)=>{
  if(req.url==='/api/ai'&&req.method==='POST'){
    const ip=req.socket.remoteAddress||'unknown',now=Date.now(),recent=(hits.get(ip)||[]).filter(t=>now-t<60000);
    if(recent.length>=10)return send(res,429,{error:'Rate limit reached. Please wait a minute.'});hits.set(ip,[...recent,now]);
    if(!process.env.OPENAI_API_KEY)return send(res,503,{error:'AI is not configured. Set OPENAI_API_KEY on the server.'});
    try{
      const data=JSON.parse(await read(req)),message=String(data.message||'').trim();
      if(!message||message.length>4000)return send(res,400,{error:'A message of up to 4,000 characters is required.'});
      const system='You are ASCEND, a careful personal development assistant for a teen. Give practical, age-appropriate guidance about routines, grooming, skincare, style, and wellness. Never rate attractiveness, facial features, or body proportions; focus on controllable styling and habits. Avoid diagnosing, prescription medication, hormones, dangerous supplements, restrictive eating, overtraining, and extreme appearance changes. For skincare concerns, advise professional support where appropriate. Organize recommendations as high, medium, and low priority when useful. Be concise.';
      const consent=data.context?`User preferences (only shared with consent): ${JSON.stringify(data.context).slice(0,6000)}`:'No saved preferences were shared.';
      const upstream=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{Authorization:`Bearer ${process.env.OPENAI_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({model:process.env.OPENAI_MODEL||'gpt-4.1-mini',messages:[{role:'system',content:system},{role:'system',content:consent},{role:'user',content:message}],max_tokens:700})});
      const result=await upstream.json();if(!upstream.ok)throw Error(result.error?.message||'Provider request failed');
      return send(res,200,{reply:result.choices?.[0]?.message?.content||'No response received.'});
    }catch(e){return send(res,502,{error:e.message||'AI provider unavailable'})}
  }
  const path=decodeURIComponent((req.url||'/').split('?')[0]),name=path==='/'?'index.html':path.replace(/^\/+/,''),file=normalize(join(root,name));
  if(!file.startsWith(root)||!existsSync(file)){res.writeHead(404);return res.end('Not found')}
  res.writeHead(200,{"Content-Type":types[extname(file)]||'application/octet-stream'});createReadStream(file).pipe(res);
}).listen(process.env.PORT||4173,()=>console.log('ASCEND running at http://localhost:4173'));
