(()=>{
if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
const SVG='<svg viewBox="0 0 48 40"><g class="w" fill="#F2C444"><path d="M24 20C20 6 6 2 3 10c-3 9 6 14 21 10z"/><path d="M24 20C20 34 10 38 7 32c-2-6 5-12 17-12z"/><path d="M24 20C28 6 42 2 45 10c3 9-6 14-21 10z"/><path d="M24 20C28 34 38 38 41 32c2-6-5-12-17-12z"/></g><rect x="23" y="12" width="2" height="18" rx="1" fill="#F2C444"/></svg>';
const layer=document.createElement("div");layer.className="bf-layer";layer.setAttribute("aria-hidden","true");document.body.appendChild(layer);
const r=(a,b)=>a+Math.random()*(b-a);
function fly(el){
  const W=innerWidth,H=innerHeight,s=r(24,38);
  el.style.width=el.style.height=s+"px";
  const fromLeft=Math.random()<.5;
  let x=fromLeft?-60:W+60,y=r(H*.15,H*.85);
  const pts=[[x,y]];const n=6;
  for(let i=1;i<=n;i++){x+=(fromLeft?1:-1)*(W+120)/n;y=Math.min(H-40,Math.max(20,y+r(-H*.22,H*.22)));pts.push([x,y]);}
  const kf=pts.map((p,i)=>({transform:`translate(${p[0]}px,${p[1]}px) rotate(${fromLeft?70:-70}deg)`,offset:i/n}));
  const a=el.animate(kf,{duration:r(9000,15000),easing:"ease-in-out",fill:"forwards"});
  a.onfinish=()=>{el.style.opacity=0;setTimeout(()=>fly(el),r(6000,22000))};
  el.style.opacity=.95;
}
for(let i=0;i<4;i++){
  const el=document.createElement("span");el.className="bf";el.innerHTML=SVG;el.style.opacity=0;layer.appendChild(el);
  setTimeout(()=>fly(el),r(1500,12000)+i*3000);
}
})();