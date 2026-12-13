const decode = (s='') => s.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&nbsp;|&#160;/g,' ').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
function imageURL(value) {
  if (!value) return null;
  value=decode(value).replace(/^url\(['"]?/, '').replace(/['"]?\)$/, '').replace(/^['"]|['"]$/g,'').replace(/\\u002f/gi,'/').replace(/\\\//g,'/');
  try {const u=new URL(value);return u.protocol==='https:'?u.href:null;} catch{return null;}
}
function meta(html,name) {
  for(const tag of html.match(/<meta\b[^>]*>/gi)||[]) {
    if(new RegExp('(?:property|name)=["\\x27]'+name+'["\\x27]','i').test(tag))
      return tag.match(/content=["']([^"']+)["']/i)?.[1]||null;
  }
  return null;
}
export function extract(html) {
  const found=[];
  function add(candidate,priority) {
    const url=imageURL(candidate);if(!url)return;
    if(url.includes('/get-afishanew/'))priority+=30;
    if(url.includes('avatars.mds.yandex.net'))priority+=15;
    if(/\/s\d+x\d+/.test(url))priority+=10;
    if(/logo|favicon|\.svg/.test(url))priority-=100;
    found.push({url,priority});
  }
  // For event headers Yandex often puts the image into the CSS background.
  for(const m of html.matchAll(/background(?:-image)?\s*:\s*url\(\s*['"]?([^)'"]+)['"]?\s*\)/gi))add(m[1],90);
  add(meta(html,'og:image'),70);add(meta(html,'twitter:image'),45);
  for(const m of html.matchAll(/https?:\/\/avatars\.mds\.yandex\.net\/get-afishanew\/[^\s"'<>)]+/gi))add(m[0],55);
  found.sort((a,b)=>b.priority-a.priority);
  const title=decode(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]||meta(html,'og:title')||'');
  const venue=decode(html.match(/<a\b[^>]*data-test-id=["']eventPage\.headerSchedulePreview\.place["'][^>]*>([\s\S]*?)<\/a>/i)?.[1]||'');
  return {imageUrl:found[0]?.url||null,title,venue};
}
