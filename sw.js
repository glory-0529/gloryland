const cacheName='gloryland-static-1'
const root=self.registration.scope
const shell=new URL('./',root).href
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(cacheName)
 await c.add(new Request(shell,{cache:'reload'}))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const r=e.request
 if(r.method!=='GET'||!r.url.startsWith(root))return
 if(r.mode==='navigate'){
  e.respondWith((async()=>{
   const c=await caches.open(cacheName)
   try{
    const response=await fetch(r,{cache:'no-cache'})
    if(response.ok)await c.put(shell,response.clone()).catch(()=>{})
    return response
   }catch{return (await c.match(shell))||Response.error()}
  })())
 }else if(r.url.startsWith(root+'art/')){
  e.respondWith((async()=>{
   const c=await caches.open(cacheName),hit=await c.match(r)
   if(hit)return hit
   const result=await fetch(r)
   if(result.ok&&result.headers.get('content-type')?.startsWith('image/'))await c.put(r,result.clone()).catch(()=>{})
   return result
  })())
 }
})
