// Sprite de la Araña Monstruosa, capa independiente y última.
setInterval(() => {
  try {
    if(state.inBattle && state.enemy && /Araña Monstruosa/.test(state.enemy.name)
       && typeof bossSprite === "function"){
      const img = bossSprite(0, 3);
      if(img){
        state.enemy.img = img;
        const el = document.querySelector("#foeIcon img");
        if(el && el.src !== img) el.src = img;
      }
    }
  } catch(e) {}
}, 400);

// Antes de cada repintado, la araña ya es araña: sin parpadeo a lobo.
const aranaRender = render;
render = function(){
  try {
    if(state.inBattle && state.enemy && /Araña Monstruosa/.test(state.enemy.name)
       && typeof bossSprite === "function"){
      const img = bossSprite(0, 3);
      if(img) state.enemy.img = img;
    }
  } catch(e) {}
  aranaRender();
};
