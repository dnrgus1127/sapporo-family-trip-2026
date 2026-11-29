(()=>{
  document.addEventListener('DOMContentLoaded',()=>{
    const controls=document.querySelector('.reading-controls');if(!controls)return;
    const status=document.createElement('span');status.className='offline-state';status.setAttribute('role','status');status.textContent='오프라인 저장 준비 중';controls.prepend(status);
    if(!('serviceWorker' in navigator)||!window.isSecureContext){status.textContent='오프라인 저장 지원 안 됨';return}
    let ready=false;
    const paint=()=>{status.textContent=ready?(navigator.onLine?'오프라인 저장 완료':'오프라인으로 보는 중'):(navigator.onLine?'오프라인 저장 중':'오프라인 저장 미완료');status.dataset.ready=String(ready)};
    const check=async()=>{try{const registration=await navigator.serviceWorker.ready;const worker=registration.active;if(!worker)return;const channel=new MessageChannel();const timer=setTimeout(()=>{channel.port1.close();paint()},5000);channel.port1.onmessage=e=>{clearTimeout(timer);ready=!!e.data?.ready;paint();channel.port1.close()};worker.postMessage({type:'CACHE_STATUS'},[channel.port2])}catch(e){paint()}};
    navigator.serviceWorker.register('./sw.js').then(()=>check()).catch(()=>{status.textContent='오프라인 저장 실패 · 연결 확인'});
    navigator.serviceWorker.addEventListener('controllerchange',check);navigator.serviceWorker.addEventListener('message',e=>{if(e.data?.type==='OFFLINE_READY')check()});window.addEventListener('online',()=>{paint();check()});window.addEventListener('offline',paint);
  });
})();
