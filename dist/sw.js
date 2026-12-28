// Generated from resource content and worker source hashes.
const CACHE='yoga-99b26ce325bd705d';const RESOURCES=["./","./app.js","./apple-touch-icon.png","./boot.js","./config.js","./content-core.js","./content-ui.js","./data.js","./engine.js","./favicon-32.png","./favicon.ico","./gym-core.js","./gym-pack.schema.json","./gym.js","./history-store.js","./icon-192.png","./icon-512.png","./index.html","./manifest.webmanifest","./mars-archive.schema.json","./mars-core.js","./mars.js","./poses.js","./repair.css","./repair.html","./repair.js","./routine.js","./speech.js","./storage.js","./style.css","./timer.js","./updates.js","./yoga-pack.schema.json"];

// Upgrade only: move legacy cached content into the device's private database.
// A fresh installation has no legacy cache and receives no program content.
async function migrateLegacyContent(){
 const names=(await caches.keys()).filter(n=>n!==CACHE&&(n.startsWith('yoga-')||n.startsWith('yoga27-')));
 for(const name of names){const cache=await caches.open(name),root=new URL('./',self.location.href);const response=await cache.match(new URL('routines/ashtanga/routines.json',root).href);if(!response)continue;
 const routines=await response.json();if(!routines||typeof routines!=='object'||!Object.values(routines).every(r=>r&&Array.isArray(r.exercises)&&r.assets))continue;
 const media={};for(const routine of Object.values(routines))for(const asset of Object.values(routine.assets)){if(!asset.path||asset.path.includes('..')||asset.path.includes(':')||asset.path.startsWith('/'))throw Error('Legacy media path invalid');if(media[asset.path])continue;const found=await cache.match(new URL('routines/ashtanga/'+asset.path,root).href);if(!found)throw Error('Legacy media missing; keep previous installation');const bytes=new Uint8Array(await found.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));const type=asset.path.endsWith('.webp')?'image/webp':asset.path.endsWith('.png')?'image/png':'image/jpeg';media[asset.path]='data:'+type+';base64,'+btoa(binary)}
 const pdf=await cache.match(new URL('program.pdf',root).href);if(pdf){const bytes=new Uint8Array(await pdf.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));media['program.pdf']='data:application/pdf;base64,'+btoa(binary)}
 const db=await new Promise((resolve,reject)=>{const req=indexedDB.open('yoga27-mars',1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('records'))req.result.createObjectStore('records',{keyPath:'key'})};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('Close previous app tab to preserve local content'))});
 try{await new Promise((resolve,reject)=>{const tx=db.transaction('records','readwrite'),store=tx.objectStore('records'),request=store.get('yogaPacks');request.onsuccess=()=>{if(!request.result?.value?.length){const pack={format:'mars.private.yoga-pack',schemaVersion:'1.0.0',privateOnly:true,id:'yoga-personal',version:1,routines,media};store.put({key:'yogaPacks',value:[pack]});store.put({key:'contentUpgradeBackup',value:{at:new Date().toISOString(),pack}})}};tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Legacy content backup failed'))})}finally{db.close()}return;
 }
}


const APP_ROOT=new URL('./',self.location.href);
const STATIC_PATHS=new Set(RESOURCES.map(p=>new URL(p,APP_ROOT).pathname));
const SHELL_PATH=new URL('index.html',APP_ROOT).pathname;
const MIGRATION_KEY=new URL('__mars_cache_migration__',APP_ROOT).href;
function shellPath(path){return path===APP_ROOT.pathname||path===SHELL_PATH}
function expectedMarker(path){return shellPath(path)?'name="mars-shell"':path===new URL('repair.html',APP_ROOT).pathname?'name="mars-repair"':null}
function cacheKey(path){return new URL(shellPath(path)?'index.html':path,APP_ROOT).href}
async function safeCacheResponse(response,path){
 if(!response||!response.ok||response.type==='opaque'||response.type==='opaqueredirect')throw Error('Uncacheable response');
 if(response.url){const final=new URL(response.url);if(final.origin!==self.location.origin||final.pathname!==path&&!(shellPath(path)&&shellPath(final.pathname)))throw Error('Authentication or unexpected resource redirect')}
 const marker=expectedMarker(path),headers=new Headers(response.headers),type=headers.get('content-type')||'',body=await response.arrayBuffer();
 if(marker){const text=new TextDecoder().decode(body);if(!type.toLowerCase().includes('text/html')||!text.includes(marker))throw Error('Not the application document')}
 else if(type.toLowerCase().includes('text/html'))throw Error('HTML cannot replace an application asset');
 for(const name of ['content-encoding','content-length','location'])headers.delete(name);
 // A new Response removes fetch URL/redirect metadata that Safari rejects on navigation.
 return new Response(body,{status:response.status,statusText:response.statusText,headers});
}
async function cachedResponse(cache,path){const key=cacheKey(path),response=await cache.match(key);if(!response)return null;try{return await safeCacheResponse(response,path)}catch{await cache.delete(key);return null}}
self.addEventListener('install',event=>{event.waitUntil((async()=>{const cache=await caches.open(CACHE);for(const resource of RESOURCES){const url=new URL(resource,APP_ROOT),response=await fetch(new Request(url.href,{cache:'reload',credentials:'same-origin',redirect:'follow'}));await cache.put(cacheKey(url.pathname),await safeCacheResponse(response,url.pathname))}let keepLegacy=false;try{await migrateLegacyContent()}catch{keepLegacy=true}await cache.put(MIGRATION_KEY,new Response(JSON.stringify({keepLegacy}),{headers:{'content-type':'application/json'}}))})())});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{const cache=await caches.open(CACHE),status=await cache.match(MIGRATION_KEY);let keepLegacy=true;try{keepLegacy=(await status.json()).keepLegacy!==false}catch{}if(!keepLegacy)await Promise.all((await caches.keys()).filter(key=>key!==CACHE&&(key.startsWith('yoga-')||key.startsWith('yoga27-'))).map(key=>caches.delete(key)));await self.clients.claim()})())});
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')self.skipWaiting();if(event.data?.type==='MARS_WORKER_INFO')event.ports?.[0]?.postMessage({version:'0.4.1',safeNavigation:true})});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);if(request.method!=='GET'||url.origin!==self.location.origin)return;
 const navigation=request.mode==='navigate'&&shellPath(url.pathname);
 // Let the browser own sign-in/callback routes and all routes outside the static application.
 if(!navigation&&!STATIC_PATHS.has(url.pathname))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE);
  if(navigation){try{const response=await fetch(request);if(response.type==='opaqueredirect')return response;if(response.ok){try{const clean=await safeCacheResponse(response.clone(),url.pathname);await cache.put(cacheKey(url.pathname),clean.clone());return clean}catch{}}if(response.redirected&&response.url)return Response.redirect(response.url,302);if(response.status>=500){const saved=await cachedResponse(cache,url.pathname);if(saved)return saved}return response}catch(error){const saved=await cachedResponse(cache,url.pathname);if(saved)return saved;throw error}}
  const saved=await cachedResponse(cache,url.pathname);if(saved)return saved;
  const response=await fetch(request);try{const clean=await safeCacheResponse(response.clone(),url.pathname);await cache.put(cacheKey(url.pathname),clean.clone());return clean}catch{return response}
 })());
});
