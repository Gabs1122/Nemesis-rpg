// Bestiario: 10 criaturas x 10 variantes. Cada dibujo es media figura que se refleja.
// a = cuerpo, b = sombra, w = cuernos y dientes, e = ojos
const BEASTS=[
["Goblin",50,8,"Puñalada sucia","#6a9a4a","........ .....aaa a...aaaa aa.aaaaa .aaaaeaa ..aaaaaa ...aawww ....aaaa ...bbbbb ..abbbbb ..a.bbbb ....bb.. ....aa.. ...aaa.."],
["Lobo",65,10,"Mordisco salvaje","#77778a",".a...... .aa..... .aba.... .aaaaaaa aaaaaaaa aaeeaaaa aaaaaaaa .aaaaaaa ..aawwbb ...awwbb ....wwbb .....aww ......aa ........"],
["Dragón",110,15,"Aliento ancestral","#a8434e",".w...... ..w..... b..w.aaa bb..aaaa bbb.aeaa bbbbaaaa bbbbbaaa bbbb.www bbb.aaww bb.aaaww b..aa.ww ...aa.aa ..aaa.aa ..w.w..."],
["Hidra",100,13,"Tres fauces","#3f8c80",".aa..... aeaa..aa aaaa.aea .ww..aaa ..aa..ww ..aa..aa ...aa.aa ...aaaaa ..aaaaww .aaaaaww .aaaaaww aaaaaaaa aa.aa.aa ........"],
["Kitsune",70,11,"Fuego fatuo","#d88a3a",".a...... .awa.... .awwa... .aaaaaaa w.aaeaaa ww.aaaaa www.awww wwa..aww .wa.aaww ..aaaaww ...aaaaw ...aa.aa ..www.ww ........"],
["Gólem",120,12,"Puño de piedra","#8a7a66","........ .....aaa .....aee .....aaa .aaaabbb aaaaaaab aaaaaaaw aa..aaaa aa..aaaa bbb.aaaa bbb.bbbb ....aaa. ...aaaa. ...bbbb."],
["Arpía",65,11,"Canto cortante","#8a5aa8","......ww .....www b....wew bb...www bbb...ww bbbb.aaa bbbbaaaa .bbbbaaa ..bb.aaa .b....aa ......a. ......a. .....www ........"],
["Espectro",75,12,"Lamento helado","#8fb4c8","......aa ....aaaa ...aaaaa ...abbaa ..aabeea ..aaabba ..aaaaab a.aaaaaa aaaaaaaa .a.aaaaa ...aaaaa ..a.aaaa ....a.aa ......a."],
["Basilisco",85,13,"Mirada pétrea","#9a9a35",".....w.w .....www ....aaaa ....aeaa ....aaaa .....www ......aa .....aaw ..aaaaaw .aaaaaaa aab...aa aabbbbaa .aaaaaaa ...bbbbb"],
["Grifo",95,14,"Garra del cielo","#c2a04a","......aa b....www bb...wew bbb..wwa bbbb..ww bbbbbaaa bbbbaaaa .bbbaaaa ..b.aaaa ....aaaa ...aa.aa ...aa.aa ..www.ww ........"]];
const VARIANTS=[["",0,null],["de ceniza",300,"#ffffff"],["de hielo",190,"#7fe0ff"],["de brasa",15,"#ff7a3a"],["del pantano",100,"#9cff6a"],["de la tormenta",230,"#8f9bff"],["de sangre",350,"#ff4a6a"],["del abismo",270,"#b060ff"],["astral",160,"#6affd8"],["de oro",45,"#ffd45a"]];
const cache={};
function sprite(i,v){
 const key=i+"-"+v;if(cache[key])return cache[key];
 const c=document.createElement("canvas");c.width=c.height=18;const g=c.getContext("2d");
 const [,hue,aura]=VARIANTS[v],body=BEASTS[i][4],rows=BEASTS[i][5].split(" ");
 const px=(x,y,color)=>{g.fillStyle=color;g.fillRect(x+1,y+2,1,1);g.fillRect(16-x,y+2,1,1);};
 if(aura){g.shadowColor=aura;g.shadowBlur=3;}
 rows.forEach((r,y)=>[...r].forEach((t,x)=>{
  if(t===".")return;
  g.filter=v&&t!=="e"&&t!=="w"?`hue-rotate(${hue}deg)`:"none";
  px(x,y,t==="a"?body:t==="b"?"#453653":t==="w"?"#eee6d0":"#5ff0ff");
 }));
 return cache[key]=c.toDataURL();
}
state.seen=state.seen||{};
function makeFoe(i,v){
 const [name,hp,attack,skill]=BEASTS[i],power=1+v*.15,max=Math.round(hp*power);
 return {name:`${name} ${VARIANTS[v][0]}`.trim(),icon:"",img:sprite(i,v),hp:max,maxHp:max,attack:Math.round(attack*(1+v*.08)),skill};
}
newFoe=function(){
 const i=Math.floor(Math.random()*BEASTS.length),v=Math.floor(Math.random()*Math.min(10,state.level+1));
 state.seen[i+"-"+v]=1;state.enemy=makeFoe(i,v);
};
function openBestiary(){
 const n=Object.keys(state.seen).length;
 sheet.innerHTML=`<h2>Bestiario</h2><p>Descubiertos: ${n} de 100</p>`+BEASTS.map((b,i)=>`<h3>${b[0]}</h3><div class="beasts">`+VARIANTS.map((v,j)=>state.seen[i+"-"+j]?`<figure><img src="${sprite(i,j)}" alt=""><figcaption>${v[0]||"común"}</figcaption></figure>`:`<figure><span>?</span><figcaption>???</figcaption></figure>`).join("")+`</div>`).join("")+`<button id="shut">Cerrar</button>`;
 if(!sheet.open)sheet.showModal();
 $("shut").onclick=()=>sheet.close();
}
$("journalBtn").onclick=openBestiary;
