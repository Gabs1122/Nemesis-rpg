// Continente: cada salida es "x,y,destino,x de llegada,y de llegada"
const NAMES_M={forest:"Bosque de Ceniza",village:"Puerto Lunaria",inn:"Posada",ruins:"Ruinas Verdes",city:"Ciudadela",castle:"Castillo",desert:"Desierto Rojo",mines:"Aldea Minera",ice:"Gruta de Hielo",arena:"Santuario"};
const WORLD={
village:["port",["130,90 150,180 230,235 330,275 430,300 500,340 420,390 370,440 430,500 500,540 600,480 740,455 870,450 930,470 990,520 1070,560","870,450 960,370 1000,280 1025,200 1025,50"],["130,90,forest,250,645","500,540,inn,763,620","1025,50,mines,830,640"]],
inn:["inn",["763,700 763,620 750,590 600,600 300,600","450,600 450,300 330,290","750,590 920,600 920,300 1000,260"],["763,700,village,560,505"]],
ruins:["ruins",["650,730 650,650 670,540 670,450 670,360","670,540 500,560 440,450 240,430 200,380 200,300 225,200","670,360 850,380 1140,370 1145,290 1140,200"],["650,730,forest,1140,655","1140,200,city,260,615"]],
city:["city",["200,650 300,590 380,520 480,440 420,370 450,310 520,320 600,310","480,440 600,450 720,490 940,470 1000,500 1100,600 1170,700"],["200,650,ruins,1140,270","600,310,castle,670,670","1170,700,desert,150,595"]],
castle:["castle",["670,735 670,620 460,600 480,540 500,470 560,420 560,350 670,340 670,250","670,620 860,600 870,520 790,430 780,350 670,340","250,340 670,340 990,310"],["670,735,city,540,320"]],
desert:["desert",["60,620 250,590 420,600 500,540 580,430 620,300 610,200 660,130 760,110 850,170 920,240 1000,300 1180,300","580,430 800,400 950,480 1200,520","800,400 1000,380 1000,300"],["60,620,city,1110,610"]],
mines:["mines",["900,690 830,640 760,600 670,560 600,530 620,470 680,430","670,560 520,600 300,520 90,430 140,340 200,270 300,240 450,170 690,140 880,230 1100,300 1260,450","600,530 560,420 520,350 525,285"],["900,690,village,1025,120","525,285,ice,260,620"]],
ice:["ice",["190,620 460,610 600,600 650,560 655,470 655,200 520,195","330,375 655,375","190,620 200,500 200,310 150,230","655,195 760,195"],["190,620,mines,540,350"]]};
for(const[k,[img,paths,exits]]of Object.entries(WORLD)){
 const m={img:img+".webp",r:k==="inn"||k==="castle"?34:28,paths,image:new Image()};m.image.src=m.img;
 m.seg=paths.flatMap(p=>{const q=p.split(" ").map(s=>s.split(",").map(Number));return q.slice(1).map((b,i)=>[q[i],b]);});
 m.exits=exits.map(e=>{const[x,y,to,ax,ay]=e.split(",");return{x:+x,y:+y,to,ax:+ax,ay:+ay};});
 MAPS[k]=m;EXITS[k]=m.exits.map(e=>[e.x,e.y,NAMES_M[e.to]]);
}
MAPS.forest.paths.push("1100,662 1200,645");
MAPS.forest.exits=[{x:200,y:650,to:"village",ax:170,ay:185},{x:1200,y:642,to:"ruins",ax:650,ay:665}];
EXITS.forest=[[215,645,"◀ Puerto"],[1190,640,"Ruinas ▶"],[466,170,"▲ Santuario"]];
// si la partida estaba fuera de un camino, vuelve a la entrada
if(!MAPS[state.w.map]||!walkable(MAPS[state.w.map],state.w.x,state.w.y))state.w={map:"forest",x:300,y:645};
[[470,470],[640,475],[500,330],[870,450],[960,490],[1000,290]].forEach(([x,y],i)=>{PEOPLE[i][1]=x;PEOPLE[i][2]=y;});
const prevUse=use;use=function(){
 const w=state.w,m=MAPS[w.map],e=(m.exits||[]).find(e=>Math.hypot(w.x-e.x,w.y-e.y)<30);
 if(e){travel({map:e.to,x:e.ax,y:e.ay},NAMES_M[e.to]);return;}
 if(w.map==="forest"||w.map==="arena")return prevUse();
 if(w.map==="village"){const i=PEOPLE.findIndex(([,x,y])=>Math.hypot(w.x-x,w.y-y)<34);if(i>=0&&i!==near){dir=target=null;talk[i]();}near=i;return;}
 if(w.map==="inn"){if(Math.hypot(w.x-920,w.y-600)<40){if(near!==9){dir=target=null;talk[2]();}near=9;}else near=-1;return;}
 if(!["city","castle"].includes(w.map)&&walked>300&&Math.random()<.02){walked=0;dir=target=null;fight(false);}
};
const mapDraw=draw;draw=function(){
 mapDraw();if(state.w.map!=="village")return;
 const w=state.w,c=cv.getContext("2d"),k=cv.width/vw,ox=Math.max(0,Math.min(1344-vw,w.x-vw/2)),oy=Math.max(0,Math.min(756-vh,w.y-vh/2));
 for(const[n,x,y,color]of PEOPLE){const a=(x-ox)*k,b=(y-oy)*k;c.fillStyle=color;c.fillRect(a-7*k,b-22*k,14*k,22*k);c.beginPath();c.fillStyle="#e8c0a0";c.arc(a,b-29*k,8*k,0,7);c.fill();c.fillStyle="#fff";c.font=`${11*k}px serif`;c.fillText(n.split(",")[0],a,b-45*k);}
};
drawMap=draw;
const mapRender=render;render=function(){
 mapRender();const m=MAPS[state.w.map];if(state.enemy.boss||!m)return;
 const s=document.querySelector(".stage").style;s.backgroundImage=`linear-gradient(#0b091233,#0b091277),url(${m.img})`;s.backgroundSize="260%";s.backgroundPosition="50% 60%";
};
// Menú principal
state.time=state.time||0;setInterval(()=>state.time++,1000);
const skin=document.createElement("style");skin.textContent=`.head,.foot2{display:flex;justify-content:space-between;gap:8px}.box{border:3px ridge #b8bcd8;border-radius:8px;padding:8px;margin-bottom:8px;background:#17235f}
.card{display:flex;gap:10px}.face{width:76px;height:96px;object-fit:cover;object-position:top;border:2px solid #b8bcd8;background:#0c1248}.card>div{flex:1;min-width:0}.cmds{display:grid;grid-template-columns:1fr 1fr}#sheet .cmds button{font-weight:700;text-transform:uppercase}
#sheet .bar.hp i{background:linear-gradient(90deg,#2fa98a,#9be06a)}#sheet .bar.mp i{background:linear-gradient(90deg,#8a5ae0,#4fd0ff)}#sheet .bar i{background:#ffd23f}`;
document.body.append(skin);
const card=(img,n,job,lv,bars)=>`<div class="box card"><img class="face" src="${img}" alt=""><div><b>${n}</b><br><small>${job} · NV ${lv}</small>${bars}</div></div>`;
const back=(title,html)=>panel(`<div class="box"><h2>${title}</h2>${html}</div>`+btn("m","◀ Menú"),{m:()=>menu2.onclick()});
menu2.onclick=()=>{
 const t=state.time,clock=[t/3600,t/60%60,t%60].map(n=>String(Math.floor(n)).padStart(2,"0")).join(":");
 panel(`<div class="box head"><b>MENÚ PRINCIPAL</b><span>${NAMES_M[state.w.map]}</span></div>`
 +card(pic(0,state.heroForm),HERO,"Guerrero Sombrío",state.level,bar("HP",state.hp,state.maxHp,"hp")+bar("MP",state.essence,maxMp(),"mp")+bar("EXP",state.xp,state.xpNext,""))
 +card(azPic(),"AZURE","Lobo Espiritual",state.azureLevel,bar("HP",state.azureHp,state.azureMaxHp,"hp"))
 +`<div class="box cmds">${btn("i","☞ Objetos")}${btn("h","Habilidades")}${btn("e","Equipo")}${btn("s","Estado")}${btn("a","Almas")}${btn("p","Mapa")}${btn("g","Guardar")}</div><div class="box foot2"><span>TIEMPO ${clock}</span><span>ORO ${state.gold} G</span></div>`,
 {i:openItems,s:openStatus,a:openBestiary,g:()=>{save();sheet.close();},
  h:()=>back("Habilidades",["Gula",...state.skills].map(escapeHtml).join("<br>")),
  e:()=>back("Equipo",`Arma: Katana espiritual +${state.weapon}`),
  p:()=>panel(`<div class="box"><h2>Mapa del continente</h2><p>Viaje rápido para pruebas</p>${Object.keys(WORLD).concat("forest").map(k=>btn(k,NAMES_M[k])).join("")}</div>`,Object.fromEntries(Object.keys(WORLD).concat("forest").map(k=>[k,()=>{sheet.close();const q=k==="forest"?[300,645]:WORLD[k][1][0].split(" ")[1].split(",").map(Number);travel({map:k,x:q[0],y:q[1]},NAMES_M[k]);}])))});
};
render();
