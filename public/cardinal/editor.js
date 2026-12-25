window.CardinalEditor=ctx=>{
const {$,esc}=ctx,LIFE=48*36e5,KEY=`cardinal:${ctx.key}:`,focus=$("focus"),flip=$("flip");
const read=k=>{try{return JSON.parse(localStorage.getItem(KEY+k))}catch{return null}};
const write=(k,v)=>{try{localStorage.setItem(KEY+k,JSON.stringify(v));return true}catch{return false}};
const snap=()=>JSON.stringify(ctx.root);
let history=(read("history")||[]).filter(h=>Date.now()-h.t<LIFE),card=null,before="";

const toggle=document.createElement("button");toggle.id="menuBtn";toggle.innerHTML="<i></i><i></i><i></i>";
const ui=document.createElement("aside");ui.id="sidebar";ui.hidden=true;
const group=(title,list)=>`<h2>${title}</h2>`+list.map(([a,l])=>`<button type="button" data-a="${a}">${l}</button>`).join("");
ui.innerHTML=group("Card",[["add","Add card"],["dup","Duplicate card"],["del","Delete card"],["flip","Flip card"],["type","Make Special"],["section","Open section"],["back_","Go back to section card"],["art","Change art"],["back","Change card back"],["move","Add move"],["foot","Add footer item"]])
+group("Deck",[["order","Reorder cards"],["undo","Undo"],["export","Export cards"],["import","Import cards"],["reset","Reset changes"]])+`<h2>Appearance</h2>`+(ctx.onPublish?`<button type="button" data-a="publish" class="primary">Publish page</button>`:"");
const panel=$("panel"),gear=$("gearBtn");gear.hidden=true;panel.hidden=false;
ui.querySelector("h2:last-of-type").after(panel);
document.body.append(ui,toggle);
let open=false;
function setOpen(v){open=v;ui.hidden=!v;document.body.classList.toggle("side-open",v);toggle.setAttribute("aria-expanded",v);toggle.setAttribute("aria-label",v?"Close editor":"Open editor");
if(!v)stop();else if(!focus.hidden)begin();else ctx.focusFront()}
toggle.onclick=()=>setOpen(!open);
toggle.setAttribute("aria-label","Open editor");
panel.addEventListener("click",e=>{if(e.target.closest("[data-val],#resetBtn"))setTimeout(()=>ctx.onChange?.(ctx.root))});
const pop=document.createElement("dialog");pop.id="pop";document.body.append(pop);
function begin(){if(!open)return;card=ctx.shown;ctx.editing=true;document.body.classList.add("editing");ctx.flipTo(0);delete flip.dataset.side;paint()}

function find(id,list=ctx.root,parent=null,depth=0){for(const [index,c] of list.entries()){if(c.id===id)return{card:c,list,index,parent,depth};const r=c.cards&&find(id,c.cards,c,depth+1);if(r)return r}}
function push(prev){history.push({t:Date.now(),data:prev,id:card?.id});history=history.filter(h=>Date.now()-h.t<LIFE).slice(-100);save()}
function save(){ctx.onChange?.(ctx.root);while(!write("history",history)&&history.length)history.shift();if(!write("draft",ctx.root))alert("Cardinal could not save your draft. Use Export to keep it.")}
function change(fn){const prev=snap(),id=fn()??card.id;if(snap()===prev)return;push(prev);show(id)}
function show(id){const c=(find(id)||{card:ctx.root[0]}).card;ctx.refresh(c.id);card=c;paint()}

function paint(){const b=card.back,side=flip.dataset.side;
const sides=flip.children;sides[0].innerHTML=ctx.front({...card,hp:card.hp??""});sides[1].innerHTML=ctx.back(card);ctx.hydrate(flip);
sides[0].querySelectorAll("[data-k],[data-fl]").forEach(el=>{if(el.dataset.k==="art"&&typeof card.art==="object")return;el.contentEditable="plaintext-only";el.dataset.ph=el.dataset.k?.split(".").pop()||"label"});
sides[0].querySelectorAll(".move").forEach((m,i)=>m.insertAdjacentHTML("beforeend",`<button class="x" data-rm="${i}" aria-label="Remove move">×</button>`));
sides[0].querySelectorAll(".foot>div").forEach((d,i)=>d.insertAdjacentHTML("beforeend",`<button class="x" data-rf="${i}" aria-label="Remove footer item">×</button>`));
const face=sides[1].querySelector(".face");
if(b.type==="text"){const btn=document.createElement("button");btn.type="button";btn.className="edit-text-btn";btn.textContent="Edit text";
btn.onclick=async()=>{const prev=snap(),next=await editText(b.md||"");if(next==null)return;b.md=next;if(snap()===prev)return;push(prev);show(card.id)};
face.prepend(btn)}
const q=a=>ui.querySelector(`[data-a=${a}]`),at=find(card.id);
q("type").textContent=card.cards?"Make Standard":"Make Special";q("type").disabled=!card.cards&&at.depth>=ctx.maxDepth;
q("section").hidden=!card.cards;q("back_").hidden=!at.depth;q("undo").disabled=!history.length;
q("move").disabled=(card.moves?.length??0)>=3}

flip.addEventListener("focusin",e=>{if(card&&e.target.isContentEditable)before=snap()});
flip.addEventListener("input",e=>{const el=e.target;if(!card||!el.isContentEditable)return;const text=el.textContent.trim();
if(el.dataset.fl!=null){const f=Object.entries(card.footer);if(text&&!f.some(([k],i)=>k===text&&i!=el.dataset.fl)){f[el.dataset.fl][0]=text;card.footer=Object.fromEntries(f)}return}
const [a,i,k]=el.dataset.k.split(".");
if(a==="moves")card.moves[i][k]=text;else if(a==="footer")card.footer[Object.keys(card.footer)[i]]=text;else card[a]=a==="name"?text||"Untitled":text});
flip.addEventListener("focusout",e=>{if(card&&e.target.isContentEditable&&snap()!==before){push(before);ui.querySelector('[data-a=undo]').disabled=false}});
flip.addEventListener("click",e=>{const d=e.target.dataset;if(!card)return;
if(d.rm!=null)change(()=>{card.moves.splice(d.rm,1)});
if(d.rf!=null)change(()=>{delete card.footer[Object.keys(card.footer)[d.rf]]})});

function ask(html,buttons){pop.innerHTML=`<form method="dialog">${html}<menu>${buttons.map(([v,l])=>`<button value="${v}">${l}</button>`).join("")}</menu></form>`;pop.returnValue="";pop.showModal();
return new Promise(r=>pop.onclose=()=>r([pop.returnValue,Object.fromEntries(new FormData(pop.firstChild))]))}
const field=(n,v="")=>`<label>${n}<input name="${n}" value="${esc(v)}"></label>`;

function editText(initial){
pop.innerHTML=`<form method="dialog" class="mdform"><div class="mdbar">
<button type="button" data-fmt="bold" aria-label="Bold"><b>B</b></button>
<button type="button" data-fmt="italic" aria-label="Italic"><i>I</i></button>
<button type="button" data-fmt="link" aria-label="Insert link">Link</button>
<button type="button" data-fmt="button" aria-label="Insert button">Button</button>
</div><textarea name="md" class="mdedit" aria-label="Markdown">${esc(initial)}</textarea>
<menu><button value="save">Save</button><button value="">Cancel</button></menu></form>`;
const ta=pop.querySelector(".mdedit");
const wrap=(open,close=open)=>{const s=ta.selectionStart,e=ta.selectionEnd,v=ta.value;
ta.value=v.slice(0,s)+open+v.slice(s,e)+close+v.slice(e);ta.selectionStart=s+open.length;ta.selectionEnd=e+open.length;ta.focus()};
pop.querySelectorAll("[data-fmt]").forEach(b=>b.onclick=()=>{const f=b.dataset.fmt,s=ta.selectionStart,e=ta.selectionEnd,v=ta.value;
if(f==="bold")wrap("**");
else if(f==="italic")wrap("*");
else if(f==="link"){const sel=v.slice(s,e)||"link text",ins=`[${sel}](url)`;ta.value=v.slice(0,s)+ins+v.slice(e);
const at=s+sel.length+3;ta.selectionStart=at;ta.selectionEnd=at+3;ta.focus()}
else if(f==="button"){const ins="[[button: Label | action:name]]";ta.value=v.slice(0,s)+ins+v.slice(s);
const at=s+"[[button: ".length;ta.selectionStart=at;ta.selectionEnd=at+5;ta.focus()}});
pop.returnValue="";pop.showModal();ta.focus();ta.selectionStart=ta.selectionEnd=ta.value.length;
return new Promise(r=>pop.onclose=()=>r(pop.returnValue==="save"?ta.value:null))}
const blank=()=>ctx.normalize({name:"New card",art:"?",hp:100,back:{type:"text",md:"Write here."}});

const actions={
section(){stop();ctx.spill()},
back_(){stop();ctx.goBack()},
publish:async()=>{const b=ui.querySelector('[data-a=publish]');b.textContent="Publishing…";const ok=await ctx.onPublish(ctx.root);b.textContent=ok?"Published":"Publish failed";setTimeout(()=>b.textContent="Publish page",2000)},
flip(){const back=flip.dataset.side!=="back";flip.dataset.side=back?"back":"front";ctx.flipTo(back?180:0)},
add:()=>change(()=>{const {list,index}=find(card.id),c=blank();list.splice(index+1,0,c);return c.id}),
dup:()=>change(()=>{const {list,index}=find(card.id);const fresh=c=>({...c,id:ctx.id(),cards:c.cards?.map(fresh)});const c=fresh(structuredClone(card));list.splice(index+1,0,c);return c.id}),
async del(){const {list,index}=find(card.id);if(list.length<2)return ask("<p>A deck or section needs at least one card.</p>",[["ok","OK"]]);
const [v]=await ask(`<p>Delete “${esc(card.name)}”${card.cards?" and the cards inside it":""}?</p>`,[["yes","Delete"],["","Cancel"]]);
if(v)change(()=>{list.splice(index,1);return list[Math.min(index,list.length-1)].id})},
async type(){const {list,index}=find(card.id);
if(!card.cards)return change(()=>{card.cards=[blank()];if(card.pill==="Standard")card.pill="Special"});
const [v]=await ask(`<p>Make “${esc(card.name)}” Standard? It holds ${card.cards.length} card(s).</p>`,[["out","Move cards out"],["del","Delete them"],["","Cancel"]]);
if(v)change(()=>{if(v==="out")list.splice(index+1,0,...card.cards);delete card.cards;if(card.pill==="Special")card.pill="Standard"})},
async art(){const a=typeof card.art==="object"?card.art:{};const [v,f]=await ask("<p>Characters, or an image URL and/or local path</p>"+field("text",typeof card.art==="string"?card.art:"")+field("url",a.url)+field("path",a.path),[["ok","Apply"],["","Cancel"]]);
if(v)change(()=>{card.art=f.url||f.path?{url:f.url,path:f.path}:f.text})},
async back(){const b=card.back;const [v,f]=await ask("<p>Back of the card. URL and path are for images.</p>"+field("url",b.url)+field("path",b.path),[["text","Text"],["image","Image"],["default","Compass"],["","Cancel"]]);
if(v)change(()=>{card.back=v==="text"?{type:v,md:b.md||"Write here."}:v==="image"?{type:v,url:f.url,path:f.path}:{type:v}})},
move:()=>change(()=>{if(card.moves.length>=3)return;card.moves.push({name:"New move",value:"10",text:"Describe it."})}),
foot:()=>change(()=>{let n=1;while(`Label ${n}` in card.footer)n++;card.footer={...card.footer,[`Label ${n}`]:"Value"}}),
order:()=>grid(),
undo(){const h=history.pop();if(!h)return;ctx.root=JSON.parse(h.data);save();show(h.id)},
export(){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify({cards:ctx.root},null,2)],{type:"application/json"}));a.download="cards.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)},
import(){const i=document.createElement("input");i.type="file";i.accept=".json";i.onchange=async()=>{try{const next=JSON.parse(await i.files[0].text()).cards.map(c=>ctx.normalize(c));if(!next.length)throw Error("No cards in file");change(()=>{ctx.root=next;return next[0].id})}catch(err){ask(`<p>${esc(err.message)}</p>`,[["ok","OK"]])}};i.click()},
async reset(){const [v]=await ask("<p>Discard your edits and go back to the cards in cards.js? Undo can bring them back.</p>",[["yes","Reset"],["","Cancel"]]);
if(v)change(()=>{ctx.root=structuredClone(ctx.original);return ctx.root[0].id})}};

