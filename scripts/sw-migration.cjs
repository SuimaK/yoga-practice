module.exports=String.raw`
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
`;
