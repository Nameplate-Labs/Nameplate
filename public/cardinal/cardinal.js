(()=>{
const MARKUP=`<main id="deck"></main>
<div id="dock" hidden></div>
<div id="focus" hidden role="dialog" aria-label="Card view"><div id="flip" tabindex="0"></div><div class="bar"><button id="bulb" aria-label="Show or hide hint (H)" aria-pressed="false"><svg viewBox="0 0 24 30" width="24" height="30" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 22v-2.5C8 17 3 15 3 10a9 9 0 0 1 18 0c0 5-5 7-5 9.500V22zM9 25.500h6M10.500 28.500h3"/><text x="12" y="13.500" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor" stroke="none">H</text></svg></button><span id="hint">Drag sideways to flip, down to open a section, double-click to close</span></div></div>
<button id="prev" aria-label="Back"><svg viewBox="0 0 20 44" width="20" height="44" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4 4 22l11 18"/></svg></button><button id="next" aria-label="Next"><svg viewBox="0 0 20 44" width="20" height="44" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4l11 18L5 40"/></svg></button>
<span id="count" aria-live="polite"></span>


  <button id="gearBtn" class="gear-btn" type="button" aria-expanded="false" aria-controls="panel" aria-label="Settings">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="3"></circle>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
    </svg>
  </button>

<div id="panel" class="panel" role="dialog" aria-label="Settings" hidden><h2>Settings</h2><div class="subhead">Cards</div><div class="field"><span>Skins</span><div class="select" data-key="finish"><button type="button" class="select-btn" aria-expanded="false"><span>Black</span><span>▾</span></button><ul class="select-list" role="listbox" hidden><li role="option" data-val="Black" aria-selected="true">Black</li><li role="option" data-val="Gold" aria-selected="false">Gold</li><li role="option" data-val="Silver" aria-selected="false">Silver</li><li role="option" data-val="Crimson" aria-selected="false">Crimson</li><li role="option" data-val="Emerald" aria-selected="false">Emerald</li><li role="option" data-val="Rosé" aria-selected="false">Rosé</li><li role="option" data-val="Amethyst" aria-selected="false">Amethyst</li><li role="option" data-val="Comic" aria-selected="false">Comic</li></ul></div></div><div class="field"><span>Arrangement</span><div class="select" data-key="mode"><button type="button" class="select-btn" aria-expanded="false"><span>Stack</span><span>▾</span></button><ul class="select-list" role="listbox" hidden><li role="option" data-val="Stack" aria-selected="true">Stack</li><li role="option" data-val="Fan" aria-selected="false">Fan</li><li role="option" data-val="Spread" aria-selected="false">Spread</li><li role="option" data-val="Pile" aria-selected="false">Pile</li></ul></div></div><div class="subhead">Effects</div><label class="field"><span>Tilt</span><input type="range" data-key="tilt" min="0" max="30" value="16"><div class="scale"><span>Flat</span><span>Deep</span></div></label><label class="field"><span>Edge glow</span><input type="range" data-key="glow" min="0" max="80" value="25"><div class="scale"><span>Off</span><span>Bright</span></div></label><label class="field"><span>Card size</span><input type="range" data-key="size" min="70" max="100" value="100"><div class="scale"><span>Small</span><span>Large</span></div></label><label class="field toggle"><span>Moving edge</span><input type="checkbox" data-key="motion" checked><span class="switch"></span></label><button type="button" id="resetBtn" class="reset-btn">Reset to defaults</button></div>`;

function create(target,config){
const host=typeof target==="string"?document.querySelector(target):target;
const maxDepth=config.nestingDepth??1;
if(!config.cards?.length)throw new Error("Cardinal: config.cards is empty");
host.innerHTML=MARKUP;
const $=id=>document.getElementById(id),deck=$("deck"),still=matchMedia("(prefers-reduced-motion: reduce)");
const esc=t=>String(t??"").replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const safe=u=>/^(https?:|mailto:|[\w./-]+$)/i.test(u)?u:"#";
function inline(t){return esc(t)
.replace(/\[\[tags:\s*(.*?)\]\]/g,(_,l)=>l.split(",").map(x=>`<span class="tag">${x.trim()}</span>`).join(""))
.replace(/\[\[button:\s*(.*?)\s*\|\s*(.*?)\]\]/g,(_,l,to)=>to.startsWith("action:")?`<button type="button" class="btn" data-act="${to.slice(7)}">${l}</button>`:`<a class="btn" target="_blank" rel="noopener" href="${safe(to)}">${l}</a>`)
.replace(/\[(.*?)\]\((.*?)\)/g,(_,l,u)=>`<a target="_blank" rel="noopener" href="${safe(u)}">${l}</a>`)
.replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\*(.+?)\*/g,"<i>$1</i>")}
const markdown=md=>String(md??"").trim().split(/\n\s*\n/).map(block=>{const lines=block.split("\n");
if(lines.every(l=>l.startsWith("- ")))return `<ul>${lines.map(l=>`<li>${inline(l.slice(2))}</li>`).join("")}</ul>`;
return lines.map(l=>{const h=l.match(/^(#{1,3}) (.*)/);return h?`<h${h[1].length+1}>${inline(h[2])}</h${h[1].length+1}>`:`<p>${inline(l)}</p>`}).join("")}).join("");
const initials=name=>esc(name.split(/\s+/).map(w=>w[0]).join("").slice(0,2).toUpperCase());
const image=(o,fit)=>`<img alt="" draggable="false" src="${esc(o.path||"")}" data-url="${esc(o.url||"")}"${fit?` style="object-fit:${esc(fit)}"`:""}>`;
function hydrate(root){root.querySelectorAll("img[data-url]").forEach(img=>{
const ok=()=>img.classList.add("ok");img.onload=ok;img.onerror=()=>img.classList.remove("ok");
if(!img.getAttribute("src"))img.removeAttribute("src");else if(img.complete&&img.naturalWidth)ok();
const url=img.dataset.url;if(url){const next=new Image();next.onload=()=>{img.src=url};next.src=url}})}
const header=c=>`<header><span class="stage" data-k="pill">${esc(c.pill)}</span><h1 data-k="name">${esc(c.name)}</h1>${c.hp==null?"":`<span class="hp"><small>HP</small> <span data-k="hp">${esc(c.hp)}</span></span>`}</header>`;
const art=c=>typeof c.art==="object"?initials(c.name)+image(c.art):esc(c.art??c.name[0]);
const front=c=>`<div class="card"><div class="face">${header(c)}<div class="art" data-k="art">${art(c)}</div><div class="species" data-k="caption">${esc(c.caption)}</div><div class="moves">${c.moves.map((m,i)=>`<div class="move"><b data-k="moves.${i}.name">${esc(m.name)}</b><span class="dmg" data-k="moves.${i}.value">${esc(m.value)}</span><p data-k="moves.${i}.text">${esc(m.text)}</p></div>`).join("")}</div><div class="foot">${Object.entries(c.footer).map(([k,v],i)=>`<div><span class="k" data-fl="${i}">${esc(k)}</span><br><span data-k="footer.${i}">${esc(v)}</span></div>`).join("")}</div></div></div>`;
const MARK=`<svg viewBox="0 0 630 880" aria-label="Cardinal"><g transform="translate(0 50)" fill="var(--mark,var(--accent))"><g fill="none" stroke="var(--mark,var(--accent))" stroke-opacity=".22" stroke-width="1.5"><circle cx="315" cy="390" r="190"/><circle cx="315" cy="390" r="128"/><path d="M315 170V610M95 390H535"/></g><path opacity=".35" d="M399 306L338 390L399 474L315 413L231 474L292 390L231 306L315 367Z"/><path d="M315 200V390L287 362ZM505 390H315L343 362ZM315 580V390L343 418ZM125 390H315L287 418Z"/><path opacity=".55" d="M315 200L343 362L315 390ZM505 390L343 418L315 390ZM315 580L287 418L315 390ZM125 390L287 362L315 390Z"/><circle cx="315" cy="390" r="9"/></g><text x="590" y="845" text-anchor="end" font-size="22" letter-spacing="2" opacity=".65" fill="var(--txt)">\u00a9 CARDINAL</text></svg>`;
function back(c){const b=c.back;
if(b.type==="text")return `<div class="card"><div class="face">${header(c)}<div class="full">${markdown(b.md)}</div></div></div>`;
if(b.type==="image")return `<div class="card"><div class="face imgback">${initials(c.name)}${image(b,b.fit)}</div></div>`;
return `<div class="card"><div class="face markback">${MARK}</div></div>`}
const newId=()=>Math.random().toString(36).slice(2,10);
function normalize(c,where="card",depth=0){
if(!c||!c.name)throw new Error(`Cardinal: ${where} needs a "name"`);
if(c.cards&&depth>=maxDepth)throw new Error(`Cardinal: ${where} is nested deeper than nestingDepth ${maxDepth}`);
const cards=c.cards?.length?c.cards.map((x,i)=>normalize(x,`${where}.cards[${i}]`,depth+1)):undefined;
return{...c,id:c.id??newId(),name:String(c.name),pill:c.pill??(cards?"Special":"Standard"),moves:(c.moves??[]).slice(0,3),footer:c.footer??{},back:c.back??{type:"default"},cards}}

let cards,slots,n,at=0,busy=false,mode="stack",path=[];
const patterns={
stack:k=>`translate(${k*18}px,${k*16}px) scale(${1-k*.035})`,
fan:k=>`translate(${k*22}%,${Math.abs(k)*4}%) rotate(${k*10}deg) scale(${k?.9:1})`,
spread:k=>`translate(${k*58}%,0) scale(${1-Math.abs(k)*.18})`,
pile:k=>{const i=k<0?3:k;return `translate(${[0,9,-10,4][i]}%,${[0,-2,2,4][i]}%) rotate(${[0,7,-8,3][i]}deg) scale(${i?.95:1})`}};
const moves={
stack:["translate(112%,-3%) rotate(8deg)","translate(-112%,-3%) rotate(-8deg)"],
fan:["translate(85%,-28%) rotate(32deg)","translate(-85%,-28%) rotate(-32deg)"],
spread:["translate(120%,22%) scale(.7)","translate(-120%,-22%) scale(1.06)"],
pile:["translate(105%,30%) rotate(55deg) scale(.85)","translate(-105%,30%) rotate(-55deg) scale(.85)"]};

const reset=c=>["--rx","--ry","--o"].forEach(p=>c.style.removeProperty(p));
function hover(area,els,boost){
area.addEventListener("pointermove",e=>{const r=area.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height,t=(document.body.dataset.tilt??16)*boost;
els().forEach(el=>{const s=el.style;s.setProperty("--x",x*100+"%");s.setProperty("--y",y*100+"%");s.setProperty("--o",1);
if(!still.matches&&!busy){s.setProperty("--rx",(0.5-y)*t+"deg");s.setProperty("--ry",(x-0.5)*t+"deg")}})});
["pointerleave","pointercancel"].forEach(v=>area.addEventListener(v,()=>els().forEach(reset)))}

function load(list,start=0){
cards=list;n=list.length;at=start;
deck.innerHTML="";
slots=list.map(c=>{const d=document.createElement("div");d.className="slot";d.innerHTML=front(c);deck.append(d);hydrate(d);
const el=d.firstChild;hover(el,()=>[el],1);el.addEventListener("dblclick",()=>open(c));return d});
const parent=path.length?path[path.length-1][2]:null;$("dock").hidden=!parent;$("dock").innerHTML=parent?front(parent):"";hydrate($("dock"));document.body.classList.toggle("in-section",!!parent);layout()}
const EASE="cubic-bezier(.22,1,.36,1)",ms=t=>still.matches?0:t;
const sunk={transform:"translate(0,85vh) scale(.6)",opacity:0};
async function spill(){const c=shown;if(!c.cards||busy)return;busy=true;path.push([cards,at,c]);load(c.cards);
$("dock").animate([{translate:"-50% 80px",opacity:0},{translate:"-50% 0",opacity:1}],{duration:ms(520),easing:EASE,fill:"backwards"});
const deal=slots.map((d,i)=>d.animate([sunk,{transform:d.style.transform,opacity:d.style.opacity}],{duration:ms(600),delay:ms(100+(n-1-i)*60),easing:EASE,fill:"backwards"}).finished);
await Promise.all([close(true),...deal]);busy=false}
async function goBack(){if(!path.length||busy)return;busy=true;await close();
$("dock").animate([{opacity:1},{translate:"-50% -30vh",opacity:0}],{duration:ms(460),easing:"cubic-bezier(.5,0,.6,1)",fill:"forwards"});
const gather=slots.map((d,i)=>d.animate([{transform:d.style.transform,opacity:d.style.opacity},sunk],{duration:ms(420),delay:ms(i*40),easing:"cubic-bezier(.5,0,.7,.4)",fill:"forwards"}));
await Promise.all(gather.map(x=>x.finished));
const [list,i,parent]=path.pop();busy=false;open(parent);busy=true;
await new Promise(r=>setTimeout(r,ms(360)));$("dock").getAnimations().forEach(x=>x.cancel());load(list,i);busy=false}
function layout(){slots.forEach((d,i)=>{const p=(i-at+n)%n;let k,show=true;
if(mode==="stack"){k=Math.min(p,3);show=p<=3}else{k=p<=2?p:p===n-1?-1:0;show=p<=2||p===n-1}
d.style.transform=patterns[mode](k);d.style.zIndex=n-p;d.style.opacity=show?1:0;d.style.filter=`brightness(${1-Math.abs(k)*.2})`;d.inert=p>0});
$("count").textContent=`${at+1} of ${n}`}
async function go(dir){
if(busy||!$("focus").hidden)return;busy=true;
const d=slots[dir>0?at:(at-1+n)%n];slots.forEach(x=>reset(x.firstChild));
const from={transform:d.style.transform,opacity:d.style.opacity};
at=(at+dir+n)%n;
const time=ms({stack:420,fan:480,spread:460,pile:520}[mode]),out={transform:moves[mode][dir>0?0:1],opacity:1};
const a=d.animate([from,out],{duration:time,easing:"cubic-bezier(.5,0,.6,1)",fill:"forwards"});
await a.finished;layout();
const b=d.animate([out,{transform:d.style.transform,opacity:d.style.opacity}],{duration:time,easing:EASE});
a.cancel();await b.finished;busy=false}

let shown=null;
function open(c){if(busy)return;shown=c;
$("flip").innerHTML=`<div class="side">${front(c)}</div><div class="side rear">${back(c)}</div>`;hydrate($("flip"));
cancelAnimationFrame(raf);down=null;const fresh=$("focus").hidden;base=0;turnTo(0);$("focus").hidden=false;document.body.classList.add("focused");
if(fresh){$("focus").animate([{opacity:0},{opacity:1}],{duration:ms(320),easing:"ease"});
$("flip").animate([origin(c),{translate:"0 0",scale:1}],{duration:ms(460),easing:EASE})}$("flip").focus();editor?.place()}
function origin(c){const d=slots[at];if(!d||cards[at]!==c)return{translate:"0 30px",scale:.85};
const a=d.getBoundingClientRect(),f=$("flip"),w=f.offsetWidth,h=f.offsetHeight;
return{translate:`${a.left+a.width/2-(f.offsetLeft+w/2)}px ${a.top+a.height/2-(f.offsetTop+h/2)}px`,scale:a.width/w}}
let closing=null;
function close(away){const f=$("focus");editor?.stop();if(closing)return closing;if(f.hidden)return Promise.resolve();
const o={duration:ms(380),easing:"cubic-bezier(.4,0,.2,1)",fill:"forwards"};
const to=away===true?{translate:"0 40px",scale:.85}:origin(shown);
const a=f.animate([{opacity:1},{opacity:1,offset:.35},{opacity:0}],o),b=$("flip").animate([{translate:"0 0",scale:1},to],o);
if(config.editable&&!busy)refresh(shown.id);
return closing=a.finished.then(()=>{f.hidden=true;document.body.classList.remove("focused");a.cancel();b.cancel();closing=null})}
const flip=$("flip");let angle=0,base=0,raf=0,down=null;
function turnTo(a){angle=a;flip.style.transform=`perspective(1400px) rotateY(${a}deg)`;
const facing=Math.cos(a*Math.PI/180)>=0,sides=flip.children;
if(sides.length){sides[0].style.visibility=facing?"visible":"hidden";sides[1].style.visibility=facing?"hidden":"visible"}}
function settle(to){cancelAnimationFrame(raf);base=to;const from=angle,t0=performance.now(),time=still.matches?1:520;
const step=now=>{const t=Math.max(0,Math.min(1,(now-t0)/time));turnTo(from+(to-from)*(1-Math.pow(1-t,3)));if(t<1)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}
const turn=()=>settle(base+180);
flip.addEventListener("pointerdown",e=>{if(editing||e.target.closest("a,button"))return;cancelAnimationFrame(raf);const full=e.target.closest(".full");down={x:e.clientX,y:e.clientY,a:angle,axis:"",full,top:full?full.scrollTop:0,touch:e.pointerType!=="mouse"};flip.setPointerCapture(e.pointerId)});
flip.addEventListener("pointermove",e=>{if(!down)return;flip.querySelectorAll(".card").forEach(reset);
const dx=e.clientX-down.x,dy=e.clientY-down.y;
if(!down.axis&&Math.hypot(dx,dy)>8)down.axis=Math.abs(dx)>Math.abs(dy)?"x":"y";
const f=down.full;if(down.axis==="y"&&down.touch&&f&&f.scrollHeight>f.clientHeight&&!(dy>0&&down.top===0&&shown.cards)){f.scrollTop=down.top-dy;down.scrolled=true;return}
if(down.axis==="x")turnTo(down.a+dx*.6);
if(down.axis==="y"&&shown.cards)flip.style.transform=`perspective(1400px) translateY(${Math.max(0,dy)}px) rotateY(${angle}deg)`});
const release=e=>{if(!down)return;const dx=e.clientX-down.x,dy=e.clientY-down.y,axis=down.axis,ok=e.type==="pointerup",scrolled=down.scrolled;down=null;if(scrolled)return;
if(axis==="y"){if(ok&&dy>110&&shown.cards){spill();return}settle(base);return}
settle(ok&&axis==="x"&&Math.abs(dx)>70?base+Math.sign(dx)*180:base)};
flip.addEventListener("pointerup",release);flip.addEventListener("pointercancel",release);
hover($("flip"),()=>[...$("flip").querySelectorAll(".card")],1.5);
$("focus").addEventListener("dblclick",e=>{if((!editing||e.target===$("focus"))&&!e.target.closest(".bar,a,button"))close()});
$("focus").addEventListener("click",e=>{if(e.target===$("focus"))close()});
const toggleHint=()=>$("bulb").setAttribute("aria-pressed",$("hint").classList.toggle("show"));
$("bulb").onclick=toggleHint;

const setMode=m=>{mode=m;layout()};
flip.addEventListener("click",e=>{const act=e.target.closest("[data-act]")?.dataset.act;if(!act)return;
if(act==="open")spill();else if(act==="back")goBack();else if(act==="flip")turn();else config.onAction?.(act,shown)});
$("next").onclick=()=>go(1);
$("prev").onclick=()=>go(-1);
addEventListener("keydown",e=>{
if(!$("focus").hidden){if(e.key==="Escape")close();if(e.key.toLowerCase()==="h")toggleHint();if(e.target===$("flip")){if(e.key===" "){e.preventDefault();turn()}if(e.key==="Enter")spill()}return}
if(e.target.closest("#panel"))return;
if(e.key==="ArrowRight")go(1);if(e.key==="ArrowLeft")go(-1);
if(e.key==="Enter"&&e.target===document.body)open(cards[at]);
if(e.key==="Escape")goBack()});
let last=0;
addEventListener("wheel",e=>{if(e.target.closest("#panel,#focus,#sidebar"))return;e.preventDefault();const now=Date.now(),quiet=now-last>180;last=now;if(quiet&&e.deltaY)go(Math.sign(e.deltaY))},{passive:false});
let sx=null,sy=0,fromDock=false;
[deck,$("dock")].forEach(el=>el.addEventListener("pointerdown",e=>{sx=e.clientX;sy=e.clientY;fromDock=el===$("dock")}));
const unpull=()=>[deck,$("dock")].forEach(el=>{el.style.transition="";el.style.translate=""});
addEventListener("pointermove",e=>{if(sx===null||busy||!path.length)return;const dx=e.clientX-sx,dy=e.clientY-sy;
if(fromDock){$("dock").style.transition="none";$("dock").style.translate=`-50% ${dy*.7}px`}
else if(dy>10&&dy>Math.abs(dx)){deck.style.transition="none";deck.style.translate=`0 ${dy*.5-24}px`}});
addEventListener("pointerup",e=>{if(sx!==null){const dx=e.clientX-sx,dy=e.clientY-sy;
if(fromDock){if(Math.abs(dy)>30)goBack()}else if(dy>90&&dy>Math.abs(dx))goBack();else if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy))go(dx>0?1:-1)}sx=null;unpull()});
addEventListener("pointercancel",()=>{sx=null;unpull()});
const original=config.cards.map((c,i)=>normalize(c,`cards[${i}]`,0));
let root=structuredClone(original),editor=null,editing=false;
if(config.editable&&!config.onChange){try{const d=JSON.parse(localStorage.getItem(`cardinal:${config.key??"deck"}:draft`));if(d?.length)root=d.map(c=>normalize(c))}catch(e){console.warn("Cardinal: draft ignored",e)}}
load(root);

(() => {
  const DEFAULTS = { finish: 'Black', mode: 'Stack', tilt: 16, glow: 25, size: 100, motion: true };
  const formatters = { tilt: v => `${v}°`, glow: v => `${v}%`, size: v => `${v}%` };
  const panel = document.getElementById('panel');
  const gearBtn = document.getElementById('gearBtn');

  function update(key, val) {
    const root = document.body;
    if (key === 'finish') root.dataset.finish = val;
    if (key === 'mode') { setMode(val.toLowerCase()); }
    if (key === 'tilt') root.dataset.tilt = val;
    if (key === 'glow') root.style.setProperty('--halo', val / 100);
    if (key === 'size') root.style.setProperty('--size', val / 100);
    if (key === 'motion') root.style.setProperty('--play', val ? 'running' : 'paused');
  }

  const togglePanel = open => {
    gearBtn.setAttribute('aria-expanded', open);
    panel.hidden = !open;
  };
  gearBtn.addEventListener('click', e => { e.stopPropagation(); togglePanel(panel.hidden); });
  document.addEventListener('click', e => { if (!panel.hidden && !panel.contains(e.target)) togglePanel(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) togglePanel(false); });

  panel.querySelectorAll('input[type="range"]').forEach(slider => {
    const key = slider.dataset.key;
    const tip = Object.assign(document.createElement('div'), { className: 'tip' });
    slider.after(tip);
    const syncTip = () => {
      const pct = (slider.value - slider.min) / (slider.max - slider.min);
      tip.textContent = formatters[key](+slider.value);
      tip.style.left = `calc(${pct * 100}% + ${7 - pct * 14}px)`;
    };
    slider.addEventListener('input', () => { update(key, +slider.value); syncTip(); });
    slider.addEventListener('pointerdown', () => { syncTip(); tip.classList.add('show'); });
    ['pointerup', 'blur'].forEach(ev => slider.addEventListener(ev, () => tip.classList.remove('show')));
  });

  panel.querySelectorAll('input[type="checkbox"]').forEach(chk => {
    chk.addEventListener('change', () => update(chk.dataset.key, chk.checked));
  });

  panel.querySelectorAll('.select').forEach(sel => {
    const btn = sel.querySelector('.select-btn');
    const list = sel.querySelector('.select-list');
    const setVal = val => {
      btn.firstElementChild.textContent = val;
      list.querySelectorAll('li').forEach(li => li.setAttribute('aria-selected', li.dataset.val === val));
      update(sel.dataset.key, val);
    };
    sel.setVal = setVal;
    btn.addEventListener('click', () => {
      const open = list.hidden;
      list.hidden = !open;
      btn.setAttribute('aria-expanded', open);
    });
    list.addEventListener('click', e => {
      const li = e.target.closest('li');
      if (!li) return;
      setVal(li.dataset.val);
      list.hidden = true;
      btn.setAttribute('aria-expanded', false);
    });
  });

  if (config.skin) panel.querySelector('[data-key="finish"]').setVal(config.skin);

  document.getElementById('resetBtn').addEventListener('click', () => {
    Object.entries(DEFAULTS).forEach(([k, v]) => {
      const input = panel.querySelector(`[data-key="${k}"]`);
      if (input.classList.contains('select')) input.setVal(v);
      else if (input.type === 'checkbox') { input.checked = v; update(k, v); }
      else { input.value = v; update(k, v); }
    });
  });
})();
function chain(id,list=root,trail=[]){for(const [i,c] of list.entries()){if(c.id===id)return{list,i,trail};const r=c.cards&&chain(id,c.cards,[...trail,[list,i,c]]);if(r)return r}}
function refresh(id){const r=chain(id)??{list:root,i:0,trail:[]};path=r.trail;load(r.list,r.i);shown=r.list[r.i]}
if(config.editable&&window.CardinalEditor)editor=window.CardinalEditor({$,esc,markdown,hydrate,front,back,normalize,id:newId,refresh,flipTo:settle,original,maxDepth,key:config.key??"deck",
onChange:config.onChange,onPublish:config.onPublish,spill,goBack,focusFront:()=>open(cards[at]),reload:()=>refresh(shown.id),reopen:open,get shown(){return shown},get root(){return root},set root(v){root=v},get editing(){return editing},set editing(v){editing=v}});

return{next:go,focus:()=>open(cards[at]),flipTo:settle,openSection:spill,back:goBack,close,get busy(){return busy},
home(){close();if(path.length){const [list]=path[0];path.length=0;load(list,0)}else load(cards,0)}};
}
window.Cardinal={create};
})();
