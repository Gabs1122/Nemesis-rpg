// Vínculo con Azure: 7 niveles con experiencia y recompensas reales.
const VINCULO_NIVELES = [
  {n:1,name:"Conocidos",need:0,reward:"Azure te sigue"},
  {n:2,name:"Compañeros",need:50,reward:"Habilidad: Garra lunar"},
  {n:3,name:"Confianza",need:140,reward:"Arma: Garras de plata lunar"},
  {n:4,name:"Pacto",need:280,reward:"Habilidad: Aullido protector"},
  {n:5,name:"Almas enlazadas",need:480,reward:"Accesorio: Collar de Azure mejorado"},
  {n:6,name:"Guardiana",need:760,reward:"Habilidad: Eclipse espectral"},
  {n:7,name:"Eternidad lunar",need:1150,reward:"Forma primigenia desbloqueable en el Lago"},
];
state.bondExp = state.bondExp ?? Math.round((state.bond || 0) * 4);
function vinculoNivel(){
  let lv = VINCULO_NIVELES[0];
  for(const b of VINCULO_NIVELES) if(state.bondExp >= b.need) lv = b;
  return lv;
}
function gainBond(amount, why){
  const before = vinculoNivel().n;
  state.bondExp += amount;
  state.bond = Math.min(100, Math.round(state.bondExp / 11.5));
  const after = vinculoNivel();
  if(after.n > before){
    toast(`🐺 ¡Vínculo nivel ${after.n}: ${after.name}! ${after.reward}`);
    if(after.n === 3 && !state.gear.includes("garras_plata")) state.gear.push("garras_plata");
    if(after.n === 5 && !state.gear.includes("collar_azure")) state.gear.push("collar_azure");
    if([2,4,6].includes(after.n)){
      const skill = {2:"Garra lunar",4:"Aullido protector",6:"Eclipse espectral"}[after.n];
      if(!state.skills.includes(skill)) state.skills.push(skill);
    }
  } else if(why) toast(`🐺 Vínculo +${amount} (${why})`);
  saveQuiet();
}
Object.assign(EQUIP, {
  garras_plata:{n:"Garras de plata lunar",icon:"🐺",slot:"arma",atk:18,d:"Regalo del vínculo nivel 3"},
});
// Experiencia de vínculo al ganar peleas.
let bondLootFor = null;
setInterval(() => {
  if(state.inBattle && state.enemy && state.enemy.hp <= 0 && bondLootFor !== state.enemy){
    bondLootFor = state.enemy;
    gainBond(state.enemy.boss ? 40 : 8);
  }
  if(!state.inBattle) bondLootFor = null;
}, 480);
window.openBond = function(){
  const lv = vinculoNivel();
  const next = VINCULO_NIVELES[lv.n] || null;
  const rows = VINCULO_NIVELES.map(b =>
    `<div class="item"><div><b>${b.n <= lv.n ? "✓" : "○"} Nivel ${b.n} · ${b.name}</b>`
    + `<small>${b.need} EXP de vínculo — ${b.reward}</small></div></div>`).join("");
  panel(`<h2>🐺 Vínculo con Azure</h2>`
    + `<p>Nivel ${lv.n} · ${lv.name} · ${state.bondExp} EXP`
    + (next ? ` · siguiente nivel a los ${next.need}` : " · ¡máximo!") + `</p>`
    + `<p>Sube ganando peleas juntos, con talismanes lunares y en su historia. Cada nivel le da una habilidad, un arma o algo más.</p>`
    + rows, {});
};
const prevOpenItemsBond = openItems;
openItems = function(){
  prevOpenItemsBond();
  const b = document.createElement("button");
  b.textContent = "🐺 Vínculo con Azure"; b.onclick = () => openBond();
  sheet.prepend(b);
};
