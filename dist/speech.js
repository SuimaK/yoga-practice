// SpeechSynthesis uses the phone's selected audio output; the web API cannot force a speaker.
function createVoiceCoach({getRate=()=>1,isEnabled=()=>true,onIssue=()=>{}}={}){
 const synth=window.speechSynthesis;
 let generation=0,utterance=null,startTimer=null,retryTimer=null,state='idle';
 const available=()=>!!synth&&typeof SpeechSynthesisUtterance==='function';
 function clearTimers(){if(startTimer!==null)clearTimeout(startTimer);if(retryTimer!==null)clearTimeout(retryTimer);startTimer=retryTimer=null}
 function reset(){generation++;clearTimers();utterance=null;state='idle';if(synth){try{synth.cancel();synth.resume()}catch{}}}
 function blocked(message){clearTimers();utterance=null;state='blocked';onIssue(message||'Озвучивание не запустилось. Нажми «Восстановить звук» и проверь аудиовыход телефона.')}
 function start(request,text,attempt){
  if(request!==generation)return;
  if(document.visibilityState==='hidden'){reset();return}
  // Retain a strong reference: mobile engines can lose an unreferenced utterance.
  const u=new SpeechSynthesisUtterance(text);utterance=u;
  u.lang='ru-RU';u.rate=Math.min(1.5,Math.max(.7,Number(getRate())||1));u.volume=1;u.pitch=1;
  try{const russian=synth.getVoices().filter(v=>v.lang.toLowerCase().startsWith('ru'));const selected=russian.find(v=>v.localService)||russian.find(v=>v.default)||russian[0];if(selected)u.voice=selected}catch{}
  const current=()=>request===generation&&utterance===u;
  function retry(error){
   if(!current())return;clearTimers();
   if(error==='not-allowed'){blocked('Телефон заблокировал озвучивание. Нажми «Восстановить звук», чтобы запустить его заново.');return}
   if(document.visibilityState==='hidden'){reset();return}
   if(attempt>=1){blocked();return}
   utterance=null;state='recovering';try{synth.cancel();synth.resume()}catch{}
   retryTimer=setTimeout(()=>{retryTimer=null;if(request===generation)start(request,text,attempt+1)},100);
  }
  u.onstart=()=>{if(!current())return;if(startTimer!==null)clearTimeout(startTimer);startTimer=null;state='speaking'};
  u.onend=()=>{if(!current())return;clearTimers();utterance=null;state='idle'};
  u.onerror=e=>retry(e.error);
  state=attempt?'recovering':'starting';
  startTimer=setTimeout(()=>retry('start-timeout'),4000);
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
  try{synth.resume();synth.speak(u)}catch{retry('synthesis-failed')}
 }
 function speak(text,{force=false}={}){
  if(!force&&!isEnabled())return;
  reset();if(!available()){blocked('Голос недоступен в этом браузере. Текстовые подсказки остаются на экране.');return}
  const phrase=String(text||'').trim();if(!phrase)return;
  start(generation,phrase.slice(0,800),0);
 }
 function recover(text){speak(text||'Проверка звука. Голосовые подсказки включены.',{force:true})}
 function deviceChanged(){reset();if(isEnabled())onIssue('Аудиоустройство изменилось. Если голос пропал, нажми «Восстановить звук».')}
 navigator.mediaDevices?.addEventListener?.('devicechange',deviceChanged);
 return {speak,stop:reset,recover,getState:()=>state};
}
