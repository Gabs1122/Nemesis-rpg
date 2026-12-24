// Bestiario: 50 criaturas x 3 variantes, dibujos en monsters.webp (casillas de 180x104)
const NAMES="Fenrir,Quetzal,Mantícora,Behemoth,Kirin,Kujira,Basilisco,Anzu,Yilbegan,Gárgola,Quimera,Jormungand,Ammit,Ortro,Simurgh,Kraken,Roc,Arpía,Nuckelavee,Wyvern,Minotauro,Hidra,Catoblepas,Sleipnir,Chupacabras,Grifo,Qilin,Ajolote abisal,Fénix,Troll de roca,Caribdis,Behemoth alado,Ajolote dragón,Escorpión real,Cerbero,Pesadilla,Anfisbena,Cocatriz,Gashadokuro,Leviatán,Pegaso,Cthulhu,Esfinge,Jabalí de Erimanto,Bestia valquiria,Barghest,Limo gigante,Dragón oriental,Wendigo,Fafnir".split(",");
const RANK=["","II","III"],cache={},atlas=new Image();atlas.src="monsters.webp";
function sprite(i,v){
 const key=i+"-"+v;if(cache[key])return cache[key];
 if(!atlas.complete||!atlas.naturalWidth)return "";
 const c=document.createElement("canvas");c.width=180;c.height=104;
 c.getContext("2d").drawImage(atlas,v*180,i*104,180,104,0,0,180,104);
 return cache[key]=c.toDataURL();
}
state.seen2=state.seen2||{};
newFoe=function(){
 // al subir de nivel aparecen más criaturas y variantes más fuertes
 const i=Math.floor(Math.random()*Math.min(50,5+state.level*3)),v=Math.floor(Math.random()*(state.level>=6?3:state.level>=3?2:1));
 const power=(1+v*.3)*(1+(state.level-1)*.08),hp=Math.round((50+(i%10)*5)*power),img=sprite(i,v);
 state.seen2[i+"-"+v]=1;
 state.enemy={name:`${NAMES[i]} ${RANK[v]}`.trim(),icon:img?"":"👾",img,hp,maxHp:hp,attack:Math.round((8+i%5)*(1+v*.2)*(1+(state.level-1)*.05)),skill:`Furia de ${NAMES[i]}`};
};
function openBestiary(){
 sheet.innerHTML=`<h2>Bestiario</h2><p>Descubiertos: ${Object.keys(state.seen2).length} de 150</p>`+NAMES.map((n,i)=>`<h3>${i+1}. ${[0,1,2].some(v=>state.seen2[i+"-"+v])?n:"???"}</h3><div class="beasts">`+[0,1,2].map(v=>state.seen2[i+"-"+v]?`<img src="${sprite(i,v)}" alt="${n} ${RANK[v]}">`:`<span>?</span>`).join("")+`</div>`).join("")+`<button id="shut">Cerrar</button>`;
 if(!sheet.open)sheet.showModal();
 $("shut").onclick=()=>sheet.close();
}
$("journalBtn").onclick=openBestiary;
