// Mapas de tiles cenitales de cero (v111, pedido de Nero 2026-12-29):
// el arte anterior de Bosque de Ceniza y Puerto Lunaria se bloquea y se
// sustituye por mapas sencillos tipo FF clásico, vista desde arriba,
// dibujados tile a tile por código con arte propio. Lo que se ve es lo
// que bloquea: hierba, caminos, plaza y puentes se caminan; árboles,
// agua, casas y rocas no. Sin imagen anterior debajo ni superpuesta.
// Las pantallas del Bosque usan el mismo mapa de tiles volteado, con su
// colisión volteada igual, para que tampoco quede arte viejo en el anillo.
(function(){
 const TS=48, GW=28, GH=16;
 const FOREST=[
 "TTTTTTTTTsTTTTTTTTTTTTTTTTTT",
 "T......ssassTTTTT..........T",
 "T.TTTT.sssssTTTTT...TTTTT..T",
 "T.TTTT.sspss.f......TTTTT..T",
 "T...p....p.....~~.......p..T",
 "p...pppfpppppppppppfppppp..p",
 "T.TTp....pTT...~~....TTTp..T",
 "T.TTp...mpTT...~~....TTTp..T",
 "T.TTp....p.....==.......p..T",
 "T...p~~..p.....~~.....sops.T",
 "T...pm~..pppppppppmppppppo.T",
 "T..TpT...p..f.====.....TpT.T",
 "T..TpTf..pTTT..~~...f..TpT.T",
 "T.ppppppppppppp==ppppppppp.T",
 "T..............~~.TTTT.....T",
 "TTTTpTTTTTTTTTTTTTpTTTTTpTTT"];
 const VILLAGE=[
 "TTpTTTTTTTTTTTTTTTTTTpTTTTTT",
 "T.....T........T.....p.....T",
 "p.pppppppppppppppppppp.....T",
 "T.p.RRRR..p.RRRR.....p.CCC.T",
 "T.p.HHDH..p.HHDHRRR..p.HDH.T",
 "T.p....T..p...f.HDH..p.....T",
 "T.ppplppppppppppppppfppppT.T",
 "T.p...fPPlpPPPPPPb...p.....T",
 "T.p.RRRPPPpPPWPPPP..RRRR...T",
 "T.p.HDHPPPpPPPPPPP..HHDH...T",
 "T.pT...RbRRPPPPPlP...pb...TT",
 "T.p....HHHDPPPPPPP==.p..pppp",
 "T.p###......~==~~~==.......T",
 "~~~~~~~~~~~~~~~~~~==~~~~~~~~",
 "~~~~~~~~~~~~~~~~~~==~~~~~~~~",
 "~~~~~~~~~~~~~~~~~~~~~~~~~~~~"];
 const SOLID=new Set("T~HRCWob#".split(""));
 const hash=(i,j)=>((i*37+j*61)%13)/13;

 const rnd=(i,j,n)=>{let x=Math.sin(i*127.1+j*311.7+n*74.7)*43758.5453;return x-Math.floor(x);};
 function paintTile(c,ch,i,j,zone,grid,frame){
  const x=i*TS,y=j*TS,h=rnd(i,j,1);
  const at=(di,dj)=>{const a=i+di,b=j+dj;return(a<0||b<0||a>=GW||b>=GH)?"T":grid[b][a];};
  const ell=(cx,cy,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x+cx,y+cy,rx,ry,0,0,7);c.fill();};
  const circ=(cx,cy,r,col)=>ell(cx,cy,r,r,col);
  const rr=(a,b,w,hh,r,col)=>{c.fillStyle=col;c.beginPath();c.roundRect(x+a,y+b,w,hh,r);c.fill();};
  // --- suelo base con textura: motas, briznas y manchas de luz ---
  const gA=zone==="village"?"#558f47":"#44744a",gB=zone==="village"?"#4a8140":"#3a6542";
  const grad=c.createLinearGradient(x,y,x,y+TS);
  grad.addColorStop(0,(i+j)%2?gA:gB);grad.addColorStop(1,(i+j)%2?gB:gA);
  c.fillStyle=grad;c.fillRect(x,y,TS,TS);
  for(let n=0;n<26;n++){const px=rnd(i,j,n)*TS,py=rnd(i,j,n+40)*TS;
    c.fillStyle=n%3?"rgba(20,50,25,.25)":"rgba(190,230,150,.20)";
    c.fillRect(x+px,y+py,2.4,2.4);}
  c.strokeStyle="rgba(30,70,35,.55)";c.lineWidth=1.4;c.beginPath();
  for(let n=0;n<9;n++){const px=4+rnd(i,j,n+80)*40,py=8+rnd(i,j,n+90)*38;
    c.moveTo(x+px,y+py);c.lineTo(x+px-2+rnd(i,j,n)*4,y+py-5-rnd(i,j,n+3)*4);}
  c.stroke();
  if(h>.62)ell(12+h*24,14+h*22,13,6,"rgba(255,240,180,.10)");
  if(h<.22)ell(24,30,16,8,"rgba(10,30,18,.16)");
  const dirtEdge=()=>{ // borde suave camino/hierba
    c.fillStyle="rgba(122,92,58,.55)";
    if(!"pP=".includes(at(0,-1)))c.fillRect(x,y,TS,5);
    if(!"pP=".includes(at(0,1)))c.fillRect(x,y+TS-5,TS,5);
    if(!"pP=".includes(at(-1,0)))c.fillRect(x,y,5,TS);
    if(!"pP=".includes(at(1,0)))c.fillRect(x+TS-5,y,5,TS);};
  const dirt=()=>{
    const dg=c.createLinearGradient(x,y,x+TS,y+TS);
    dg.addColorStop(0,"#a8845a");dg.addColorStop(.5,"#9a774e");dg.addColorStop(1,"#8a6a44");
    c.fillStyle=dg;c.fillRect(x,y,TS,TS);
    for(let n=0;n<34;n++){c.fillStyle=n%4?"rgba(90,64,38,.35)":"rgba(220,190,140,.35)";
      c.fillRect(x+rnd(i,j,n+7)*TS,y+rnd(i,j,n+17)*TS,2.6,2.2);}
    for(let n=0;n<5;n++)ell(7+rnd(i,j,n+21)*34,8+rnd(i,j,n+31)*32,3.4,2.4,n%2?"#7d6242":"#b99a6e");
    c.strokeStyle="rgba(110,82,50,.5)";c.lineWidth=3;c.beginPath();
    c.moveTo(x+4,y+16+h*8);c.quadraticCurveTo(x+24,y+12+h*14,x+44,y+18+h*8);c.stroke();
    dirtEdge();};
  switch(ch){
   case ".":break;
   case "f":{ // flores con tallo y pétalos
     for(let n=0;n<7;n++){const px=7+rnd(i,j,n+5)*34,py=12+rnd(i,j,n+15)*28;
       c.strokeStyle="#2e5c33";c.lineWidth=1.6;c.beginPath();
       c.moveTo(x+px,y+py+7);c.lineTo(x+px,y+py);c.stroke();
       const col=["#f2eef8","#e06a9a","#ffd45a","#b48ae0"][n%4];
       for(let q=0;q<5;q++)circ(px+Math.cos(q*1.257)*3.4,py+Math.sin(q*1.257)*3.4,2.8,col);
       circ(px,py,2.2,"#f5b93f");}break;}
   case "m":{ // seta con sombra y motas
     ell(24,40,14,4,"rgba(0,0,0,.30)");
     rr(19,27,10,13,4,"#e8dcc4");rr(19,27,4,13,3,"#c9b896");
     const mg=c.createRadialGradient(x+18,y+16,2,x+24,y+24,17);
     mg.addColorStop(0,"#a86ab8");mg.addColorStop(1,"#5f3570");
     c.fillStyle=mg;c.beginPath();c.arc(x+24,y+27,16,Math.PI,0);c.fill();
     circ(17,19,2.6,"#e8d8f2");circ(28,15,2,"#e8d8f2");circ(33,23,1.7,"#d8c0e8");break;}
   case "p":if(zone==="village"){ // calle empedrada densa tipo FF
       c.fillStyle="#4c4e66";c.fillRect(x,y,TS,TS);
       for(let r2=0;r2<4;r2++)for(let q=0;q<4;q++){
         const px=q*12+((r2%2)*6-3),py=r2*12;
         const tone=104+Math.floor(rnd(i*4+q,j*4+r2,6)*40);
         c.fillStyle=`rgb(${tone},${tone+4},${tone+30})`;
         c.beginPath();c.roundRect(x+px+1,y+py+1,10.4,10.4,3.4);c.fill();
         c.fillStyle="rgba(255,255,255,.20)";c.fillRect(x+px+2.4,y+py+2,5,1.8);}
       dirtEdge();
     }else dirt();break;
   case "P":{ // plaza: adoquines redondeados con luz y junta
     c.fillStyle="#55576a";c.fillRect(x,y,TS,TS);
     for(let r2=0;r2<3;r2++)for(let q=0;q<3;q++){
       const px=q*16+((r2%2)*8-4),py=r2*16;
       const sg=c.createRadialGradient(x+px+6,y+py+5,2,x+px+9,y+py+9,13);
       const tone=118+Math.floor(rnd(i*3+q,j*3+r2,2)*34);
       sg.addColorStop(0,`rgb(${tone+38},${tone+40},${tone+58})`);
       sg.addColorStop(1,`rgb(${tone-16},${tone-14},${tone+2})`);
       c.fillStyle=sg;c.beginPath();c.roundRect(x+px+1.5,y+py+1.5,14,14,5);c.fill();}
     if(h>.7)ell(14+h*20,12+h*24,8,3.4,"rgba(255,244,200,.13)");break;}
   case "s":{ // losas del santuario con grietas y musgo
     c.fillStyle="#4c4f63";c.fillRect(x,y,TS,TS);
     for(let r2=0;r2<2;r2++)for(let q=0;q<2;q++){
       const px=q*24,py=r2*24,tone=96+Math.floor(rnd(i+q,j+r2,4)*26);
       const sg=c.createLinearGradient(x+px,y+py,x+px,y+py+24);
       sg.addColorStop(0,`rgb(${tone+26},${tone+30},${tone+48})`);
       sg.addColorStop(1,`rgb(${tone-8},${tone-4},${tone+14})`);
       c.fillStyle=sg;c.beginPath();c.roundRect(x+px+1.5,y+py+1.5,21,21,3);c.fill();}
     c.strokeStyle="rgba(30,32,48,.6)";c.lineWidth=1.3;c.beginPath();
     c.moveTo(x+8+h*20,y+4);c.lineTo(x+14+h*16,y+20);c.lineTo(x+10+h*22,y+42);c.stroke();
     ell(10+h*28,40,9,3.6,"rgba(70,130,70,.4)");break;}
   case "a":{ // altar con cristal luminoso
     c.fillStyle="#4c4f63";c.fillRect(x,y,TS,TS);
     ell(24,42,18,5,"rgba(0,0,0,.35)");
     rr(9,26,30,15,3,"#7d8199");rr(9,26,30,5,2,"#a9adc2");
     rr(13,18,22,10,2,"#9296ae");rr(13,18,22,3.4,2,"#c2c6da");
     const glow=c.createRadialGradient(x+24,y+12,1,x+24,y+12,20);
     glow.addColorStop(0,"rgba(160,220,255,.85)");glow.addColorStop(1,"rgba(160,220,255,0)");
     c.fillStyle=glow;c.fillRect(x,y-6,TS,TS);
     c.fillStyle="#bfe6ff";c.beginPath();
     c.moveTo(x+24,y);c.lineTo(x+31,y+11);c.lineTo(x+24,y+20);c.lineTo(x+17,y+11);
     c.closePath();c.fill();
     c.fillStyle="#6fb6e8";c.beginPath();
     c.moveTo(x+24,y);c.lineTo(x+31,y+11);c.lineTo(x+24,y+20);c.closePath();c.fill();break;}
   case "~":{ // agua viva: profundidad, olas que se mueven, espuma en orilla
     const wg=c.createLinearGradient(x,y,x,y+TS);
     wg.addColorStop(0,"#2a6a9e");wg.addColorStop(.55,"#1f5686");wg.addColorStop(1,"#173f68");
     c.fillStyle=wg;c.fillRect(x,y,TS,TS);
     for(let n=0;n<16;n++){c.fillStyle="rgba(140,210,245,.16)";
       c.fillRect(x+rnd(i,j,n+3)*TS,y+rnd(i,j,n+13)*TS,3,1.8);}
     c.strokeStyle="rgba(170,225,250,.75)";c.lineWidth=2.2;c.lineCap="round";
     for(let n=0;n<3;n++){const wy=10+n*15+((frame+n)%2)*3,wx=5+((h*20+n*13+frame*7)%16);
       c.beginPath();c.moveTo(x+wx,y+wy);
       c.quadraticCurveTo(x+wx+8,y+wy-3.4,x+wx+16,y+wy);c.stroke();}
     c.strokeStyle="rgba(240,252,255,.9)";c.lineWidth=3;
     if(at(0,-1)!=="~"&&at(0,-1)!=="="){c.beginPath();c.moveTo(x,y+2.4);
       for(let q=0;q<=4;q++)c.lineTo(x+q*12,y+2.4+((q+frame)%2)*2.4);c.stroke();}
     if(at(0,1)!=="~"&&at(0,1)!=="="){c.beginPath();c.moveTo(x,y+TS-2.4);
       for(let q=0;q<=4;q++)c.lineTo(x+q*12,y+TS-2.4-((q+frame)%2)*2.4);c.stroke();}
     if(at(-1,0)!=="~"&&at(-1,0)!=="="){c.beginPath();c.moveTo(x+2.4,y);c.lineTo(x+2.4,y+TS);c.stroke();}
     if(at(1,0)!=="~"&&at(1,0)!=="="){c.beginPath();c.moveTo(x+TS-2.4,y);c.lineTo(x+TS-2.4,y+TS);c.stroke();}
     break;}
   case "=":{ // puente/muelle de tablones con baranda y sombra sobre el agua
     c.fillStyle="#1f5686";c.fillRect(x,y,TS,TS);
     ell(24,44,24,5,"rgba(0,0,0,.35)");
     for(let n=0;n<4;n++){const py=n*12;
       const pg=c.createLinearGradient(x,y+py,x,y+py+12);
       pg.addColorStop(0,"#b0824e");pg.addColorStop(.5,"#96683a");pg.addColorStop(1,"#7a532c");
       c.fillStyle=pg;c.fillRect(x,y+py+1,TS,10);
       c.strokeStyle="rgba(80,52,26,.55)";c.lineWidth=1.2;c.beginPath();
       c.moveTo(x+3,y+py+6+h*3);c.lineTo(x+45,y+py+5+h*3);c.stroke();
       circ(5,py+6,1.7,"#4c3a28");circ(43,py+6,1.7,"#4c3a28");}
     c.fillStyle="#6b4726";c.fillRect(x,y,5,TS);c.fillRect(x+TS-5,y,5,TS);
     c.fillStyle="#8a5f36";c.fillRect(x,y,2.4,TS);c.fillRect(x+TS-2.4,y,2.4,TS);
     break;}
   case "T":{ // árbol con volumen: sombra, tronco con corteza, copa en capas
     ell(27,43,19,6,"rgba(0,0,0,.34)");
     const tg=c.createLinearGradient(x+19,y,x+30,y);
     tg.addColorStop(0,"#5d3f28");tg.addColorStop(.5,"#7a5636");tg.addColorStop(1,"#46301e");
     c.fillStyle=tg;c.beginPath();
     c.moveTo(x+19,y+46);c.lineTo(x+21,y+28);c.lineTo(x+27,y+28);c.lineTo(x+30,y+46);
     c.closePath();c.fill();
     c.strokeStyle="rgba(40,26,14,.6)";c.lineWidth=1.4;c.beginPath();
     c.moveTo(x+23,y+44);c.lineTo(x+24,y+31);c.moveTo(x+27,y+44);c.lineTo(x+26,y+32);c.stroke();
     const dark=zone==="village"?"#26522c":"#1f4230",
           mid=zone==="village"?"#33703a":"#2b5a40",
           lite=zone==="village"?"#4c9a4e":"#3f7d55";
     const blobs=[[24,25,20],[13,29,13],[35,28,13],[16,15,13],[32,14,13],[24,10,12]];
     for(const[bx,by,br]of blobs)circ(bx,by,br,dark);
     for(const[bx,by,br]of blobs)circ(bx-2.4,by-3,br*.78,mid);
     for(let n=0;n<16;n++){const a=rnd(i,j,n+9)*6.28,d=rnd(i,j,n+19)*15;
       circ(22+Math.cos(a)*d,16+Math.sin(a)*d*.72,3.4+rnd(i,j,n)*3,n%3?lite:mid);}
     for(let n=0;n<7;n++)circ(12+rnd(i,j,n+29)*22,5+rnd(i,j,n+39)*13,2.2,"rgba(210,245,190,.75)");
     if(zone!=="village"&&h>.45){ // ceniza sobre la copa
       for(let n=0;n<8;n++)circ(13+rnd(i,j,n+49)*22,4+rnd(i,j,n+59)*12,2.6,"rgba(178,184,192,.8)");}
     if(h>.72)for(let n=0;n<4;n++)circ(14+rnd(i,j,n+69)*20,18+rnd(i,j,n+79)*14,1.9,"#d85a6a");
     break;}
   case "o":{ // roca facetada con musgo
     ell(25,42,17,5,"rgba(0,0,0,.32)");
     const rg=c.createLinearGradient(x+8,y+12,x+42,y+42);
     rg.addColorStop(0,"#9aa0b4");rg.addColorStop(.55,"#767c92");rg.addColorStop(1,"#565c72");
     c.fillStyle=rg;c.beginPath();
     c.moveTo(x+7,y+41);c.lineTo(x+13,y+19);c.lineTo(x+25,y+10);
     c.lineTo(x+38,y+17);c.lineTo(x+43,y+41);c.closePath();c.fill();
     c.fillStyle="rgba(255,255,255,.28)";c.beginPath();
     c.moveTo(x+13,y+19);c.lineTo(x+25,y+10);c.lineTo(x+27,y+26);c.lineTo(x+17,y+30);
     c.closePath();c.fill();
     c.strokeStyle="rgba(40,44,60,.55)";c.lineWidth=1.4;c.beginPath();
     c.moveTo(x+25,y+10);c.lineTo(x+27,y+26);c.lineTo(x+38,y+34);c.stroke();
     ell(16,36,8,3.6,"rgba(80,140,80,.55)");ell(34,40,7,3,"rgba(80,140,80,.45)");break;}
   case "R":case "C":{ // tejado: tejas en filas, cumbrera, sombra al alero
     const base=ch==="C"?"#3a5a9e":"#a03c34",dark=ch==="C"?"#2a4478":"#7c2c26",
           lite=ch==="C"?"#5a7cc0":"#c05a4c";
     const rg2=c.createLinearGradient(x,y,x,y+TS);
     rg2.addColorStop(0,lite);rg2.addColorStop(.35,base);rg2.addColorStop(1,dark);
     c.fillStyle=rg2;c.fillRect(x,y,TS,TS);
     for(let r2=0;r2<4;r2++){const py=r2*12;
       c.fillStyle="rgba(0,0,0,.28)";c.fillRect(x,y+py+9.4,TS,2.6);
       c.fillStyle="rgba(255,255,255,.16)";c.fillRect(x,y+py+1,TS,2);
       for(let q=0;q<4;q++){const px=((q*12)+(r2%2)*6)%TS;
         c.fillStyle="rgba(0,0,0,.20)";c.fillRect(x+px,y+py+2,1.8,8);}}
     c.strokeStyle="rgba(24,18,26,.85)";c.lineWidth=2.6;
     if(!"RC".includes(at(0,-1))){c.beginPath();c.moveTo(x,y+1.4);c.lineTo(x+TS,y+1.4);c.stroke();}
     if(!"RC".includes(at(-1,0))){c.beginPath();c.moveTo(x+1.4,y);c.lineTo(x+1.4,y+TS);c.stroke();}
     if(!"RC".includes(at(1,0))){c.beginPath();c.moveTo(x+TS-1.4,y);c.lineTo(x+TS-1.4,y+TS);c.stroke();}
     if(!"RC".includes(at(0,-1))){c.fillStyle=dark;c.fillRect(x,y,TS,6);
       c.fillStyle=lite;for(let q=0;q<6;q++)circ(5+q*8,3,3.4,lite);}
     if(!"HD".includes(at(0,1))&&!"RC".includes(at(0,1))){
       c.fillStyle="rgba(0,0,0,.35)";c.fillRect(x,y+TS-6,TS,6);}
     if(ch==="C"){ // cruz dorada de la iglesia
       c.fillStyle="#f5d76a";rr(21.6,8,4.8,24,2,"#f5d76a");rr(15,15,18,4.8,2,"#f5d76a");
       c.fillStyle="rgba(255,255,255,.5)";c.fillRect(x+22.4,y+9,1.6,22);}
     if(h>.66&&at(1,0)==="R"){// chimenea con humo
       rr(30,4,11,15,2,"#8a7a72");rr(28,1,15,6,2,"#6d5f58");
       circ(38,-3,4.4,"rgba(235,238,242,.55)");circ(43,-9,5.6,"rgba(235,238,242,.38)");}
     break;}
   case "H":case "D":{ // fachada: yeso, vigas, ventana cálida, puerta con escalón
     const wg2=c.createLinearGradient(x,y,x,y+TS);
     wg2.addColorStop(0,"#e6d6b4");wg2.addColorStop(1,"#c9b088");
     c.fillStyle=wg2;c.fillRect(x,y,TS,TS);
     for(let n=0;n<18;n++){c.fillStyle="rgba(150,124,88,.30)";
       c.fillRect(x+rnd(i,j,n+11)*TS,y+rnd(i,j,n+23)*TS,2.6,2.2);}
     c.fillStyle="rgba(0,0,0,.30)";c.fillRect(x,y,TS,7); // sombra del alero
     c.fillStyle="#6b4a2e";c.fillRect(x,y+7,TS,3.4);
     if(!"HD".includes(at(-1,0)))c.fillRect(x,y,4.4,TS);
     if(!"HD".includes(at(1,0)))c.fillRect(x+TS-4.4,y,4.4,TS);
     c.fillStyle="#8a7a62";c.fillRect(x,y+TS-6,TS,6); // zócalo de piedra
     c.fillStyle="rgba(0,0,0,.25)";for(let q=0;q<4;q++)c.fillRect(x+q*12+5,y+TS-6,1.8,6);
     if(ch==="D"){
       ell(24,47,17,3.6,"rgba(0,0,0,.30)");
       rr(13,12,22,36,9,"#4c3a24"); // marco
       const dg2=c.createLinearGradient(x+16,y,x+32,y);
       dg2.addColorStop(0,"#7a5636");dg2.addColorStop(.5,"#96683f");dg2.addColorStop(1,"#5f4026");
       c.fillStyle=dg2;c.beginPath();c.roundRect(x+16,y+14,16,34,7);c.fill();
       c.strokeStyle="rgba(60,40,20,.7)";c.lineWidth=1.6;c.beginPath();
       c.moveTo(x+21.4,y+16);c.lineTo(x+21.4,y+46);c.moveTo(x+26.6,y+15);c.lineTo(x+26.6,y+46);
       c.stroke();
       circ(29.4,31,2.4,"#f5d76a");circ(28.8,30.4,.9,"#fff2c0");
       rr(9,44,30,4.6,2,"#9aa0b0"); // escalón
     }else{
       rr(12,13,24,21,3,"#5d4026");
       const glass=c.createLinearGradient(x+15,y+16,x+33,y+31);
       glass.addColorStop(0,"#ffe9a8");glass.addColorStop(.6,"#f5c86a");glass.addColorStop(1,"#d89a44");
       c.fillStyle=glass;c.fillRect(x+15,y+16,18,15);
       c.fillStyle="rgba(255,255,255,.55)";c.beginPath();
       c.moveTo(x+17,y+31);c.lineTo(x+24,y+16);c.lineTo(x+28,y+16);c.lineTo(x+21,y+31);
       c.closePath();c.fill();
       c.fillStyle="#5d4026";c.fillRect(x+23,y+16,2.2,15);c.fillRect(x+15,y+22.6,18,2.2);
       rr(10,34,28,5,2,"#7a5636"); // jardinera
       for(let n=0;n<5;n++)circ(14+n*5.4,33.4,2.6,["#e06a9a","#f2eef8","#d85a6a"][n%3]);
     }
     break;}
   case "W":{ // pozo de piedra con tejadillo y cubo
     ell(24,43,19,5.4,"rgba(0,0,0,.32)");
     const sg=c.createRadialGradient(x+17,y+25,3,x+24,y+33,19);
     sg.addColorStop(0,"#a9adc2");sg.addColorStop(1,"#62667c");
     c.fillStyle=sg;c.beginPath();c.ellipse(x+24,y+33,17,13,0,0,7);c.fill();
     c.strokeStyle="rgba(40,44,60,.5)";c.lineWidth=1.6;c.beginPath();
     c.ellipse(x+24,y+33,17,13,0,0,7);c.stroke();
     const water=c.createRadialGradient(x+20,y+29,1,x+24,y+33,12);
     water.addColorStop(0,frame?"#3d86bc":"#2f74a8");water.addColorStop(1,"#173f68");
     c.fillStyle=water;c.beginPath();c.ellipse(x+24,y+32,11.4,8.4,0,0,7);c.fill();
     c.strokeStyle="rgba(190,232,252,.8)";c.lineWidth=1.8;c.beginPath();
     c.ellipse(x+24,y+32,frame?7:4.6,frame?5:3.2,0,0,7);c.stroke();
     c.fillStyle="#6b4726";c.fillRect(x+6,y+8,5,24);c.fillRect(x+37,y+8,5,24);
     c.fillStyle="#8a5f36";c.fillRect(x+7.4,y+8,1.8,24);c.fillRect(x+38.4,y+8,1.8,24);
     const roof=c.createLinearGradient(x,y,x,y+14);
     roof.addColorStop(0,"#c05a4c");roof.addColorStop(1,"#7c2c26");
     c.fillStyle=roof;c.beginPath();
     c.moveTo(x+2,y+13);c.lineTo(x+24,y+1);c.lineTo(x+46,y+13);c.closePath();c.fill();
     c.strokeStyle="rgba(0,0,0,.3)";c.lineWidth=1.6;c.beginPath();
     c.moveTo(x+10,y+9.4);c.lineTo(x+38,y+9.4);c.stroke();
     c.strokeStyle="#4c3a28";c.lineWidth=1.8;c.beginPath();
     c.moveTo(x+24,y+11);c.lineTo(x+24,y+24);c.stroke();
     rr(19,24,10,8,2,"#96683f");break;}
   case "b":{ // caja con tablones, clavos y sombra
     ell(25,44,17,4.6,"rgba(0,0,0,.32)");
     const bg=c.createLinearGradient(x+9,y+12,x+39,y+42);
     bg.addColorStop(0,"#a87848");bg.addColorStop(1,"#7a532c");
     c.fillStyle=bg;c.beginPath();c.roundRect(x+9,y+12,30,30,2);c.fill();
     c.strokeStyle="#5d3f20";c.lineWidth=3;c.strokeRect(x+10.5,y+13.5,27,27);
     c.lineWidth=2.2;c.beginPath();
     c.moveTo(x+11,y+14);c.lineTo(x+37,y+40);c.moveTo(x+37,y+14);c.lineTo(x+11,y+40);
     c.stroke();
     c.strokeStyle="rgba(90,60,32,.6)";c.lineWidth=1.3;c.beginPath();
     c.moveTo(x+13,y+22);c.lineTo(x+35,y+21);c.moveTo(x+13,y+33);c.lineTo(x+35,y+34);c.stroke();
     for(const[px,py]of[[13,16],[35,16],[13,38],[35,38]])circ(px,py,1.8,"#4c3a28");
     break;}
   case "l":{ // farola con halo cálido
     const halo=c.createRadialGradient(x+24,y+13,1,x+24,y+13,26);
     halo.addColorStop(0,"rgba(255,214,110,.55)");halo.addColorStop(1,"rgba(255,214,110,0)");
     c.fillStyle=halo;c.fillRect(x-4,y-8,TS+8,TS+8);
     ell(24,45,9,3.2,"rgba(0,0,0,.32)");
     c.fillStyle="#33333e";c.fillRect(x+22.2,y+16,3.6,28);
     c.fillStyle="#555562";c.fillRect(x+23,y+16,1.4,28);
     rr(17,43,14,4.6,2,"#33333e");
     rr(16.4,4.4,15.2,15.2,3,"#2c2c36");
     const lamp=c.createRadialGradient(x+24,y+12,1,x+24,y+12,8);
     lamp.addColorStop(0,"#fff6d8");lamp.addColorStop(1,"#f5b93f");
     c.fillStyle=lamp;c.beginPath();c.roundRect(x+18.6,y+6.6,10.8,10.8,2.4);c.fill();
     c.fillStyle="#2c2c36";c.beginPath();
     c.moveTo(x+14,y+5);c.lineTo(x+24,y-2);c.lineTo(x+34,y+5);c.closePath();c.fill();
     break;}
   case "#":{ // valla de madera con sombra
     ell(24,44,22,4,"rgba(0,0,0,.26)");
     for(const py of[19,31]){const fg=c.createLinearGradient(x,y+py,x,y+py+6);
       fg.addColorStop(0,"#a87848");fg.addColorStop(1,"#7a532c");
       c.fillStyle=fg;c.fillRect(x,y+py,TS,5.6);}
     for(const px of[5,21,37]){c.fillStyle="#8a5f36";c.fillRect(x+px,y+13,6.4,30);
       c.fillStyle="#b0824e";c.fillRect(x+px,y+13,2.2,30);
       c.beginPath();c.moveTo(x+px,y+13);c.lineTo(x+px+3.2,y+8.6);
       c.lineTo(x+px+6.4,y+13);c.closePath();c.fillStyle="#96683f";c.fill();}
     break;}
  }
 }
 function render(grid,zone,tint,frame){
  const SS=2; // supermuestreo: se pinta al doble y se ve fino al escalar
  const cv2=document.createElement("canvas");
  cv2.width=GW*TS*SS;cv2.height=GH*TS*SS;
  const c=cv2.getContext("2d");c.scale(SS,SS);
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++)
    paintTile(c,grid[j][i],i,j,zone,grid,frame||0);
  // luz cálida de atardecer y viñeta suave sobre todo el mapa
  const sun=c.createRadialGradient(GW*TS*.72,GH*TS*.18,60,GW*TS*.72,GH*TS*.18,GW*TS*.95);
  sun.addColorStop(0,"rgba(255,226,160,.16)");sun.addColorStop(1,"rgba(255,226,160,0)");
  c.fillStyle=sun;c.fillRect(0,0,GW*TS,GH*TS);
  const vg=c.createRadialGradient(GW*TS/2,GH*TS/2,GH*TS*.42,GW*TS/2,GH*TS/2,GW*TS*.72);
  vg.addColorStop(0,"rgba(8,16,28,0)");vg.addColorStop(1,"rgba(8,16,28,.30)");
  c.fillStyle=vg;c.fillRect(0,0,GW*TS,GH*TS);
  // tramado pixel sobre todo el mapa: nada de superficies lisas
  for(let n=0;n<9000;n++){
    const px=rnd(n,7,1)*GW*TS,py=rnd(n,13,2)*GH*TS;
    c.fillStyle=n%3?"rgba(10,18,30,.13)":"rgba(255,250,230,.10)";
    c.fillRect(px,py,2.2,2.2);}
  if(tint){c.fillStyle=tint;c.fillRect(0,0,GW*TS,GH*TS);}
  cv2.complete=true;cv2.naturalWidth=cv2.width;cv2.naturalHeight=cv2.height;
  return cv2;
 }
 const mirror=(grid,mode)=>{
   let g=grid.slice();
   if(mode.includes("y"))g=g.reverse();
   if(mode.includes("x"))g=g.map(r=>r.split("").reverse().join(""));
   return g;};

 const ROUTES={
  forest:["216,648 456,648 456,264 216,264","456,648 456,168","216,504 1176,504 1176,264","696,648 696,552"],
  village:["120,96 120,624 456,624","120,312 1248,312","504,552 504,360 1008,360 1008,72","888,552 1200,552"]};
 const segOf=paths=>paths.flatMap(p=>{const q=p.split(" ")
   .map(s=>s.split(",").map(Number));return q.slice(1).map((b,i)=>[q[i],b]);});

 function apply(zone,grid,paintZone,tint){
  const m=MAPS[zone];if(!m)return;
  m.tileGrid=grid;
  const img=render(grid,paintZone,tint,0);
  m.tileFrames=[img,render(grid,paintZone,tint,1)];
  m.image=img;
  try{m.img=img.toDataURL();}catch(e){}
 }
 apply("forest",FOREST,"forest");
 apply("village",VILLAGE,"village");
 // Pantallas del anillo del Bosque: mismo mapa de tiles volteado.
 const SCREENS={forest_noroeste:["x","rgba(70,40,110,.10)"],
   forest_noreste:["y","rgba(30,80,60,.10)"],
   forest_sur:["xy","rgba(90,50,20,.10)"]};
 for(const[zone,[mode,tint]]of Object.entries(SCREENS))
   apply(zone,mirror(FOREST,mode),"forest",tint);
 for(const[zone,paths]of Object.entries(ROUTES)){
   MAPS[zone].paths=paths;MAPS[zone].seg=segOf(paths);}
 for(const[zone,[mode]]of Object.entries(SCREENS)){
   const f=([x,y])=>[mode.includes("x")?1344-x:x,mode.includes("y")?756-y:y];
   MAPS[zone].seg=MAPS.forest.seg.map(([a,b])=>[f(a),f(b)]);
   MAPS[zone].paths=MAPS[zone].seg.map(([a,b])=>a.join(",")+ " "+b.join(","));}

 const tileWalk=(m,x,y)=>{
   const g=m.tileGrid;
   for(const[px,py]of[[x-10,y-4],[x+10,y-4],[x-10,y+5],[x+10,y+5]]){
     const i=Math.floor(px/TS),j=Math.floor(py/TS);
     if(i<0||j<0||i>=GW||j>=GH||SOLID.has(g[j][i]))return false;}
   return true;};
 const prevWalkable=walkable;
 walkable=function(m,x,y){
   if(m&&m.tileGrid)return tileWalk(m,x,y);
   return prevWalkable(m,x,y);};

 // Todo lo que caiga en un tile sólido con el mapa nuevo se recoloca en
 // el suelo firme más cercano: vecinos, jefes, cofres, salidas, llegadas
 // desde otras zonas y la posición guardada. Nada se borra.
 const snap=(zone,x,y)=>{
   const m=MAPS[zone];if(!m||!m.tileGrid||tileWalk(m,x,y))return[x,y];
   let best=null,bd=1e9;
   for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){
     const cx=i*TS+TS/2,cy=j*TS+TS/2;
     if(!tileWalk(m,cx,cy))continue;
     const d=Math.hypot(cx-x,cy-y);if(d<bd){bd=d;best=[cx,cy];}}
   return best||[x,y];};
 let tileFrame=0;
 setInterval(()=>{tileFrame^=1;
   for(const m of Object.values(MAPS))
     if(m.tileFrames)m.image=m.tileFrames[tileFrame];},650);
 const TILE_ZONES=["forest","village",...Object.keys(SCREENS)];
 for(const zone of TILE_ZONES){
   if(typeof NPCS!=="undefined")for(const n of NPCS)
     if(n[2]===zone)[n[3],n[4]]=snap(zone,n[3],n[4]);
   if(typeof BOSSES!=="undefined")for(const b of BOSSES)
     if(b.zone===zone)[b.x,b.y]=snap(zone,b.x,b.y);
   if(typeof HIDDEN!=="undefined"&&HIDDEN[zone])
     HIDDEN[zone]=HIDDEN[zone].map(h=>[...snap(zone,h[0],h[1]),h[2]]);
   for(const e of MAPS[zone].exits||[])[e.x,e.y]=snap(zone,e.x,e.y);
   if(typeof EXITS!=="undefined"&&typeof NAMES_M!=="undefined")
     EXITS[zone]=(MAPS[zone].exits||[]).map(e=>[e.x,e.y,NAMES_M[e.to]||e.to]);
 }
 for(const m of Object.values(MAPS))for(const e of m.exits||[])
   if(TILE_ZONES.includes(e.to))[e.ax,e.ay]=snap(e.to,e.ax,e.ay);
 if(typeof SPOTS!=="undefined")for(const s of SPOTS){
   if(s[0]==="altar"){s[1]=456;s[2]=84;}
   else[s[1],s[2]]=snap("forest",s[1],s[2]);}
 // Recolectora vivía donde ahora está el tejado de la Posada.
 if(typeof NPCS!=="undefined")for(const n of NPCS)
   if(n[2]==="village"&&n[1]==="Recolectora de moras"){n[3]=320;n[4]=500;}
 if(typeof EXITS!=="undefined"&&EXITS.forest)
   EXITS.forest.push([466,168,"▲ Santuario"]);
 const w=state.w;
 if(TILE_ZONES.includes(w.map))[w.x,w.y]=snap(w.map,w.x,w.y);
})();
