const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
export default {
  async fetch(request){
    const u=new URL(request.url);
    if(u.pathname==='/')return new Response(page,{headers:{'content-type':'text/html; charset=utf-8','x-content-type-options':'nosniff'}});
    if(u.pathname!=='/api/event')return new Response('Not found',{status:404});
    if(request.method!=='GET')return json({error:'Метод не поддерживается.'},405);
    let eventUrl;
    try{
      eventUrl=new URL(u.searchParams.get('url')||'');
      if(eventUrl.protocol!=='https:'||eventUrl.hostname!=='afisha.yandex.ru'||eventUrl.port||eventUrl.username||eventUrl.password||!/^\/[a-z-]+\/[a-z_]+\/[a-z0-9-]+\/?$/.test(eventUrl.pathname))throw Error();
      eventUrl.search='';eventUrl.hash='';
    }catch{return json({error:'Нужна ссылка на страницу мероприятия Яндекс Афиши.'},400);}
    try{
      const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
      let response;
      try{
        response=await fetch(eventUrl.href,{signal:controller.signal,redirect:'follow',headers:{'accept':'text/html,application/xhtml+xml','accept-language':'ru-RU,ru;q=0.9','user-agent':'Mozilla/5.0'}});
      }finally{clearTimeout(timer);}
      if(!response.ok)return json({error:'Яндекс вернул HTTP '+response.status+'. Возможно, запросы с сервера ограничены.'},502);
      if(new URL(response.url).hostname!=='afisha.yandex.ru')return json({error:'Яндекс перенаправил запрос — возможно, на страницу проверки доступа.'},502);
      if(!response.headers.get('content-type')?.includes('text/html'))return json({error:'Яндекс вернул не HTML-страницу.'},502);
      const html=await response.text();
      if(html.length>10000000)return json({error:'Страница слишком большая.'},502);
      const event=extract(html);
      if(!event.imageUrl)return json({error:'В полученном HTML нет ссылки на оригинальную афишу.'},404);
      return json({...event,eventUrl:eventUrl.href});
    }catch(e){return json({error:e.name==='AbortError'?'Яндекс не ответил за 12 секунд.':'Сайт не смог загрузить Яндекс Афишу с сервера.'},502);}
  }
};
