// Personajes, formas, estado e inventario
const HERO="Jesús Gabriel",cut={};var art=new Image();
const HF=[["Guerrero sombrío",1,1],["Sombrío Kitsune",4,1.2],["Llama espiritual",7,1.45]];
const AF=[["Base",1],["Luna",3],["Furia",5]];
state.heroForm=state.heroForm||0;state.azMode=state.azMode||"auto";state.azWolf=!!state.azWolf;state.azForm=state.azForm||0;
if(state.items.elixir===undefined)state.items.elixir=1;
const maxMp=()=>50+state.level*10;
function pic(r,c){
 const k=r+"-"+c;if(cut[k])return cut[k];if(!art.complete||!art.naturalWidth)return "";
 const v=document.createElement("canvas");v.width=240;v.height=320;v.getContext("2d").drawImage(art,c*240,r*320,240,320,0,0,240,320);
 return cut[k]=v.toDataURL();
}
const azPic=()=>pic(state.azWolf?2:1,state.azForm);
function paint(){
 state.essence=Math.min(state.essence,maxMp());$("essenceText").textContent=`${state.essence} / ${maxMp()}`;
 if(!pic(0,0))return;
 $("hero").innerHTML=`<img src="${pic(0,state.heroForm)}" alt=""><b>${HERO}</b>`;
 $("ally").innerHTML=`<img src="${azPic()}" alt=""><b>Azure</b>`;
 document.querySelector(".companion-avatar").innerHTML=`<img src="${azPic()}" alt="">`;
}
const oldRender=render;render=function(){oldRender();paint();};
const oldHit=hit;hit=function(d,s){oldHit(s.startsWith("Azure")?d:Math.round(d*HF[state.heroForm][2]),s);};
azureTurn=function(){
 if(!state.enemy.hp||!state.azureHp)return;
 const low=state.hp<state.maxHp*.4,lv=state.azureLevel;
 // en automático ella elige forma según el peligro
 if(state.azMode==="auto")state.azWolf=!!state.enemy.boss||state.enemy.hp>state.enemy.maxHp*.5;else state.azWolf=state.azMode==="wolf";
 state.azForm=low&&lv>=3?1:lv>=5&&(state.enemy.boss||state.azureHp<state.azureMaxHp*.5)?2:0;
 const form=`Azure (${state.azWolf?"lobo":"humana"} ${AF[state.azForm][0]})`;
 if(low){state.hp=Math.min(state.maxHp,state.hp+(state.azForm===1?32:18)+lv*2);log(`${form} te cura.`,"AZURE");}
 else hit(Math.round((7+lv*2)*(state.azWolf?1.3:1)*(state.azForm===2?1.5:1)),`${form} ataca`);
 if(!state.enemy.hp){state.azureLevel++;log(`Azure sube al nivel ${state.azureLevel}.`,"AZURE");}
};
const bar=(n,v,m,c)=>`<div class="stat-line"><span>${n}</span><b>${v} / ${m}</b></div><div class="bar ${c}"><i style="width:${100*v/m}%"></i></div>`;
function show(html){
 sheet.innerHTML=html+`<button data-a="close">Cerrar</button>`;
 sheet.querySelectorAll("button").forEach(b=>b.onclick=()=>{
  const [a,v]=b.dataset.a.split(":");
  if(a==="close")return sheet.close();
  if(a==="hero"){state.heroForm=+v;}
  if(a==="az"){state.azMode=v;if(v!=="auto")state.azWolf=v==="wolf";}
  if(a==="use"){
   state.items[v]--;
   if(v!=="ether")state.hp=v==="elixir"?state.maxHp:Math.min(state.maxHp,state.hp+40);
   if(v!=="potion")state.essence=v==="elixir"?maxMp():Math.min(maxMp(),state.essence+25);
  }
  render();saveQuiet();a==="use"?openItems():openStatus();
 });
 if(!sheet.open)sheet.showModal();
}
const opt=(a,label,on,off)=>`<button data-a="${a}" class="${on?"sel":""}" ${off?"disabled":""}>${label}</button>`;
function openStatus(){
 const s=state;
 show(`<img class="portrait" src="${pic(0,s.heroForm)}" alt=""><h2>${HERO}</h2><p>Nivel ${s.level} · ${HF[s.heroForm][0]}</p>
 ${bar("HP",s.hp,s.maxHp,"hp")}${bar("MP",s.essence,maxMp(),"mp")}${bar("EXP",s.xp,s.xpNext,"")}
 <h3>Transformación</h3>${HF.map((f,i)=>opt("hero:"+i,s.level>=f[1]?f[0]:`${f[0]} (nivel ${f[1]})`,i===s.heroForm,s.level<f[1])).join("")}
 <img class="portrait" src="${azPic()}" alt=""><h2>Azure</h2><p>Nivel ${s.azureLevel} · Luna en nivel 3, Furia en nivel 5</p>
 ${bar("HP",s.azureHp,s.azureMaxHp,"hp")}
 ${opt("az:auto","Ella decide",s.azMode==="auto")}${opt("az:human","Forma humana",s.azMode==="human")}${opt("az:wolf","Forma lobo",s.azMode==="wolf")}`);
}
function openItems(){
 const list=[["potion","🧪","Poción","Recupera 40 HP"],["ether","🔷","Éter","Recupera 25 MP"],["elixir","🌟","Elixir","Llena HP y MP"]];
 show(`<h2>Inventario</h2>${bar("HP",state.hp,state.maxHp,"hp")}${bar("MP",state.essence,maxMp(),"mp")}`+list.map(([k,ic,n,d])=>`<div class="item"><span>${ic}</span><div><b>${n} × ${state.items[k]}</b><small>${d}</small></div>${opt("use:"+k,"Usar",false,!state.items[k]||state.inBattle||!state.hp)}</div>`).join("")+`<div class="item"><span>⚔</span><div><b>Katana espiritual</b><small>Arma equipada</small></div></div>${state.inBattle?"<p>En batalla usa el botón Objeto.</p>":""}`);
}
$("characterBtn").onclick=openStatus;
const nav=document.createElement("button");nav.innerHTML="<span>🎒</span>Inventario";nav.onclick=openItems;document.querySelector(".bottom-nav").append(nav);
document.querySelector(".inventory-section").hidden=true;
document.querySelector(".hero-caption h2").textContent=HERO;
document.querySelector(".hero-caption .tag").textContent="GUERRERO SOMBRÍO";
document.querySelector(".hero-caption p").textContent="Su katana recuerda cada alma que ha cortado.";
art.onload=render;art.src="chars.webp";render();
