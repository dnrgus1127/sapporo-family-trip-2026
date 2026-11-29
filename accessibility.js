(()=>{
  const key='trip-large-text-v1';
  let enabled=false;try{enabled=localStorage.getItem(key)==='1'}catch(e){}
  document.documentElement.classList.toggle('large-reading',enabled);
  document.addEventListener('DOMContentLoaded',()=>{
    const toolbar=document.querySelector('.toolbar');if(!toolbar)return;
    const bar=document.createElement('div');bar.className='reading-controls';bar.innerHTML='<button type="button" class="reading-toggle"><span aria-hidden="true">가</span> <b></b></button>';
    toolbar.after(bar);const button=bar.querySelector('button'),label=button.querySelector('b');
    function update(){label.textContent=enabled?'큰 글씨 켜짐':'큰 글씨 보기';button.setAttribute('aria-pressed',String(enabled));document.documentElement.classList.toggle('large-reading',enabled)}
    button.addEventListener('click',()=>{enabled=!enabled;try{localStorage.setItem(key,enabled?'1':'0')}catch(e){}update()});update();
  });
})();
