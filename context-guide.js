document.addEventListener('DOMContentLoaded',()=>{
  const toolbar=document.querySelector('.toolbar');if(!toolbar)return;
  const box=document.createElement('aside');box.className='context-guide';box.hidden=true;toolbar.after(box);
  const guide='삿포로_가족여행_입국_면세_가이드.html';
  function update(){
    const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));
    const date=`${p.year}-${p.month}-${p.day}`,m=+p.hour*60 + +p.minute;
    let item=null;
    if(Date.now()<Date.parse('2026-11-30T07:45:00+09:00'))item=['출발 전 · Visit Japan Web 등록','여권 4개와 입국 QR 준비',guide+'#visit'];
    else if(date==='2026-11-30'&&m<645)item=['김해공항 주차 현황','P1·P2·P3 공식 실시간 현황 보기','https://www.airport.co.kr/gimhae/index.do'];
    else if(date==='2026-11-30'&&m<830)item=['김해공항 출국 안내','체크인·수하물 위탁부터 면세점까지',guide+'#gimhae'];
    else if(date==='2026-11-30'&&m>=970&&m<1090)item=['일본 입국 안내','Visit Japan Web QR과 여권 준비',guide+'#visit'];
    else if(date==='2026-12-03'&&m>=840&&m<1030)item=['신치토세공항 · 출국과 면세','면세 확인과 수하물 위탁 순서',guide+'#airport'];
    const key=item?.[0]||'';if(box.dataset.current===key)return;
    box.dataset.current=key;box.replaceChildren();box.hidden=!item;
    if(item){const a=document.createElement('a'),b=document.createElement('b'),span=document.createElement('span');a.href=item[2];b.textContent=item[0];span.textContent=item[1]+' →';a.append(b,span);box.append(a)}
  }
  update();setInterval(update,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)update()});
});
