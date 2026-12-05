"use strict";
const Relay=(()=>{
const names=["First Curl","Loop-de-Loop","The Tangle","Snarl","Last Knot"];

const inBoard=(x,y,n)=>x>=0&&y>=0&&x<n&&y<n;
const id=(x,y,n)=>y*n+x;
const xy=(k,n)=>[k%n,Math.floor(k/n)];
function occupancy(b){const cells=Array(b.n*b.n).fill(-1);b.paths.forEach((p,i)=>p.forEach(k=>{cells[k]=i}));return cells}
function step(p,n){const [x,y]=xy(p.at(-1),n),[u,v]=xy(p.at(-2),n);return [x-u,y-v]}
function blocker(b,active,i,cells=occupancy(b)){
 let [x,y]=xy(b.paths[i].at(-1),b.n),[dx,dy]=step(b.paths[i],b.n);
 for(x+=dx,y+=dy;inBoard(x,y,b.n);x+=dx,y+=dy){const k=cells[id(x,y,b.n)];if(k>=0&&active[k])return k}return -1;
}
function validate(b){
 if(!b||!Number.isInteger(b.n)||b.n<4||b.n>12||!Array.isArray(b.paths)||!b.paths.length||b.paths.length>32)throw Error("Invalid board.");
 const used=new Set();
 for(const path of b.paths){
  if(!Array.isArray(path)||path.length<2||path.length>25)throw Error("Invalid ribbon.");
  for(let i=0;i<path.length;i++){
   const k=path[i];if(!Number.isInteger(k)||k<0||k>=b.n*b.n||used.has(k))throw Error("Ribbons cannot overlap.");
   if(i){const [x,y]=xy(k,b.n),[u,v]=xy(path[i-1],b.n);if(Math.abs(x-u)+Math.abs(y-v)!==1)throw Error("A ribbon must stay connected.")}
   used.add(k);
  }
 }
 return b;
}
function solution(b){
 validate(b);const active=b.paths.map(()=>true),cells=occupancy(b),out=[];
 for(let j=0;j<b.paths.length;j++){
  const i=active.findIndex((on,k)=>on&&blocker(b,active,k,cells)===-1);
  if(i<0)return null;active[i]=false;out.push(i);
 }return out;
}
function replay(b,taps){
 validate(b);if(!Array.isArray(taps)||taps.length>b.paths.length+4)throw Error("Invalid run length.");
 const active=b.paths.map(()=>true),cells=occupancy(b),clean=[];let strikes=0,left=active.length,hit=-1;
 for(const i of taps){
  if(strikes===4||!left||!Number.isInteger(i)||i<0||i>=active.length||!active[i])throw Error("Tap is not part of an active run.");
  hit=blocker(b,active,i,cells);
  if(hit!==-1)strikes++;else{active[i]=false;left--;clean.push(i)}
 }
 return {left,strikes,active,clean,hit,ended:!left||strikes===4};
}
function bent(b,i,turn){
 if(!b.paths[i]||!(turn===-1||turn===1))return null;
 const c=b.paths[i],[dx,dy]=step(c,b.n),[x,y]=xy(c.at(-1),b.n),nx=x-turn*dy,ny=y+turn*dx;
 if(!inBoard(nx,ny,b.n)||occupancy(b)[id(nx,ny,b.n)]!==-1||c.length===25)return null;
 return {n:b.n,paths:b.paths.map((p,k)=>k===i?[...p,id(nx,ny,b.n)]:p.slice())};
}
function trap(b,original,i,turn){
 const before=replay(b,original);
 if(before.left||before.strikes)return null;
 const next=bent(b,i,turn);
 if(!next||!solution(next))return null;
 const active=next.paths.map(()=>true),cells=occupancy(next);
 for(const k of original){if(blocker(next,active,k,cells)!==-1)return next;active[k]=false}
 return null;
}
function wire(b){validate(b);return [b.n,...b.paths.map(p=>p.join(","))].join(";")}
function fromWire(raw){
 if(typeof raw!=="string"||raw.length>700||!/^\d{1,2}(;\d{1,3}(,\d{1,3})+)+$/.test(raw))throw Error("Invalid board code.");
 const [n,...paths]=raw.split(";");return validate({n:Number(n),paths:paths.map(p=>p.split(",").map(Number))});
}
const levels=[{"n":5,"paths":[[0,5,10,11,12,7,2],[6,1],[4,9,14,13],[16,21,22,23]]},{"n":7,"paths":[[0,7,14,15,16,9,2],[8,1],[3,4,5,12,19,18,17],[6,13,20,27,26],[21,28,35,36,37,30,23],[22,29],[24,25,32,39,38],[33,34,41,48],[42,43,44,45,46]]},{"n":9,"paths":[[0,9,18,19,20,11,2],[10,1],[3,4,5,14,23,22,21],[24,15,6,7,8,17,26,35,34,33],[25,16],[27,36,45,46,47,38,29],[28,37],[30,31,40,49,48],[32,41,50,51,52,43,44],[54,55,56,57,66,65,64,63,72],[58,59,60,69,78,77,76],[53,62,71,80,79,70,61],[67,68]]},{"n":10,"paths":[[53,43,44,45,46,36],[62,72,73,74,84,83],[82,92,91,81],[80,70,60,50],[48,49,39,29,28],[23,22,21,20,10,0,1],[3,4,14,13,12,2],[97,98,88,89,99],[47,37,27],[75,65,66,67,77,78],[24,25,35,34,33],[40,41,51,52,42,32,31],[64,54,55,56],[94,95,85,86,96],[9,8,7,6,16,15,5],[57,58,59],[18,19]]},{"n":11,"paths":[[59,58,57,46,47,48],[105,106,95,94,83,72,73],[114,103,102,113],[91,80,69,70,81,82,71],[51,52,53,42,41,40,39],[55,56,67,66],[30,31,20,9,10,21,32,43],[50,49,38,27,16,15],[101,90,79,78,89,100,99],[23,34,45,44,33,22,11],[60,61,62,63],[119,118,107,108,109],[2,13,12,1,0],[37,36,25],[74,75,64,65],[93,104,115],[87,86,97,98],[28,29,18],[112,111,110]]}];
return {names,levels,validate,solution,replay,trap,bent,wire,fromWire,xy,step};
})();
if(typeof module!=="undefined")module.exports=Relay;
