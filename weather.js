/* Weather is model-based; city coordinates do not require device location. */
document.addEventListener('DOMContentLoaded',()=>{
  const main=document.querySelector('main');if(!main)return;
  const cities={sapporo:{name:'삿포로',lat:43.0618,lon:141.3545},biei:{name:'비에이',lat:43.5911,lon:142.4617},otaru:{name:'오타루',lat:43.1907,lon:140.9947}};
  const days=['2026-11-30','2026-12-01','2026-12-02','2026-12-03'],cityForDay=['sapporo','biei','sapporo','otaru'];
  const local=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date());
  const initial=Math.max(0,days.indexOf(local().slice(0,10)));let city=cityForDay[initial],day=days[initial],sequence=0,lastFetch=0;
  const box=document.createElement('section');box.className='weather-card';box.setAttribute('aria-label','여행지 날씨');
  box.innerHTML=`<div class="weather-top"><div><span class="weather-kicker">WEATHER IN HOKKAIDO</span><h2>여행지 날씨</h2></div><button type="button" class="weather-refresh" aria-label="날씨 새로고침" title="날씨 새로고침"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 7v5h-5M4 17v-5h5M5 9a7 7 0 0 1 12-2l3 5M4 12l3 5a7 7 0 0 0 12-2"/></svg></button></div><div class="weather-regions" role="group" aria-label="날씨 지역 선택"><button type="button" data-city="sapporo">삿포로</button><button type="button" data-city="biei">비에이</button><button type="button" data-city="otaru">오타루</button></div><div class="weather-current" role="status">날씨를 불러오는 중…</div><div class="weather-forecast"></div><div class="weather-hours-wrap"><div class="weather-hours-head"><b>앞으로 24시간</b><span>현지시각 · 좌우로 넘겨 보기 →</span></div><div class="weather-hours" aria-label="앞으로 24시간의 시간별 날씨"></div></div><p class="weather-source">일본 현지시각 · 기상모델 기반 · <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a></p>`;
  const front=main.querySelector('.book-front'),intro=main.querySelector('.schedule-intro');if(intro&&!front)box.classList.add('weather-compact');if(front)front.after(box);else if(intro)intro.after(box);else main.prepend(box);
  const regions=box.querySelectorAll('[data-city]'),current=box.querySelector('.weather-current'),forecast=box.querySelector('.weather-forecast'),hours=box.querySelector('.weather-hours'),refresh=box.querySelector('.weather-refresh');
  function description(c){if(c===0)return '맑음';if([1,2].includes(c))return '구름 조금';if(c===3)return '흐림';if([45,48].includes(c))return '안개';if([51,53,55,56,57].includes(c))return '이슬비';if([61,63,65,66,67,80,81,82].includes(c))return '비';if([71,73,75,77,85,86].includes(c))return '눈';if([95,96,99].includes(c))return '뇌우';return '날씨 정보'}
  function icon(c,night=false){
    const cloud='<path d="M16 37h29a9 9 0 0 0 .3-18 13 13 0 0 0-25-1A10 10 0 0 0 16 37Z" fill="#e9f2f2" stroke="#a7c3c3" stroke-width="2"/>';
    const sun='<circle cx="30" cy="27" r="11" fill="#ffd06b"/><g stroke="#f2b94f" stroke-width="2.5" stroke-linecap="round"><path d="M30 8v5M30 41v5M11 27h5M44 27h5M17 14l4 4M39 36l4 4M43 14l-4 4M21 36l-4 4"/></g>';
    const moon='<path d="M39 36A15 15 0 0 1 25 12a16 16 0 1 0 14 24Z" fill="#f7cf77"/>';
    let shapes=(night?moon:sun);if([1,2].includes(c))shapes=(night?moon:sun).replace('cx="30"','cx="24"')+cloud;else if(c===3||[45,48].includes(c))shapes=cloud;else if([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(c))shapes=cloud+'<path d="M21 42l-3 6M32 42l-3 6M43 42l-3 6" stroke="#61a9c8" stroke-width="3" stroke-linecap="round"/>';else if([71,73,75,77,85,86].includes(c))shapes=cloud+'<g fill="#7db6d0"><circle cx="19" cy="44" r="2.5"/><circle cx="30" cy="47" r="2.5"/><circle cx="41" cy="44" r="2.5"/></g>';else if([95,96,99].includes(c))shapes=cloud+'<path d="M32 38l-7 10h7l-3 9 11-13h-7l3-6Z" fill="#e2ae39"/>';
    return `<svg class="weather-symbol" viewBox="0 0 60 60" aria-hidden="true">${shapes}</svg>`;
  }
  const n=(v,s)=>Number.isFinite(v)?Math.round(v)+s:'—';
  function display(data){
    const c=data.current,d=data.daily,h=data.hourly,today=local().slice(0,10),index=d?.time?.indexOf(today)??-1;if(!c||!c.time||!Number.isFinite(c.temperature_2m)){current.textContent='현재 날씨 정보를 확인할 수 없습니다.';forecast.textContent='';hours.textContent='';return}
    current.innerHTML=`<div class="weather-reading"><span class="weather-city">${cities[city].name} 지금</span><strong>${n(c.temperature_2m,'°C')}</strong><span class="weather-condition">${description(c.weather_code)}</span><span class="weather-details">체감 ${n(c.apparent_temperature,'°C')} &nbsp;·&nbsp; 바람 ${n(c.wind_speed_10m,'m/s')}</span></div><div class="weather-icon">${icon(c.weather_code,c.is_day===0)}</div>`;
    forecast.innerHTML=index<0?'오늘의 예보를 아직 확인할 수 없습니다.':`<span>오늘</span><b>최고 ${n(d.temperature_2m_max[index],'°')}</b><b>최저 ${n(d.temperature_2m_min[index],'°')}</b><span>강수확률 최대 ${n(d.precipitation_probability_max[index],'%')}</span>`;
    box.querySelector('.weather-source').firstChild.textContent=`기준 ${c.time.replace('T',' ')} 일본 현지시각 · 기상모델 기반 · `;
    const now=local(),nextHour=now.replace(' ','T');let indices=[];
    if(h?.time)indices=h.time.map((t,i)=>({t,i})).filter(({t})=>t>=nextHour).slice(0,24);
    hours.innerHTML=indices.length?indices.map(({t,i})=>`<div class="weather-hour"><span>${t.slice(0,10)!==today&&t.slice(11,16)==='00:00'?'내일 ':''}${t.slice(11,16)}</span>${icon(h.weather_code[i],h.is_day[i]===0)}<b>${n(h.temperature_2m[i],'°')}</b><small>☂ ${n(h.precipitation_probability[i],'%')}</small></div>`).join(''):'<span class="weather-hours-empty">이 시간대의 예보를 불러올 수 없습니다.</span>';
    hours.scrollLeft=0;
  }
  async function load(force=false){
    const request=++sequence,key='trip-weather-v2-'+city;regions.forEach(b=>{const selected=b.dataset.city===city;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected))});
    try{let cached=null;try{cached=JSON.parse(sessionStorage.getItem(key)||'null')}catch(e){}if(!force&&cached&&Date.now()-cached.fetched<900000){lastFetch=cached.fetched;display(cached.data);return}
      current.textContent=`${cities[city].name} 날씨를 불러오는 중…`;forecast.textContent='';hours.textContent='';box.querySelector('.weather-source').firstChild.textContent='일본 현지시각 · 기상모델 기반 · ';
      const loc=cities[city],params=new URLSearchParams({latitude:String(loc.lat),longitude:String(loc.lon),current:'temperature_2m,apparent_temperature,weather_code,wind_speed_10m,is_day',hourly:'temperature_2m,weather_code,precipitation_probability,is_day',daily:'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',wind_speed_unit:'ms',timezone:'Asia/Tokyo',forecast_days:'7'}),controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);let res;
      try{res=await fetch('https://api.open-meteo.com/v1/forecast?'+params,{signal:controller.signal})}finally{clearTimeout(timer)}if(!res.ok)throw Error('weather response');const data=await res.json();if(request!==sequence)return;lastFetch=Date.now();try{sessionStorage.setItem(key,JSON.stringify({fetched:lastFetch,data}))}catch(e){}display(data)
    }catch(e){if(request!==sequence)return;lastFetch=Date.now();current.textContent='날씨를 불러오지 못했습니다. 연결 상태를 확인해 주세요.';forecast.textContent='연결 상태를 확인하고 새로고침해 주세요.';hours.textContent=''}
  }
  regions.forEach(b=>b.addEventListener('click',()=>{city=b.dataset.city;load()}));refresh.addEventListener('click',()=>load(true));document.querySelectorAll('.day-tabs button').forEach((b,i)=>b.addEventListener('click',()=>{day=days[i];city=cityForDay[i];load()}));document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-lastFetch>=900000)load()});setInterval(()=>{if(!document.hidden&&Date.now()-lastFetch>=900000)load()},60000);load();
});
