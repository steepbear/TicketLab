
  const $=s=>document.querySelector(s),input=$('#url'),submit=$('#submit'),result=$('#result'),details=$('#details'),msg=$('#message');
  let lastImage='';
  function status(kind,text){result.classList.add('visible');msg.className=kind;msg.textContent=text;}
  async function load(){
    details.hidden=true;
    let u;
    try{u=new URL(input.value.trim());if(u.protocol!=='https:'||u.hostname!=='afisha.yandex.ru')throw Error();}
    catch{status('error','Нужна ссылка на мероприятие с https://afisha.yandex.ru/');return;}
    submit.disabled=true;submit.textContent='Ищем…';status('','Получаем HTML страницы и ищем оригинальное изображение…');
    try{
      const response=await fetch('/api/event?url='+encodeURIComponent(u.href),{cache:'no-store'});
      const data=await response.json();
      if(!response.ok)throw Error(data.error||'Не удалось получить мероприятие.');
      const img=document.createElement('img');img.alt='Оригинальное изображение мероприятия «'+(data.title||'')+'»';
      img.onload=()=>status('ok','Оригинальное изображение найдено и загрузилось. Проверь, что это нужная афиша.');
      img.onerror=()=>status('error','Адрес изображения найден, но браузер не смог его открыть. Попробуй кнопку «Открыть оригинал».');
      img.src=data.imageUrl;
      $('#picture').replaceChildren(img);
      $('#title').textContent=data.title||'Название не определено';
      $('#venue').textContent=data.venue||'Не указана на странице';
      $('#source').textContent=new URL(data.imageUrl).hostname;
      $('#imageLink').href=data.imageUrl;
      lastImage=data.imageUrl;details.hidden=false;
    }catch(e){status('error',e.message+' Похожую картинку подставлять не будем.');}
    finally{submit.disabled=false;submit.textContent='Получить афишу ↗';}
  }
  $('#form').addEventListener('submit',e=>{e.preventDefault();load();});
  document.querySelectorAll('[data-url]').forEach(b=>b.addEventListener('click',()=>{input.value=b.dataset.url;load();}));
  $('#copy').addEventListener('click',async()=>{if(!lastImage)return;try{await navigator.clipboard.writeText(lastImage);$('#copy').textContent='✓ Скопировано';}catch{window.prompt('Скопируй адрес:',lastImage);}});
