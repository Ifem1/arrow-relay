"use strict";
(()=>{
 const r=Relay,onyx=window.RELAY_ONYX,$=id=>document.getElementById(id),ns="http://www.w3.org/2000/svg";
 let state,editing=false,selected=-1,busy=false,epoch=0,didMove=false;
 let theme="light";try{theme=localStorage.getItem("ar-theme")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")}catch{}
 const looks=[
 ["Pip is smiling","#ecd1fa","#6d457b","M33 43h.1 M57 43h.1 M32 54Q45 69 58 54"],
 ["Pip lost the smile","#ded1f6","#65467d","M33 42h.1 M57 42h.1 M39 58h12"],
 ["Pip is annoyed","#f1c182","#714651","M26 37l11 2m15 0 12-4 M29 46h9m14 0h9 M37 60q8-7 17-3"],
 ["Pip is furious","#df3028","#851a1b","M25 35l14 7m12 0 14-7 M33 47h.1 M57 47h.1 M36 63Q45 55 54 63"],
 ["Pip went poof","#f1a6c8","#7c3e62","M29 39l10 10m0-10L29 49 M51 39l10 10m0-10L51 49 M41 60q4-5 8 0"]
 ];
 const status=t=>$("status").textContent=t;
 const node=(name,attrs={})=>{const n=document.createElementNS(ns,name);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n};
 const integer=(x,max)=>Number.isInteger(x)&&x>=0&&x<max;
 function applyTheme(t){theme=t==="dark"?"dark":"light";document.documentElement.dataset.theme=theme;$("theme").textContent=theme==="dark"?"Light mode":"Dark mode";$("theme").setAttribute("aria-pressed",String(theme==="dark"));try{localStorage.setItem("ar-theme",theme)}catch{}}
 $("theme").onclick=()=>applyTheme(theme==="dark"?"light":"dark");applyTheme(theme);
 function drawPip(strikes){
  const [title,fill,edge,features]=looks[strikes], el=$("pip");
  if(el.dataset.strikes!==String(strikes)){
   el.dataset.strikes=String(strikes);el.classList.toggle("burst",strikes===4);
   const shape=strikes===4?"M45 5l10 15 19-8-2 18 15 8-15 10 4 18-19-3-12 18-10-16-20 3 4-18L3 40l16-10-3-18 19 7Z":"M45 14C64 7 78 24 78 43 78 64 64 79 45 80 23 81 12 64 12 46 12 26 25 10 45 14Z";
   el.innerHTML='<svg viewBox="0 0 90 90"><path d="'+shape+'" fill="'+fill+'" stroke="'+edge+'" stroke-width="3"/><path d="'+features+'" fill="none" stroke="'+(strikes===3?'#32080b':'#49283f')+'" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  $("mood").textContent=title;$("count").textContent=strikes===4?"Run over":(4-strikes)+" "+(strikes===3?"strike":"strikes")+" left";
  $("dots").replaceChildren(...Array.from({length:4},(_,i)=>{const d=document.createElement("i");if(i<strikes)d.className="used";return d}));
 }
 function txlink(fn,args){return onyx.realm+"$help&"+new URLSearchParams({func:fn,...args})}
 async function key(kind,board,taps){
    const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(kind+"|"+r.wire(board)+"|"+taps.join(",")));
    return [...new Uint8Array(digest)].map(v=>v.toString(16).padStart(2,"0")).join("");
 }
 function showProof(){
    $("proofBar").hidden=!onyx||!state.proof;
    $("finishLink").hidden=true;
    if(!onyx||!state.proof)return;
    $("proofLink").href=onyx.realm+":"+state.proof;
    const snap=r.replay(state.board,state.taps),added=state.taps.slice(state.inherited.length);
    if(!snap.left&&added.length&&state.proof!==onyx.demo.id){
      $("finishLink").href=txlink("Finish",{id:state.proof,added:added.join(",")});
      $("finishLink").hidden=false;
    }
 }
 function load({board,taps=[],level=0,kind="level",proof=null}){
  epoch++;busy=false;editing=false;selected=-1;didMove=false;
  state={board,taps:taps.slice(),inherited:taps.slice(),level,kind,proof};$("out").hidden=true;render();
  if(onyx&&crypto.subtle&&kind!=="level"&&!proof){const active=state;key(kind==="trap"?"trap":"run",board,taps).then(id=>{if(state===active){state.proof=id;showProof()}}).catch(()=>{});}
  status(kind==="rescue"?"You picked up a friend’s run. Clear the ribbons they left.":kind==="trap"?"Your friend turned one ribbon. Find a new way out.":"Tap a ribbon to pull it out. Another ribbon in the way costs a strike.");
 }
 function start(i){if(location.hash)history.replaceState(null,"",location.pathname+location.search);load({board:r.levels[i],level:i})}
 function encode(kind,board,taps,level){
  const snapshot=r.replay(board,taps);if(snapshot.ended||!r.solution(board))throw Error("Only active runs can be shared.");
  return "AR2."+btoa(JSON.stringify({k:kind,l:level,b:r.wire(board),t:taps}));
 }
 function parse(raw){
  let code=raw.trim();if(!code.startsWith("AR2."))code=new URL(code,location.href).hash.slice(1);
  if(!/^AR2\.[0-9A-Za-z+/]+=*$/.test(code)||code.length>1200)throw Error("That isn’t an Arrow Relay code.");
  const data=JSON.parse(atob(code.slice(4))),board=r.fromWire(data.b);
  if(!["rescue","trap"].includes(data.k)||!integer(data.l,5)||!Array.isArray(data.t)||r.replay(board,data.t).ended||!r.solution(board))throw Error("That run can’t be continued.");
  if(data.k==="trap"&&data.t.length)throw Error("Invalid trap code.");
  return {board,taps:data.t,level:data.l,kind:data.k};
 }
 function exportRun(kind,board,taps,publish){
  const code=encode(kind,board,taps,state.level), isWeb=location.protocol==="https:"||location.protocol==="http:"&&!["localhost","127.0.0.1"].includes(location.hostname);
  $("outlabel").textContent=isWeb?"Share this playable link":"Share this code";
  $("payload").value=isWeb?location.href.split("#")[0]+"#"+code:code;$("out").hidden=false;
  $("publish").hidden=!onyx||!publish;if(onyx&&publish)$("publish").href=txlink(publish[0],publish[1]);
 }
 function rounded(path){
  let d="M"+path[0].join(" ");
  for(let j=1;j<path.length-1;j++){
   const [x,y]=path[j],[u,v]=path[j-1],[w,z]=path[j+1];
   if(x-u===w-x&&y-v===z-y)continue;
   const a=.27;d+=" L"+[x-Math.sign(x-u)*a,y-Math.sign(y-v)*a].join(" ")+" Q"+[x,y,x+Math.sign(w-x)*a,y+Math.sign(z-y)*a].join(" ");
  }
  return d+" L"+path.at(-1).join(" ");
 }
 const tipTransform=(point,dx,dy)=>"translate("+point.join(" ")+") rotate("+Math.atan2(dy,dx)*180/Math.PI+")";
 function ribbon(b,p,i,on){
  const pts=p.map(k=>r.xy(k,b.n)),[dx,dy]=r.step(p,b.n),[x,y]=pts.at(-1),d=rounded(pts);
  const g=node("g",{class:"ribbon"+(!on?" locked":"")+(selected===i?" chosen":""),role:"button",tabindex:on?0:-1,"aria-disabled":!on,"aria-label":"Ribbon "+(i+1)+", arrow "+(dx===1?"right":dx===-1?"left":dy===1?"down":"up")});
  const trail=node("path",{class:"trail",d}),tip=node("path",{class:"tip",d:"M-.13 -.24 L.30 0 -.13 .24 -.03 0 Z",transform:tipTransform([x,y],dx,dy)}),hit=node("path",{class:"hit",d});
  g.append(trail,tip,hit);g.dataset.i=i;
  if(on){g.onclick=()=>tap(i,g,pts,trail,tip,[dx,dy]);g.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();g.onclick()}}}
  return g;
 }
 function render(){
  const {board:b,taps,level,kind}=state,s=r.replay(b,taps),svg=$("board");
  drawPip(s.strikes);showProof();
  $("levelTag").textContent=(kind==="trap"?"Friend’s trap":kind==="rescue"?"Friend’s run":"Level "+(level+1)+" / 5");
  $("levelTitle").textContent=r.names[level];
  svg.setAttribute("viewBox",[-.74,-.74,b.n+.48,b.n+.48].join(" "));
  svg.replaceChildren(...b.paths.flatMap((p,i)=>editing||s.active[i]?[ribbon(b,p,i,editing||!s.ended)]:[]));
  $("share").hidden=s.ended||editing;$("trap").hidden=!!s.left||editing;$("next").hidden=!!s.left||editing||level===4;
  $("left").hidden=$("right").hidden=$("cancel").hidden=!editing;$("reset").hidden=editing;
  [...$("levels").children].forEach((v,i)=>v.setAttribute("aria-current",String(i===level)));
 }
 function tap(i,g,pts,trail,tip,[dx,dy]){
  if(busy)return;
  if(editing){selected=i;render();status("Ribbon "+(i+1)+" selected. Which way should its tip bend?");return}
  const before=r.replay(state.board,state.taps);if(before.ended||!before.active[i])return;
  state.taps.push(i);didMove=true;const s=r.replay(state.board,state.taps);
  if(s.strikes!==before.strikes){
   render();$("board").querySelector('[data-i="'+i+'"]')?.classList.add("warn");
   $("board").querySelector('[data-i="'+s.hit+'"]')?.classList.add("warn");
   status(s.ended?"Strike four. Pip went poof. Start over to try again.":"Blocked! Another ribbon is in the way.");return;
  }
  const complete=()=>{
   busy=false;render();
   if(!s.left){status(state.kind==="rescue"?"Run rescued! Set a trap and pass it on.":"Board cleared! Set a trap or try the next level.");return}
   status(s.left+" "+(s.left===1?"ribbon":"ribbons")+" left.");
  };
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){complete();return}
  const token=epoch, own=trail.getTotalLength(), [x,y]=pts.at(-1), edge=state.board.n-.26;
  const toEdge=dx===1?edge-x:dx===-1?x+.74:dy===1?edge-y:y+.74;
  // Extend past the clipped board so the tail leaves before the ribbon is removed.
  const travel=toEdge+.5, distance=own+travel, duration=Math.min(760,Math.max(480,420+distance*26));
  busy=true;g.classList.add("exiting");
  trail.setAttribute("d",rounded(pts)+" L"+[x+dx*travel,y+dy*travel].join(" "));
  trail.style.strokeDasharray=own+" "+(distance+1);
  trail.style.strokeDashoffset="0";
  let started;
  requestAnimationFrame(function animate(now){
   if(token!==epoch)return;
   started??=now;
   const pct=Math.min(1,(now-started)/duration),slide=distance*pct*pct*(3-2*pct);
   trail.style.strokeDashoffset=String(-slide);
   const front=Math.min(travel,slide);
   tip.setAttribute("transform",tipTransform([x+dx*front,y+dy*front],dx,dy));
   if(pct<1)requestAnimationFrame(animate);else complete();
  });
 }
 function turn(dir){
  if(selected<0){status("Tap a ribbon first.");return}
  const b=r.trap(state.board,r.replay(state.board,state.taps).clean,selected,dir);
  if(!b){status("That bend either leaves the old route open or makes the board impossible. Try another ribbon.");return}
  editing=false;selected=-1;render();exportRun("trap",b,[],["PublishTrap",{oldWire:r.wire(state.board),oldOrder:r.replay(state.board,state.taps).clean.join(","),newWire:r.wire(b)}]);status("Trap ready. Your old order no longer works, but there is a way out.");
 }
 r.names.forEach((name,i)=>{const b=document.createElement("button"),n=document.createElement("b");n.textContent="0"+(i+1);b.append(n,document.createTextNode(name));b.onclick=()=>start(i);$("levels").append(b)});
 $("share").onclick=()=>{if(busy)return;exportRun("rescue",state.board,state.taps,["PublishRun",{wire:r.wire(state.board),history:state.taps.join(",")}]);status("This handoff carries the exact ribbons you cleared and all strikes used.")};
 $("reset").onclick=()=>load({...state,taps:state.inherited});
 $("next").onclick=()=>start(state.level+1);
 $("trap").onclick=()=>{editing=true;selected=-1;render();status("Pick a ribbon. Its tip can turn left or right into a free spot.")};
 $("cancel").onclick=()=>{editing=false;selected=-1;render();status("Board cleared.")};
 $("left").onclick=()=>turn(-1);$("right").onclick=()=>turn(1);
 $("open").onclick=()=>{try{load(parse($("codeInput").value));$("openPanel").open=false}catch(e){status(e.message||"That code couldn’t be opened.")}};
 $("copy").onclick=async()=>{const el=$("payload");el.select();try{await navigator.clipboard.writeText(el.value);status("Copied. Send it to a friend.")}catch{if(document.execCommand("copy"))status("Copied. Send it to a friend.");else status("Selected. Copy and send it to a friend.")}};
 const sampleBoard=r.levels[2], sampleOrder=r.solution(sampleBoard);
 $("sample").onclick=()=>load({board:sampleBoard,taps:onyx?.demo.prefix||[2,2,0,1,2],level:2,kind:"rescue",proof:onyx?.demo.id||null});
 $("sampleTrap").onclick=()=>load({board:r.trap(sampleBoard,sampleOrder,3,-1),level:2,kind:"trap",proof:onyx?.demo.trap||null});
 if(onyx){
   $("sampleText").textContent="Open a saved run or trap already recorded on Onyx.";
   $("chainNote").textContent="Onyx testnet · Play without a wallet. Publishing new proofs requires a testnet signature.";
 }
 function openFromLocation(){
  const code=location.hash.slice(1);
  try{if(code)load(parse(code));else start(0)}catch{start(0);status("That challenge link couldn’t be opened. Here’s the first level.")}
 }
 window.addEventListener("hashchange",openFromLocation);
 openFromLocation();
})();
