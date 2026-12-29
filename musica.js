// Banda sonora original de NÉMESIS, creada desde cero con WebAudio:
// clásica de cámara + escala japonesa (miyako-bushi / in) + armónica.
// Sin samples ni melodías ajenas: cada tema es una progresión y un patrón
// propios que se interpretan en directo según dónde estés.
(function(){
  let ctx = null, master = null, timer = null, step = 0, nextTime = 0;
  let current = null;
  let enabled = localStorage.getItem("nemesis-music") !== "off";

  // Temas: tempo, raíz (Hz de la nota base), escala en semitonos,
  // progresión de acordes (grados), melodía por pasos (grado o -1 silencio),
  // y carácter instrumental.
  const THEMES = {
    menu:    {bpm:66,  root:220.00, scale:[0,1,5,7,8],  chords:[0,3,2,4], lead:"harmonica",
              melody:[0,-1,2,-1,4,-1,3,2, 1,-1,0,-1,2,-1,-1,-1, 0,-1,2,-1,4,-1,5,4, 3,2,1,-1,0,-1,-1,-1]},
    bosque:  {bpm:76,  root:196.00, scale:[0,2,3,7,9],  chords:[0,2,3,1], lead:"koto",
              melody:[4,-1,3,2, 0,-1,2,-1, 3,-1,2,1, 0,-1,-1,-1, 4,-1,3,2, 5,-1,4,3, 2,-1,1,2, 0,-1,-1,-1]},
    pueblo:  {bpm:92,  root:261.63, scale:[0,2,4,7,9],  chords:[0,3,1,4], lead:"harmonica",
              melody:[0,2,4,-1, 3,2,1,-1, 0,2,3,-1, 2,1,0,-1]},
    lago:    {bpm:60,  root:174.61, scale:[0,1,5,7,8],  chords:[0,2,4,3], lead:"flauta",
              melody:[4,-1,-1,3, -1,2,-1,-1, 1,-1,2,-1, 0,-1,-1,-1]},
    desierto:{bpm:84,  root:146.83, scale:[0,1,4,7,10], chords:[0,0,3,2], lead:"koto",
              melody:[0,-1,1,2, -1,3,-1,2, 1,-1,0,-1, -1,-1,1,-1]},
    sombras: {bpm:58,  root:130.81, scale:[0,1,5,6,8],  chords:[0,4,3,4], lead:"flauta",
              melody:[0,-1,-1,1, -1,-1,0,-1, 4,-1,3,-1, 1,-1,-1,-1]},
    batalla: {bpm:132, root:164.81, scale:[0,2,3,7,8],  chords:[0,0,3,4], lead:"koto", drums:true,
              melody:[0,0,2,0, 3,2,0,-1, 0,0,4,3, 2,1,0,-1]},
    jefe:    {bpm:142, root:146.83, scale:[0,1,5,7,8],  chords:[0,4,3,4], lead:"harmonica", drums:true, taiko:true,
              melody:[4,-1,4,3, 2,-1,1,2, 4,-1,3,2, 1,0,1,-1, 5,-1,4,3, 4,-1,2,3, 1,-1,2,1, 0,-1,1,-1]},
    zodiaco: {bpm:72,  root:233.08, scale:[0,2,4,6,9],  chords:[0,2,4,1], lead:"flauta",
              melody:[0,-1,2,4, -1,3,-1,2, 4,-1,-1,3, 2,-1,0,-1]},
  };
  const ZONE_THEME = {forest:"bosque", jade:"bosque", ruins:"bosque", ancestral:"zodiaco",
    village:"pueblo", city:"pueblo", inn:"pueblo", sol:"pueblo", lago:"lago", lago_norte:"lago", lago_oeste:"lago", lago_este:"lago",
    desert:"desierto", desert_norte:"desierto", desert_oeste:"desierto", desert_este:"desierto", aridas:"desierto", aridas_norte:"desierto", aridas_oeste:"desierto", aridas_este:"desierto", castle:"sombras", sombras:"sombras",
    mines:"sombras", ice:"lago", cordillera:"lago", arena:"jefe", zodiaco:"zodiaco"};

  const freq = (root, semis) => root * Math.pow(2, semis / 12);

  function tone(at, f, dur, type, vol, glideTo){
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, at);
    if(glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, at + dur);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g).connect(master); o.start(at); o.stop(at + dur + 0.05);
    return o;
  }
  function leadNote(at, f, dur, kind){
    if(kind === "koto"){ // cuerda pulsada: ataque seco, caída larga
      tone(at, f, dur * 1.8, "triangle", 0.16);
      tone(at, f * 2, dur * 0.5, "sine", 0.05);
    } else if(kind === "flauta"){ // shakuhachi suave con vibrato
      const o = tone(at, f, dur * 1.4, "sine", 0.11);
      const vib = ctx.createOscillator(), vg = ctx.createGain();
      vib.frequency.value = 5.2; vg.gain.value = f * 0.006;
      vib.connect(vg).connect(o.frequency); vib.start(at); vib.stop(at + dur * 1.4);
      tone(at, f * 2, dur, "sine", 0.025);
    } else { // armónica: lengüeta con filtro y vibrato tardío
      const o = ctx.createOscillator(), g = ctx.createGain(), flt = ctx.createBiquadFilter();
      o.type = "sawtooth"; o.frequency.value = f;
      flt.type = "lowpass"; flt.frequency.value = Math.min(2600, f * 5);
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(0.055, at + 0.06);
      g.gain.setValueAtTime(0.055, at + dur * 0.7);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur * 1.15);
      const vib = ctx.createOscillator(), vg = ctx.createGain();
      vib.frequency.value = 5.6; vg.gain.setValueAtTime(0, at);
      vg.gain.linearRampToValueAtTime(f * 0.008, at + dur * 0.6);
      vib.connect(vg).connect(o.frequency); vib.start(at); vib.stop(at + dur * 1.2);
      o.connect(flt).connect(g).connect(master); o.start(at); o.stop(at + dur * 1.2);
    }
  }
  function pad(at, root, semis, dur){ // cuerdas de cámara: tríada suave
    for(const s of [0, 7, 12]) tone(at, freq(root / 2, semis + s), dur, "triangle", 0.035);
  }
  function drum(at, deep){
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(deep ? 95 : 150, at);
    o.frequency.exponentialRampToValueAtTime(45, at + 0.22);
    g.gain.setValueAtTime(deep ? 0.5 : 0.22, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.28);
    o.connect(g).connect(master); o.start(at); o.stop(at + 0.3);
  }

  function schedule(){
    const t = THEMES[current]; if(!t) return;
    const spb = 60 / t.bpm / 2; // corcheas
    while(nextTime < ctx.currentTime + 0.35){
      const bar = Math.floor(step / 16) % t.chords.length;
      const chordDeg = t.chords[bar];
      const chordSemi = t.scale[chordDeg % t.scale.length] + 12 * Math.floor(chordDeg / t.scale.length);
      if(step % 16 === 0) pad(nextTime, t.root, chordSemi, spb * 16);
      if(step % 4 === 2) tone(nextTime, freq(t.root, chordSemi + [0,7,12,16][(step>>2)%4]), spb*1.6, "triangle", 0.045); // arpegio de arpa
      if(step % 8 === 0) tone(nextTime, freq(t.root / 2, chordSemi), spb * 7, "sine", 0.12); // bajo
      const deg = t.melody[step % t.melody.length];
      if(deg >= 0){
        const semi = t.scale[deg % t.scale.length] + 12 * Math.floor(deg / t.scale.length);
        leadNote(nextTime, freq(t.root, semi + 12), spb * 1.9, t.lead);
      }
      if(t.drums){
        if(step % 4 === 0) drum(nextTime, t.taiko && step % 16 === 0);
        if(step % 8 === 4) drum(nextTime, false);
      }
      step++; nextTime += spb;
    }
  }
  function play(name){
    if(!enabled || !ctx || current === name) return;
    current = name; step = 0; nextTime = ctx.currentTime + 0.06;
    if(!timer) timer = setInterval(schedule, 120);
  }
  function wantedTheme(){
    if(state.inBattle){
      const n = (state.enemy && state.enemy.name) || "";
      return (state.enemy && (state.enemy.boss || state.enemy.kind)) || /Fenrir|Vacío|Ouroboros/.test(n)
        ? "jefe" : "batalla";
    }
    return ZONE_THEME[(state.w && state.w.map) || "forest"] || "bosque";
  }
  function ensureAudio(){
    if(ctx) { if(ctx.state === "suspended") ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if(!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.9;
    const comp = ctx.createDynamicsCompressor();
    const echo = ctx.createDelay(1); echo.delayTime.value = 0.34;
    const fb = ctx.createGain(); fb.gain.value = 0.32;
    const wet = ctx.createGain(); wet.gain.value = 0.22;
    master.connect(comp).connect(ctx.destination);
    master.connect(echo); echo.connect(fb).connect(echo); echo.connect(wet).connect(comp);
    current = null; play(wantedTheme());
  }
  // La música arranca con el primer toque, como exige el navegador.
  addEventListener("pointerdown", ensureAudio, {passive:true});
  addEventListener("keydown", ensureAudio);
  setInterval(() => { if(ctx && enabled) play(wantedTheme()); }, 800);

  const btnMusic = document.createElement("button");
  btnMusic.id = "musicBtn";
  btnMusic.textContent = enabled ? "♪" : "♪̸";
  btnMusic.setAttribute("aria-label", "Música sí/no");
  btnMusic.style.cssText = "position:fixed;z-index:7;left:12px;top:calc(12px + env(safe-area-inset-top));"
    + "width:46px;height:46px;border-radius:50%;font-size:20px;color:#ffe08a;"
    + "background:linear-gradient(180deg,#2b3fa8ee,#0b1448ee);border:2px solid #e6e6f5";
  btnMusic.onclick = () => {
    enabled = !enabled;
    localStorage.setItem("nemesis-music", enabled ? "on" : "off");
    btnMusic.textContent = enabled ? "♪" : "♪̸";
    if(enabled){ ensureAudio(); current = null; play(wantedTheme()); }
    else if(timer){ clearInterval(timer); timer = null; current = null; }
    toast(enabled ? "♪ Música activada" : "Música silenciada");
  };
  document.body.append(btnMusic);
})();
