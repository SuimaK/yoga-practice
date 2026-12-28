function installAppUpdates(){
 if(!('serviceWorker'in navigator))return;
 let reloading=false,requested=false;
 const save=async()=>{pause();persist();if(typeof pauseGym==='function')pauseGym();if(typeof MarsStorage!=='undefined'){await MarsStorage.flush();if(MarsStorage.isBlocked())throw Error('Не удалось сохранить прогресс. Сначала скачай архив данных.')}};
 const show=registration=>{if(!registration.waiting)return;const el=document.querySelector('#updatebanner');el.innerHTML='<span>Доступно обновление приложения</span><button type="button" id="applyupdate">Обновить</button>';el.hidden=false;document.querySelector('#applyupdate').onclick=async()=>{const button=document.querySelector('#applyupdate');button.disabled=true;try{await save();requested=true;registration.waiting?.postMessage({type:'SKIP_WAITING'})}catch(error){button.disabled=false;toast(error.message)}}};
 navigator.serviceWorker.addEventListener('controllerchange',async()=>{if(reloading||!requested)return;reloading=true;try{await save();location.reload()}catch(error){reloading=false;toast(error.message)}});
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(registration=>{show(registration);registration.addEventListener('updatefound',()=>{const worker=registration.installing;worker?.addEventListener('statechange',()=>{if(worker.state==='installed'&&navigator.serviceWorker.controller)show(registration)})});window.addEventListener('pageshow',()=>registration.update().catch(()=>{}))}).catch(()=>{});
}
