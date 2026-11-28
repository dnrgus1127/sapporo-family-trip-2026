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
    const places=[
      ['화이트 일루미네이션','오도리공원의 겨울 조명과 뮌헨 크리스마스 마켓. 1일차는 날씨에 따라 선택합니다.','https://www.sapporo.travel/ko/event/event-list/sapporo_white_illumination/'],
      ['TV타워','오도리공원 동쪽의 전망대. 비 오는 날 저녁 방문 계획입니다.','https://www.tv-tower.co.jp/pricetime.html/'],
      ['준페이','비에이 투어 중 점심 예약 완료. 식사 시각과 메뉴는 예약 내역을 확인하세요.','https://experiences.myrealtrip.com/products/3417852'],
      ['징기스칸','홋카이도식 양고기 구이. 식당과 4인 좌석은 아직 미예약입니다.','https://www.matsuo1956.jp/shop/susukino/'],
      ['두대불전 관람','마코마나이 타키노 묘원의 대불을 관람합니다. 겨울 개방 10:00–15:00.','https://www.takinoreien.com/'],
      ['오타루 운하','오타루의 창고와 운하를 따라 걷는 야경 산책 구간입니다.','https://otaru.gr.jp/'],
      ['오타루 오르골당 본관','메르헨 교차로의 오르골 전문점. 09:00 개점.','https://www.otaru-orgel.co.jp/shop'],
      ['돈키호테에서 기념품','오타루역 맞은편 매장. 21:00 폐점.','https://www.donki.com/en/store/shop_detail.php?shop_id=268'],
      ['메가 돈키호테 삿포로','다누키코지 본점. 24시간 영업으로 안내됩니다.','https://www.donki.com/store/shop_detail.php?shop_id=555'],
      ['스시 저녁','삿포로에서 스시 저녁을 먹을 계획입니다. 식당과 4인 좌석은 미예약입니다.','https://saikaku-tanukikoji.com/menu/'],
      ['오타루 일본식 저녁','오타루에서 정갈한 일본식 식사를 할 계획입니다. 식당은 미예약입니다.','https://otaru.gr.jp/']
    ];
    rows.flat().forEach(({row,activity})=>{
      const place=places.find(([key])=>activity.includes(key)); if(!place)return;
      const cell=row.cells[1],detail=document.createElement('details'),summary=document.createElement('summary');
      summary.textContent='장소 정보 보기'; detail.append(summary);
      const p=document.createElement('p');p.textContent=place[1];
      const a=document.createElement('a');a.href=place[2];a.textContent='공식 안내';a.target='_blank';a.rel='noopener';
      detail.append(p,a);cell.append(detail);
      const timeButton=document.createElement('button');
      timeButton.type='button';timeButton.className='time-detail-button';timeButton.textContent=row.cells[0].textContent.trim();
      timeButton.setAttribute('aria-label',timeButton.textContent+' 장소 정보 펼치기');
      timeButton.addEventListener('click',()=>{detail.open=!detail.open;timeButton.setAttribute('aria-expanded',String(detail.open))});
      timeButton.setAttribute('aria-expanded','false');row.cells[0].replaceChildren(timeButton);
    });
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
        const remaining=Math.max(0,Math.ceil((Date.parse('2026-11-30T07:45:00+09:00')-Date.now())/1000));
        const days=Math.floor(remaining/86400),hours=Math.floor(remaining%86400/3600),minutes=Math.floor(remaining%3600/60),seconds=remaining%60;
        now=`여행 시작까지 ${days}일 ${hours}시간 ${minutes}분 ${seconds}초 전`;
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
    render();setInterval(render,1000);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
  });
})();
