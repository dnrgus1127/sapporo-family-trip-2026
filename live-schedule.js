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
    const tourPhoto='trip-assets/biei-course.jpg';
    const morePlaces=[
      ['스나가와 하이웨이','투어 첫 휴게소. 약 20분 휴식.'],
      ['패치워크 로드','비에이의 설경을 버스 차창으로 감상합니다.'],
      ['비에이역·준페이','비에이 마을에서 자유 점심. 준페이 예약 완료.'],
      ['크리스마스 트리','설원 위 외로운 나무를 보는 사진 명소.'],
      ['탁진관','자작나무 숲과 사진 갤러리 주변을 방문합니다.'],
      ['사계채의 언덕','겨울 설경과 눈썰매 체험을 즐길 수 있는 곳.'],
      ['흰수염 폭포','푸른 비에이강으로 떨어지는 폭포.']
    ];
    morePlaces.forEach(([key,desc],i)=>places.unshift([key,desc,'https://experiences.myrealtrip.com/products/3417852',tourPhoto,[405,475,545,615,685,755,825][i]]));
    const images={
      '화이트 일루미네이션':['https://sapporotravel.s3-ap-northeast-1.amazonaws.com/st/ph/img/1e8e3f954a9bc448fbfc30506b92091f-preview.jpg','삿포로 관광 사진 라이브러리','https://www.sapporo.travel/sightseeing.photolibrary/area/area01/5478/'],
      '오타루 운하':['https://www.visit-hokkaido.jp/lsc/upfile/spot/0001/0040/10040_4_l.jpg','홋카이도 공식 관광 사이트','https://www.visit-hokkaido.jp/tw/spot/detail_10040.html'],
      'TV타워':['https://www.sapporo.travel/cms/wp-content/uploads/2024/01/20150828010-scaled.jpg','삿포로 관광협회','https://www.sapporo.travel/en/night-view-guide/spot/tvtower/'],
      '두대불전 관람':['https://magazine.sapporo.travel/uploads/2025/03/4.jpg','삿포로 관광 웹매거진 · 여름 촬영','https://magazine.sapporo.travel/article/scenery/'],
      '오타루 오르골당 본관':['https://japanshopping.org/assets/wpuploads/2017/08/041c8e89b678b46731ac2144bc87c2e7-920x596.jpg','Japan Shopping Now','https://japanshopping.org/search/shopping_articles/detail/21342'],
      '메가 돈키호테 삿포로':['https://prtimes.jp/i/19436/223/resize/d19436-223-460527-1.jpg','운영사 매장 소개','https://prtimes.jp/main/html/rd/p/000000223.000019436.html'],
      '징기스칸':['https://www.matsuo1956.jp/shop/susukino/img/visual02.jpg','마쓰오 징기스칸 공식 · 후보','https://www.matsuo1956.jp/shop/susukino/'],
      '스시 저녁':['https://ximg.retty.me/resize/s600x600/q80/das/-/retty/img_repo/2l/01/30364398.jpg','Retty 사이카쿠 방문 사진 · 후보','https://retty.me/area/PRE01/ARE164/SUB43804/100001558930/53510051/']
      ,'크리스마스 트리':['https://daichi-trip.com/wp-content/uploads/2023/01/IMG_6810-1536x1024.jpg','HOKKAIDO LOG · 촬영 시점 계절 차이','https://daichi-trip.com/christmastree/']
      ,'흰수염 폭포':['https://images.pexels.com/photos/31110867/pexels-photo-31110867.jpeg?auto=compress&cs=tinysrgb&w=1260','사진: 禮湘 石 · Pexels','https://www.pexels.com/photo/frozen-shirahige-waterfall-in-biei-hokkaido-winter-31110867/']
      ,'스나가와 하이웨이':['https://sunagawa-kankou.com/kankou/images/917721950737430dab844fd9714f118c.jpg','스나가와 관광협회 · 계절 사진','https://sunagawa-kankou.com/kankokyokai/2758/']
      ,'패치워크 로드':['https://sawayan1980.up.seesaa.net/image/20200227080759276.jpg','일본 여행기 · 겨울 사진','https://resshatabi.com/article/%E5%86%AC%E3%81%AE%E7%BE%8E%E7%91%9B-%E3%83%91%E3%83%83%E3%83%81%E3%83%AF%E3%83%BC%E3%82%AF%E3%81%AE%E8%B7%AF%E3%82%92%E5%BE%92%E6%AD%A9%E3%81%A7%E3%82%81%E3%81%90%E3%82%8B%E6%97%85%E3%80%80-6']
      ,'비에이역·준페이':['https://www.visit-hokkaido.jp/lsc/upfile/courseDetail/0000/0393/393_1_l.jpg','홋카이도 공식 관광 · 비에이역','https://www.visit-hokkaido.jp/en/plan/detail_21.html']
      ,'탁진관':['https://ak-d.tripcdn.com/images/1mi44224x97psbfwk99A0.jpg?proc=source%2Ftrip','Trip.com 방문 사진 · 겨울','https://sa.trip.com/moments/detail/biei-14559-137061157?locale=en-SA']
      ,'사계채의 언덕':['https://pimg.1px.tw/weiyingliao/1704353629-4289873993-g.jpg','방문 여행기 · 겨울','https://weiyingliao.pixnet.net/blog/posts/7122233031']
    };
    rows.flat().forEach(({row,activity})=>{
      const place=places.find(([key])=>activity.includes(key)); if(!place)return;
      const cell=row.cells[1],detail=document.createElement('details'),summary=document.createElement('summary');
      summary.textContent='상세'; detail.append(summary);
      const p=document.createElement('p');p.textContent=place[1];
      const a=document.createElement('a');a.href=place[2];a.textContent='공식 안내';a.target='_blank';a.rel='noopener';
      const photo=images[place[0]]||(place[3]?[place[3],'사용자 제공 투어 안내',place[2]]:null);
      if(photo){const fig=document.createElement('figure'),cap=document.createElement('figcaption'),src=document.createElement('a');let img;const tourCrop=()=>{const v=document.createElement('div');v.className='tour-photo';v.setAttribute('role','img');v.setAttribute('aria-label',place[0]+' 투어 안내 사진');v.style.backgroundImage=`url("${tourPhoto}")`;v.style.backgroundPosition=`35% ${(place[4]/1220*100).toFixed(2)}%`;return v};if(place[4]&&!images[place[0]])img=tourCrop();else{img=document.createElement('img');img.alt=place[0]+' 안내 사진';img.loading='lazy';img.addEventListener('error',()=>{if(place[4]){img.replaceWith(tourCrop());src.textContent='사용자 제공 투어 안내';src.href=place[2]}else{img.remove();src.textContent='사진 원본에서 보기'}});img.src=photo[0]}src.href=photo[2];src.textContent=photo[1];src.target='_blank';src.rel='noopener';cap.append('사진: ',src);fig.append(img,cap);detail.append(fig)}
      detail.append(p,a);cell.append(detail);
      row.classList.add('place-row');row.tabIndex=0;row.setAttribute('role','button');row.setAttribute('aria-expanded','false');row.setAttribute('aria-label',activity+' 상세 펼치기');
      const hint=document.createElement('span');hint.className='place-hint';hint.setAttribute('aria-hidden','true');hint.innerHTML=photo?'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="9" r="1.5"/><path d="m5 18 5-5 3 3 2-2 4 4"/></svg>':'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 10v6M12 7h.01"/></svg>';cell.insertBefore(hint,detail);
      const toggle=()=>{detail.open=!detail.open;row.setAttribute('aria-expanded',String(detail.open))};
      row.addEventListener('click',e=>{if(!e.target.closest('a,details,button'))toggle()});
      row.addEventListener('keydown',e=>{if(e.target===row&&(e.key==='Enter'||e.key===' ')){e.preventDefault();toggle()}});
      detail.addEventListener('toggle',()=>row.setAttribute('aria-expanded',String(detail.open)));
    });
    status.className='live-status';status.setAttribute('aria-live','polite');status.setAttribute('aria-label','지금과 다음 일정');
    tabs.className='day-tabs';tabs.setAttribute('aria-label','날짜 선택');
    const context=document.createElement('aside');context.className='context-guide';context.hidden=true;
    toolbar.after(status);main.prepend(tabs);status.after(context);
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
      let suggestion=null;
      const guide='삿포로_가족여행_입국_면세_가이드.html';
      if(beforeStart)suggestion=['출발 전 · Visit Japan Web 등록','여권 4개와 입국 QR을 미리 확인하세요.',guide+'#visit'];
      else if(c.date==='2026-11-30'&&c.minutes<645)suggestion=['김해공항 주차 현황','출발 전 P1·P2·P3 주차 가능 대수를 확인하세요.','https://www.airport.co.kr/gimhae/index.do'];
      else if(c.date==='2026-11-30'&&c.minutes<830)suggestion=['김해공항 출국 안내','체크인·수하물 위탁부터 면세점까지 순서 보기',guide+'#gimhae'];
      else if(c.date==='2026-11-30'&&c.minutes>=970&&c.minutes<1090)suggestion=['일본 입국 안내','Visit Japan Web QR과 여권을 준비하세요.',guide+'#visit'];
      else if(c.date==='2026-12-03'&&c.minutes>=840&&c.minutes<1030)suggestion=['신치토세공항 · 출국과 면세','면세 확인과 수하물 위탁 순서 보기',guide+'#airport'];
      const key=suggestion?.[0]||'';
      if(context.dataset.current!==key){context.dataset.current=key;context.replaceChildren();context.hidden=!suggestion;if(suggestion){const a=document.createElement('a'),b=document.createElement('b'),p=document.createElement('span');a.href=suggestion[2];b.textContent=suggestion[0];p.textContent=suggestion[1]+'  →';a.append(b,p);context.append(a)}}
      if(beforeStart){
        const remaining=Math.max(0,Math.ceil((Date.parse('2026-11-30T07:45:00+09:00')-Date.now())/1000));
        const days=Math.floor(remaining/86400),hours=Math.floor(remaining%86400/3600),minutes=Math.floor(remaining%3600/60),seconds=remaining%60;
        now=`${days}|${String(hours).padStart(2,'0')}|${String(minutes).padStart(2,'0')}|${String(seconds).padStart(2,'0')}`;
        heading='DEPARTURE COUNTDOWN';
        next='';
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
      status.classList.toggle('countdown-mode',beforeStart);
      if(beforeStart){span.className='countdown-digits';span.textContent='';now.split('|').forEach((n,i)=>{const part=document.createElement('span'),num=document.createElement('b'),unit=document.createElement('small');num.textContent=n;unit.textContent=['DAYS','HRS','MIN','SEC'][i];part.append(num,unit);span.append(part)});em.textContent=''}
      em.textContent=today>=0&&selected!==today?`${selected+1}일차를 보는 중 · 현재 일정은 ${today+1}일차`:'표의 시각은 계획입니다. 실제 운행은 현장에서 확인하세요.';
      status.replaceChildren(...(beforeStart?[strong,span]:[strong,span,small,em]));
    }
    render();setInterval(render,1000);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
  });
})();
