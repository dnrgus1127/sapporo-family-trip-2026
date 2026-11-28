/* Japan-time marker for the written plan; operational times remain unverified. */
(() => {
  const dates = ['2026-11-30','2026-12-01','2026-12-02','2026-12-03'];
  const pattern = /^(\d{1,2}):(\d{2})(?:\s*[–-]\s*(\d{1,2}):(\d{2}))?/;
  function clock() {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
      timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit',
      hour:'2-digit',minute:'2-digit',hourCycle:'h23'
    }).formatToParts(new Date()).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));
    return {date:`${p.year}-${p.month}-${p.day}`,minutes:+p.hour*60 + +p.minute,label:`${p.hour}:${p.minute}`};
  }
  function read(day) {
    return [...day.querySelectorAll('.day-body > .table-wrap tbody tr')].flatMap(row=>{
      const c=row.querySelectorAll('td'), t=c[0]?.textContent.trim(), m=t?.match(pattern);
      return c.length<2||!m?[]:[{row,time:t,activity:c[1].textContent.trim(),
        start:+m[1]*60 + +m[2],end:m[3]?+m[3]*60 + +m[4]:null}];
    });
  }
  document.addEventListener('DOMContentLoaded',()=>{
    const days=dates.map((_,i)=>document.getElementById(`day${i+1}`));
    const toolbar=document.querySelector('.toolbar'), main=document.querySelector('main');
    if(days.some(x=>!x)||!toolbar||!main)return;
    const rows=days.map(read), status=document.createElement('div'), tabs=document.createElement('nav');
    status.className='live-status';status.setAttribute('aria-live','polite');status.setAttribute('aria-label','지금과 다음 일정');
    tabs.className='day-tabs';tabs.setAttribute('aria-label','날짜 선택');
    toolbar.after(status);main.prepend(tabs);
    let selected=-1,lastDate='';
    const buttons=dates.map((_,i)=>{
      const b=document.createElement('button');b.type='button';
      b.textContent=`${i+1}일차 · ${['11/30','12/1','12/2','12/3'][i]}`;
      b.addEventListener('click',()=>select(i,true));tabs.append(b);return b;
    });
    function select(i,scroll) {
      selected=i;
      days.forEach((d,n)=>{d.hidden=n!==i});
      buttons.forEach((b,n)=>{b.classList.toggle('active',n===i);b.setAttribute('aria-current',n===i?'date':'false')});
      if(scroll)tabs.scrollIntoView({behavior:'smooth',block:'start'});
      render();
    }
    function render() {
      const c=clock(),today=dates.indexOf(c.date);
      if(c.date!==lastDate){lastDate=c.date;select(today>=0?today:c.date<dates[0]?0:3,false);return}
      rows.flat().forEach(x=>x.row.classList.remove('is-current'));
      let heading=`일본 ${c.date.slice(5)} ${c.label}`,now='여행 전입니다.',next='다음: 11/30 첫 일정';
      const beforeStart=Date.now()<Date.parse('2026-11-30T07:45:00+09:00');
      if(beforeStart){
        const remaining=Math.max(0,Math.ceil((Date.parse('2026-11-30T07:45:00+09:00')-Date.now())/60000));
        const hours=Math.floor(remaining/60),minutes=remaining%60;
        now=`여행 시작까지 ${hours}시간 ${minutes}분 전`;
        next='11/30 07:45 대구 출발 목표 · 일본·한국 같은 시각';
      }
      if(today>=0&&!beforeStart){
        const entries=rows[today],n=entries.findIndex(x=>x.start>c.minutes);
        const active=entries[n<0?entries.length-1:n-1],upcoming=n<0?null:entries[n];
        heading=`${today+1}일차 · 일본 ${c.label}`;
        if(active&&c.minutes>=active.start&&(active.end===null||c.minutes<active.end)){
          now=`지금(계획): ${active.time} ${active.activity}`;
          if(selected===today)active.row.classList.add('is-current');
        }else if(active&&!upcoming){now='오늘 계획된 일정이 끝났습니다.'}
        else{now='현재는 이동·대기 또는 일정 전 시간입니다.'}
        next=upcoming?`다음: ${upcoming.time} ${upcoming.activity}`:'다음 일정 없음';
      }else if(c.date>dates[3]){now='여행 일정이 종료됐습니다.';next='다음 일정 없음'}
      const strong=document.createElement('strong'),span=document.createElement('span'),small=document.createElement('small'),em=document.createElement('em');
      strong.textContent=heading;span.textContent=now;small.textContent=next;
      em.textContent=today>=0&&selected!==today?`${selected+1}일차를 보는 중 · 현재 일정은 ${today+1}일차`:'표의 시각은 계획입니다. 실제 운행은 현장에서 확인하세요.';
      status.replaceChildren(strong,span,small,em);
    }
    render();setInterval(render,30000);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
  });
})();
