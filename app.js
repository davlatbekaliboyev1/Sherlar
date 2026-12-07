let cat="Hammasi",term="";
const $=id=>document.getElementById(id);
const cats=["Hammasi",...new Set(POEMS.map(p=>p.c))];
function show(p){$("mt").textContent=p.t;$("mc").textContent=p.c;$("mx").textContent=p.x;$("modal").hidden=false}
function render(){
  const list=POEMS.filter(p=>(cat==="Hammasi"||p.c===cat)&&(p.t+p.x).toLowerCase().includes(term));
  $("count").textContent=list.length+" ta sher";
  $("list").innerHTML="";
  list.forEach(p=>{
    const d=document.createElement("div");d.className="card";
    const h=document.createElement("h3");h.textContent=p.t;
    const s=document.createElement("small");s.textContent=p.c;
    const t=document.createElement("p");t.textContent=p.x;
    d.append(h,s,t);d.onclick=()=>show(p);$("list").append(d);
  });
}
cats.forEach(c=>{
  const b=document.createElement("button");b.textContent=c;
  b.onclick=()=>{cat=c;[...$("cats").children].forEach(x=>x.classList.toggle("on",x===b));render()};
  if(c===cat)b.classList.add("on");$("cats").append(b);
});
$("q").oninput=e=>{term=e.target.value.toLowerCase();render()};
$("rnd").onclick=()=>show(POEMS[Math.floor(Math.random()*POEMS.length)]);
$("close").onclick=()=>$("modal").hidden=true;
$("modal").onclick=e=>{if(e.target.id==="modal")$("modal").hidden=true};
$("copy").onclick=()=>{try{navigator.clipboard.writeText($("mt").textContent+"\n\n"+$("mx").textContent);$("copy").textContent="✅ Nusxalandi"}catch(e){}};
render();

// ---- Onlayn qidiruv ----
const wiki={uz:"uz.wikisource.org",ru:"ru.wikisource.org"};
const strip=s=>new DOMParser().parseFromString(s,"text/html").body.textContent;
function setTab(on){
  $("online").hidden=!on;$("list").hidden=on;$("q").hidden=on;$("cats").hidden=on;
  $("t1").classList.toggle("on",!on);$("t2").classList.toggle("on",on);
}
$("t1").onclick=()=>setTab(false);$("t2").onclick=()=>setTab(true);
function card(title,sub,text,url,onOpen){
  const d=document.createElement("div");d.className="res";
  const h=document.createElement("h3");h.textContent=title;
  const s=document.createElement("small");s.textContent=sub;
  const p=document.createElement("p");p.textContent=text;
  d.append(h,s,p);
  if(onOpen){const b=document.createElement("button");b.textContent="To'liq o'qish";b.onclick=onOpen;d.append(b)}
  if(url){const a=document.createElement("a");a.href=url;a.target="_blank";a.rel="noopener";a.textContent=onOpen?"  Manba ↗":"Manbada ochish ↗";d.append(a)}
  return d;
}
async function wikiSearch(lang,q){
  const u=`https://${wiki[lang]}/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&srlimit=12&format=json&origin=*`;
  const r=await (await fetch(u)).json();
  return r.query.search.map(x=>card(x.title,"Vikimanba ("+lang+")",strip(x.snippet)+"…",
    `https://${wiki[lang]}/wiki/`+encodeURIComponent(x.title.replace(/ /g,"_"))));
}
async function poetryDB(q){
  const get=async k=>{try{const r=await (await fetch(`https://poetrydb.org/${k}/${encodeURIComponent(q)}`)).json();return Array.isArray(r)?r:[]}catch(e){return[]}};
  const all=(await Promise.all(["title","author","lines"].map(get))).flat();
  const seen=new Set();
  return all.filter(p=>!seen.has(p.title+p.author)&&seen.add(p.title+p.author)).slice(0,15).map(p=>
    card(p.title,p.author+" · PoetryDB",p.lines.slice(0,4).join("\n")+"\n…",null,
      ()=>show({t:p.title,c:p.author,x:p.lines.join("\n")})));
}
$("of").onsubmit=async e=>{
  e.preventDefault();
  const q=$("oq").value.trim();if(!q)return;
  const on=[...document.querySelectorAll("#src input:checked")].map(i=>i.value);
  $("web").innerHTML="";
  [["Google","https://www.google.com/search?q="+encodeURIComponent(q+" she'r")],
   ["Bing","https://www.bing.com/search?q="+encodeURIComponent(q+" she'r")],
   ["DuckDuckGo","https://duckduckgo.com/?q="+encodeURIComponent(q+" she'r")],
   ["YouTube","https://www.youtube.com/results?search_query="+encodeURIComponent(q+" she'r")]].forEach(([n,u])=>{
    const a=document.createElement("a");a.href=u;a.target="_blank";a.rel="noopener";a.textContent="Butun internetda: "+n+" ↗";$("web").append(a)});
  $("ores").innerHTML="";$("ostat").textContent="Qidirilmoqda...";
  const jobs=on.map(s=>s==="en"?poetryDB(q):wikiSearch(s,q));
  const res=await Promise.allSettled(jobs);
  let n=0,fail=0;
  res.forEach(r=>{if(r.status==="fulfilled"){r.value.forEach(c=>{$("ores").append(c);n++})}else fail++});
  $("ostat").textContent=n?`${n} ta natija topildi.`:"Hech narsa topilmadi.";
  if(fail)$("ostat").textContent+=` (${fail} ta manbaga ulanib bo'lmadi.)`;
};
