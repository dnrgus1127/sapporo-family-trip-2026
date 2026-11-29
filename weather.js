/* Weather is model-based. Fixed city coordinates; no device location is requested. */
document.addEventListener('DOMContentLoaded',()=>{
  const main=document.querySelector('main');if(!main)return;
  const cities={sapporo:{name:'삿포로',lat:43.0618,lon:141.3545},biei:{name:'비에이',lat:43.5911,lon:142.4617},otaru:{name:'오타루',lat:43.1907,lon:140.9947}};
  const days=['2026-11-30','2026-12-01','2026-12-02','2026-12-03'];
  const cityForDay=['sapporo','biei','sapporo','otaru'];
  const dateNow=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const initial=Math.max(0,days.indexOf(dateNow()));
  let city=cityForDay[initial],day=days[initial],sequence=0,lastFetch=0;
  const box=document.createElement('section');box.className='weather-card';box.setAttribute('aria-label','여행지 날씨');
  box.innerHTML=`<div class="weather-top"><div><span class="weather-kicker">LOCAL WEATHER</span><h2>여행지 날씨</h2></div><button type="button" class="weather-refresh" aria-label="날씨 새로고침" title="날씨 새로고침"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.5 9a7 7 0 0 1 12-2L20 12M4 12l2.5 5a7 7 0 0 0 12-2"/></svg></button></div><div class="weather-regions" role="group" aria-label="날씨 지역 선택"><button type="button" data-city="sapporo">삿포로</button><button type="button" data-city="biei">비에이</button><button type="button" data-city="otaru">오타루</button></div><div class="weather-current" role="status">날씨를 불러오는 중…</div><p class="weather-forecast"></p><p class="weather-source">일본 현지시각 · 기상모델 기반 · <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a></p>`;
  const front=main.querySelector('.book-front');
  if(front)front.after(box);else{const intro=main.querySelector('.schedule-intro');if(intro)intro.after(box);else main.prepend(box)}
  const regions=box.querySelectorAll('[data-city]'),current=box.querySelector('.weather-current'),forecast=box.querySelector('.weather-forecast'),refresh=box.querySelector('.weather-refresh');
  function description(code){
    if(code===0)return '맑음';if([1,2].includes(code))return '구름 조금';if(code===3)return '흐림';
    if([45,48].includes(code))return '안개';if([51,53,55,56,57].includes(code))return '이슬비';
    if([61,63,65,66,67,80,81,82].includes(code))return '비';if([71,73,75,77,85,86].includes(code))return '눈';
    if([95,96,99].includes(code))return '뇌우';return '날씨 정보';
  }
  function icon(code){if(code===0)return '☀️';if([1,2].includes(code))return '🌤️';if(code===3)return '☁️';if([45,48].includes(code))return '🌫️';if([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code))return '🌧️';if([71,73,75,77,85,86].includes(code))return '🌨️';if([95,96,99].includes(code))return '⛈️';return '🌡️'}
  function n(v,suffix){return Number.isFinite(v)?Math.round(v)+suffix:'—'}
  function display(data){
    const c=data.current,d=data.daily,index=d?.time?.indexOf(day)??-1;
    if(!c||!c.time||!Number.isFinite(c.temperature_2m)){current.textContent='현재 날씨 정보를 확인할 수 없습니다.';forecast.textContent='';return}
    current.innerHTML=`<span class="weather-icon" aria-hidden="true">${icon(c.weather_code)}</span><span class="weather-reading"><span class="weather-city">${cities[city].name} 지금 · ${description(c.weather_code)}</span><strong>${n(c.temperature_2m,'°C')}</strong><span class="weather-details">체감 ${n(c.apparent_temperature,'°C')} <span>·</span> 바람 ${n(c.wind_speed_10m,'m/s')}</span></span>`;
    box.querySelector('.weather-source').firstChild.textContent=`기준 ${c.time.replace('T',' ')} 일본 현지시각 · 기상모델 기반 · `;
    if(index<0){forecast.textContent=`${day.slice(5).replace('-','/')} 예보는 현재 제공 범위 밖입니다.`;return}
    forecast.textContent=`${day.slice(5).replace('-','/')} 예보 · ${description(d.weather_code[index])} · 최저 ${n(d.temperature_2m_min[index],'°C')} / 최고 ${n(d.temperature_2m_max[index],'°C')} · 강수확률 최대 ${n(d.precipitation_probability_max[index],'%')}`;
  }
  async function load(force=false){
    const request=++sequence,key='trip-weather-v1-'+city;regions.forEach(button=>{const selected=button.dataset.city===city;button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected))});
    try{
      let cached=null;try{cached=JSON.parse(sessionStorage.getItem(key)||'null')}catch(e){}
      if(!force&&cached&&Date.now()-cached.fetched<900000){lastFetch=cached.fetched;display(cached.data);return}
      current.textContent=`${cities[city].name} 날씨를 불러오는 중…`;forecast.textContent='';box.querySelector('.weather-source').firstChild.textContent='일본 현지시각 · 기상모델 기반 · ';
      const loc=cities[city],params=new URLSearchParams({latitude:String(loc.lat),longitude:String(loc.lon),current:'temperature_2m,apparent_temperature,weather_code,wind_speed_10m',daily:'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',wind_speed_unit:'ms',timezone:'Asia/Tokyo',forecast_days:'7'});
      const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);let res;
      try{res=await fetch('https://api.open-meteo.com/v1/forecast?'+params,{signal:controller.signal})}finally{clearTimeout(timer)}
      if(!res.ok)throw Error('weather response');const data=await res.json();if(request!==sequence)return;
      lastFetch=Date.now();try{sessionStorage.setItem(key,JSON.stringify({fetched:lastFetch,data}))}catch(e){}display(data);
    }catch(e){if(request!==sequence)return;lastFetch=Date.now();current.textContent='날씨를 불러오지 못했습니다.';forecast.textContent='연결 상태를 확인하고 새로고침해 주세요.'}
  }
  regions.forEach(button=>button.addEventListener('click',()=>{city=button.dataset.city;load()}));
  refresh.addEventListener('click',()=>load(true));
  document.querySelectorAll('.day-tabs button').forEach((button,i)=>button.addEventListener('click',()=>{day=days[i];city=cityForDay[i];load()}));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-lastFetch>=900000)load()});
  setInterval(()=>{if(!document.hidden&&Date.now()-lastFetch>=900000)load()},60000);
  load();
});
