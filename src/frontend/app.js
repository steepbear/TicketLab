const $ = s => document.querySelector(s);
const input = $('#url'), submit = $('#submit'), msg = $('#message');
const fields = ['eventTitle','venue','date','time','recipient','wish'];
let lastImage = '', requestId = 0, controller = null, loading = false, imageReady = false;
function status(kind,text){msg.className=kind;msg.textContent=text;}
function render(){
  const value = id => $('#'+id).value.trim();
  const layout=document.querySelector('input[name=layout]:checked').value;
  $('#ticket').className='ticket '+layout;
  $('#layoutName').textContent=layout==='side'?'Афиша слева':'Афиша сверху';
  $('#previewTitle').textContent=value('eventTitle')||'Название мероприятия';
  $('#previewVenue').textContent=value('venue')||'Место проведения';
  const date=value('date');
  $('#previewDate').textContent=date?date.split('-').reverse().join('.'):'Дата';
  $('#previewTime').textContent=value('time')||'Время';
  $('#previewRecipient').textContent=value('recipient');
  $('#gift').hidden=!value('recipient');
  $('#previewWish').textContent=value('wish');
  $('#previewWish').hidden=!value('wish');
  const reason=loading?'Получаем афишу':!imageReady?'Нет загруженной афиши':!value('eventTitle')?'Нет названия':'';
  $('#print').disabled=Boolean(reason);
  $('#print').title=reason||'Открыть диалог печати';
  $('#readiness').textContent=reason||'Готов к печати';
  $('#readiness').classList.toggle('ready',!reason);
  $('#printHint').textContent=reason?'Для печати загрузите афишу и заполните название мероприятия.':'Проверьте сведения. В диалоге печати можно выбрать «Сохранить как PDF».';
  $('#reset').disabled=!loading&&!lastImage&&!input.value&&!fields.some(id=>value(id))&&layout==='side';
}
function clearPoster(){
  lastImage='';imageReady=false;
  const poster=$('#poster');poster.onload=null;poster.onerror=null;poster.removeAttribute('src');poster.hidden=true;
  $('#placeholder').hidden=false;$('#sourceActions').hidden=true;
  $('#imageLink').removeAttribute('href');$('#copy').textContent='Копировать адрес изображения';
}
function cancelLoad(){
  requestId++;controller?.abort();controller=null;loading=false;
  submit.disabled=false;submit.textContent='Получить афишу';
}
async function load(){
  let u;
  try{u=new URL(input.value.trim());if(u.protocol!=='https:'||u.hostname!=='afisha.yandex.ru')throw Error();}
  catch{status('error','Нужна ссылка на мероприятие с https://afisha.yandex.ru/');return;}
  if(lastImage&&!window.confirm('Заменить афишу, название и площадку текущего билета?'))return;
  cancelLoad();
  const id=requestId;controller=new AbortController();loading=true;submit.disabled=true;submit.textContent='Ищем…';render();
  status('','Получаем оригинальную афишу…');
  try{
    const response=await fetch('/api/event?url='+encodeURIComponent(u.href),{cache:'no-store',signal:controller.signal});
    const data=await response.json();
    if(id!==requestId)return;
    if(!response.ok)throw Error(data.error||'Не удалось получить мероприятие.');
    const image=new URL(data.imageUrl);
    if(image.protocol!=='https:')throw Error('Некорректный адрес изображения.');
    clearPoster();
    $('#eventTitle').value=data.title||'';$('#venue').value=data.venue||'';
    lastImage=image.href;$('#imageLink').href=lastImage;$('#sourceActions').hidden=false;
    const poster=$('#poster');
    poster.onload=()=>{if(id!==requestId)return;imageReady=true;poster.hidden=false;$('#placeholder').hidden=true;status('ok','Афиша загружена. Проверьте сведения и заполните дату и время.');render();};
    poster.onerror=()=>{if(id!==requestId)return;imageReady=false;poster.hidden=true;$('#placeholder').hidden=false;status('error','Браузер не смог открыть афишу. Попробуйте открыть оригинал.');render();};
    poster.src=lastImage;
    render();
  }catch(e){if(id===requestId)status('error',e.message+' Похожую картинку подставлять не будем.');}
  finally{if(id===requestId){loading=false;submit.disabled=false;submit.textContent='Получить афишу';render();}}
}
$('#form').addEventListener('submit',e=>{e.preventDefault();load();});
fields.forEach(id=>$('#'+id).addEventListener('input',render));
input.addEventListener('input',render);
$('#jumpEditor').addEventListener('click',()=>{$('#editorHeading').scrollIntoView({block:'start'});$('#eventTitle').focus({preventScroll:true});});
document.querySelectorAll('input[name=layout]').forEach(el=>el.addEventListener('change',render));
$('#copy').addEventListener('click',async()=>{if(!lastImage)return;try{await navigator.clipboard.writeText(lastImage);$('#copy').textContent='✓ Скопировано';}catch{window.prompt('Скопируйте адрес:',lastImage);}});
$('#reset').addEventListener('click',()=>{if((input.value||lastImage||fields.some(id=>$('#'+id).value)||document.querySelector('input[name=layout]:checked').value!=='side')&&!window.confirm('Очистить текущий билет?'))return;cancelLoad();clearPoster();input.value='';fields.forEach(id=>$('#'+id).value='');document.querySelector('input[value=side]').checked=true;status('','Вставьте ссылку на мероприятие. Название и площадку можно исправить вручную.');render();input.focus();});
$('#print').addEventListener('click',()=>{if(!$('#print').disabled)window.print();});
render();
