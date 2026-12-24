// Cada jefe con su sprite, nunca el lobo por defecto.
function fixBossSprite(){
  try {
    if(state.inBattle && state.enemy && state.enemy.bossId
       && typeof bossById === "function" && typeof bossImg === "function"){
      const b = bossById(state.enemy.bossId);
      const img = b && bossImg(b);
      if(img) state.enemy.img = img;
    }
  } catch(e) {}
}
const bossRender = render;
render = function(){ fixBossSprite(); bossRender(); };
setInterval(() => {
  fixBossSprite();
  const el = document.querySelector("#foeIcon img");
  if(el && state.enemy && state.enemy.img && el.src !== state.enemy.img
     && state.enemy.bossId) el.src = state.enemy.img;
}, 400);