function grid(){const tile=c=>`<div class="tile" draggable="true" data-id="${c.id}"><b>${esc(c.name)}</b><small>${esc(c.pill)}</small><button type="button" data-menu aria-label="Move options">⋯</button></div>`;
const group=(title,list,id)=>`<h3>${esc(title)}</h3><div class="grid" data-list="${id}">${list.map(tile).join("")}</div>`;
const all=(list)=>list.flatMap(c=>c.cards?[group(c.name,c.cards,c.id),...all(c.cards)]:[]);
pop.innerHTML=group("Main deck",ctx.root,"")+all(ctx.root).join("")+`<menu><button type="button" data-close>Close</button></menu>`;pop.onclose=null;if(!pop.open)pop.showModal()}
const listOf=id=>id?find(id).card.cards:ctx.root;
const height=c=>c.cards?1+Math.max(...c.cards.map(height)):0;
function relocate(id,to,beforeId){const from=find(id),target=listOf(to),level=to?find(to).depth+1:0;
if(id===beforeId||from.list!==target&&(from.list.length<2||level+height(from.card)>ctx.maxDepth||to===id||(to&&from.card.cards&&find(to,from.card.cards))))return;
change(()=>{from.list.splice(from.index,1);const i=target.findIndex(c=>c.id===beforeId);target.splice(i<0?target.length:i,0,from.card)});grid()}
function menu(id,x,y){pop.querySelector(".ctx")?.remove();const {list,index,parent}=find(id);
const m=document.createElement("div");m.className="ctx";m.style.cssText=`left:${Math.min(x,innerWidth-190)}px;top:${Math.min(y,innerHeight-240)}px`;
const to=(label,fn)=>{const b=document.createElement("button");b.type="button";b.textContent=label;b.onclick=fn;m.append(b)};
const at=i=>()=>{change(()=>{const [c]=list.splice(index,1);list.splice(Math.max(0,i),0,c)});grid()};
to("Send up",at(index-1));to("Send down",at(index+1));to("Send to top",at(0));to("Send to bottom",at(list.length));
if(parent)to("Move out",()=>relocate(id,find(parent.id).parent?.id||""));
ctx.root.filter(c=>c.cards&&c.id!==id&&c!==parent).forEach(c=>to(`Move into ${c.name}`,()=>relocate(id,c.id)));pop.append(m)}
let drag=null;
pop.addEventListener("dragstart",e=>{drag=e.target.dataset.id;e.dataTransfer.setData("text",drag)});
pop.addEventListener("dragover",e=>{if(drag)e.preventDefault()});
pop.addEventListener("drop",e=>{e.preventDefault();const t=e.target.closest(".tile"),g=e.target.closest(".grid");if(!drag||!g)return;
const over=t&&find(t.dataset.id),r=t?.getBoundingClientRect(),middle=r&&Math.abs(e.clientX-r.left-r.width/2)<r.width/4;
if(over?.card.cards&&middle&&t.dataset.id!==drag)relocate(drag,t.dataset.id);else relocate(drag,g.dataset.list,t?.dataset.id);drag=null});
pop.addEventListener("contextmenu",e=>{const t=e.target.closest(".tile");if(t){e.preventDefault();menu(t.dataset.id,e.clientX,e.clientY)}});
pop.addEventListener("click",e=>{if(e.target.dataset.close!=null)pop.close();else if(e.target.dataset.menu!=null)menu(e.target.closest(".tile").dataset.id,e.clientX,e.clientY);else if(!e.target.closest(".ctx"))pop.querySelector(".ctx")?.remove()});

ui.addEventListener("click",async e=>{const a=e.target.closest("[data-a]")?.dataset.a;if(!a)return;
const needsCard=!["order","undo","export","import","reset","publish"].includes(a);
if(needsCard&&!card){ctx.focusFront();if(!card)return}
if(!card)card=ctx.shown??ctx.root[0];actions[a]();if(focus.hidden){card=null}});
addEventListener("keydown",e=>{if(!ctx.editing)return;e.stopImmediatePropagation();if(e.key==="Escape"&&!pop.open)setOpen(false);if(e.key==="Enter"&&e.target.isContentEditable){e.preventDefault();e.target.blur()}},true);

function stop(){if(!card)return;document.activeElement?.blur();card=null;ctx.editing=false;delete flip.dataset.side;document.body.classList.remove("editing");if(!focus.hidden)ctx.reload()}
return{stop(){if(!card)return;document.activeElement?.blur();card=null;ctx.editing=false;delete flip.dataset.side;document.body.classList.remove("editing")},place:begin};
};
