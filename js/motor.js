/* MúsicAula: motor musical (currículo, audio, juegos, pentagramas). */
/* ===================== Datos curriculares ===================== */
const LEVELS = [
 { id:'inicial2', name:'Inicial 2', grades:'3 a 5 años', color:'--l1', kids:true, n:6,
   games:['silencio','agudo','fuerte','largo','rapido','cancionK'],
   theory:[
    ['Sonido y silencio','Cuando algo vibra, hace sonido. Cuando todo está quieto, hay silencio. ¡Escuchemos!'],
    ['Agudo y grave','El pajarito canta agudo, finito. El oso habla grave, grueso.'],
    ['Fuerte y suave','El león ruge fuerte. El gatito ronronea suave.'],
    ['Rápido y lento','El conejo salta rápido. La tortuga camina lento.'],
    ['Cantamos','Estrellita, Los pollitos, Martinillo, La granja y más: escúchalas y adivina cuál suena.'] ]},
 { id:'preparatoria', name:'Preparatoria', grades:'1.º EGB', color:'--l2', kids:true, n:6,
   games:['silencio','agudo','sube','contar3','rapido','cancionK'],
   theory:[
    ['El pulso','La música tiene un latido, como tu corazón. Aplaude siguiendo el pulso.'],
    ['Sube y baja','Los sonidos pueden subir como una escalera o bajar como un tobogán.'],
    ['Contar sonidos','Escucha con atención y cuenta cuántas veces suena el tambor.'],
    ['Canciones','Cada canción tiene su melodía. Reconócela desde las primeras notas.'] ]},
 { id:'elemental', name:'Básica Elemental', grades:'2.º a 4.º EGB', color:'--l3', kids:false, n:8,
   games:['notaE','figura','sube3','contar5','oidoE','cancion','teoriaE'],
   theory:[
    ['El pentagrama','Tiene 5 líneas y 4 espacios. Se cuentan de abajo hacia arriba.'],
    ['La clave de Sol','Se dibuja empezando en la 2.ª línea. Esa línea es la nota Sol.'],
    ['Las 7 notas','Do, Re, Mi, Fa, Sol, La, Si. Después vuelve a empezar Do.'],
    ['Figuras musicales','Redonda 4 tiempos, blanca 2, negra 1 y corchea medio tiempo.'],
    ['Solfeo de canciones','Estrellita empieza Do Do Sol Sol La La Sol. ¡Cántala con el nombre de las notas!'] ]},
 { id:'media', name:'Básica Media', grades:'5.º a 7.º EGB', color:'--l4', kids:false, n:8,
   games:['notaM','valor','ritmoM','compas','oidoE','clasicos','obras','formaM','teoriaM'],
   theory:[
    ['Líneas adicionales','El Do central se escribe en una línea pequeña debajo del pentagrama.'],
    ['El compás','2/4, 3/4 y 4/4: el número de arriba dice cuántos tiempos tiene cada compás.'],
    ['El puntillo','Un punto al lado de la figura le suma la mitad de su valor. Blanca con puntillo = 3 tiempos.'],
    ['Los silencios','Cada figura tiene su silencio, que dura lo mismo pero sin sonar.'],
    ['Frases musicales','Una canción se arma con frases. Si una frase se repite, la llamamos igual: A. Si es nueva: B.'],
    ['Ritmos clásicos','Vals en 3/4 (un-dos-tres), marcha en 2/4 (izquierda-derecha) y habanera en 2/4 con su ritmo con puntillo.'] ]},
 { id:'superior', name:'Básica Superior', grades:'8.º a 10.º EGB', color:'--l5', kids:false, n:8,
   games:['ritmoS','intervaloS','acordeS','escala','oidoS','compas','ecuador','formaS','teoriaS'],
   theory:[
    ['Tono y semitono','El semitono es la distancia más pequeña del piano. Mi–Fa y Si–Do son semitonos.'],
    ['La escala mayor','Su fórmula es T T S T T T S. Do mayor no tiene alteraciones.'],
    ['Intervalos','Es la distancia entre dos notas: 2.ª, 3.ª, 4.ª, 5.ª, 8.ª…'],
    ['Acordes','Tres notas a la vez. El mayor suena brillante; el menor, más oscuro.'],
    ['Formas musicales','Binaria AB, ternaria ABA, rondó ABACA: el tema A vuelve entre partes nuevas.'] ]},
 { id:'bachillerato', name:'Bachillerato', grades:'1.º a 3.º BGU', color:'--l6', kids:false, n:8,
   games:['intervaloB','acordeB','escala','ritmoS','ecuador2','clasicos2','obras','formaS','teoriaB'],
   theory:[
    ['Intervalos y calidad','Mayores, menores, justos. Una 3.ª mayor tiene 4 semitonos; la menor, 3.'],
    ['Tríadas','Mayor, menor, disminuida y aumentada se forman apilando terceras.'],
    ['Armaduras','Orden de los sostenidos: Fa Do Sol Re La Mi Si. Los bemoles, al revés.'],
    ['Ritmos del Ecuador','Pasillo en 3/4; sanjuanito, bomba del Chota y pasacalle en 2/4; albazo, yaraví, danzante, tonada y capishca en 6/8.'],
    ['Formas y danzas clásicas','Minueto y vals en 3/4. La sonata tiene exposición, desarrollo y reexposición. Tema con variaciones: A A1 A2…'] ]},
];
const LV = Object.fromEntries(LEVELS.map(l=>[l.id,l]));

const BANKS = {
 E:[['¿Cuántas líneas tiene el pentagrama?',['5','4','6'],0],
    ['¿Cuántos espacios tiene el pentagrama?',['3','4','5'],1],
    ['¿Cuántos tiempos dura una blanca?',['1','4','2'],2],
    ['¿Qué figura dura 4 tiempos?',['Redonda','Negra','Corchea'],0],
    ['¿Qué nota viene después de Sol?',['Fa','La','Si'],1],
    ['¿En qué línea empieza la clave de Sol?',['1.ª línea','2.ª línea','3.ª línea'],1],
    ['¿Cuántas notas musicales hay?',['5','8','7'],2],
    ['Una negra dura…',['1 tiempo','2 tiempos','medio tiempo'],0],
    ['¿Qué nota viene antes de Re?',['Mi','Do','Si'],1]],
 M:[['En un compás de 3/4, ¿cuántas negras caben?',['2','3','4'],1],
    ['Dos corcheas equivalen a…',['una negra','una blanca','una redonda'],0],
    ['Una blanca con puntillo dura…',['2 tiempos','2½ tiempos','3 tiempos'],2],
    ['En 4/4, el número de arriba indica…',['los tiempos del compás','la velocidad','la nota más aguda'],0],
    ['El silencio de negra dura…',['½ tiempo','1 tiempo','2 tiempos'],1],
    ['El pasillo ecuatoriano se escribe en…',['2/4','3/4','4/4'],1],
    ['¿Cuántas semicorcheas caben en una negra?',['2','4','8'],1],
    ['El Do central se escribe…',['en el tercer espacio','en una línea adicional abajo','encima del pentagrama'],1],
    ['El vals se escribe en…',['2/4','3/4','4/4'],1],
    ['La marcha se escribe normalmente en…',['2/4','3/4','6/8'],0],
    ['Si una canción tiene dos frases distintas, su forma es…',['AA','AB','ABA'],1]],
 S:[['La fórmula de la escala mayor es…',['T T S T T T S','T S T T S T T','T T T S T T S'],0],
    ['Entre Mi y Fa hay…',['un tono','un semitono','dos tonos'],1],
    ['El acorde de Do mayor tiene…',['Do Mib Sol','Do Fa La','Do Mi Sol'],2],
    ['La distancia de Do a Sol es una…',['quinta justa','cuarta justa','tercera mayor'],0],
    ['¿Qué alteración sube medio tono?',['Bemol','Sostenido','Becuadro'],1],
    ['El sanjuanito se escribe en…',['2/4','3/4','6/8'],0],
    ['¿Cuántos semitonos tiene una octava?',['7','8','12'],2],
    ['Un acorde menor suena generalmente…',['más oscuro','más brillante','igual que el mayor'],0],
    ['La forma ABA se llama…',['binaria','ternaria','rondó'],1],
    ['En el rondó, la parte que siempre vuelve es…',['A','B','C'],0],
    ['La forma AB se llama…',['binaria','ternaria','sonata'],0]],
 B:[['¿Cuántos sostenidos tiene Re mayor?',['1','2','3'],1],
    ['¿Cuántos bemoles tiene Fa mayor?',['1','2','0'],0],
    ['La relativa menor de Do mayor es…',['Mi menor','La menor','Re menor'],1],
    ['Un acorde disminuido se forma con…',['3.ª m + 3.ª m','3.ª M + 3.ª M','3.ª M + 3.ª m'],0],
    ['Un acorde aumentado se forma con…',['3.ª m + 3.ª M','3.ª M + 3.ª M','3.ª m + 3.ª m'],1],
    ['El orden de los sostenidos es…',['Si Mi La Re Sol Do Fa','Fa Do Sol Re La Mi Si','Do Re Mi Fa Sol La Si'],1],
    ['El albazo suele escribirse en…',['6/8','3/4','4/4'],0],
    ['¿Cuántos semitonos tiene una 3.ª mayor?',['3','4','5'],1],
    ['La función de dominante corresponde al grado…',['IV','II','V'],2],
    ['Las tres partes de la forma sonata son…',['exposición, desarrollo y reexposición','introducción, nudo y desenlace','A, B y C'],0],
    ['El minueto clásico está en compás de…',['2/4','3/4','6/8'],1],
    ['La forma del rondó es…',['ABACA','ABAB','AABB'],0],
    ['La habanera se escribe en…',['2/4','3/4','6/8'],0]],
};

/* ===================== Audio ===================== */
let AC;
function ac(){ if(!AC){ AC = new (window.AudioContext||window.webkitAudioContext)(); } if(AC.state==='suspended') AC.resume(); return AC; }
const mf = m => 440*Math.pow(2,(m-69)/12);
/* Motor con Tone.js; si la librería no carga, se usa el sintetizador básico del navegador */
let TS=null;
function toneReady(){
  if(!window.Tone) return false;
  if(!TS){
    try{ Tone.start(); }catch(e){}
    const rev = new Tone.Reverb({decay:1.8, wet:.16}).toDestination();
    const piano = new Tone.PolySynth(Tone.FMSynth,{harmonicity:2, modulationIndex:1.4, oscillator:{type:'sine'},
      envelope:{attack:.005,decay:.7,sustain:.22,release:.9}, modulation:{type:'triangle'},
      modulationEnvelope:{attack:.01,decay:.35,sustain:.15,release:.5}}).connect(rev);
    piano.maxPolyphony=48; piano.volume.value=-9;
    // Bajo con armónicos: el parlante del celular no reproduce bien frecuencias muy graves
    const bass = new Tone.PolySynth(Tone.MonoSynth,{oscillator:{type:'sawtooth'},filter:{Q:1,type:'lowpass'},filterEnvelope:{attack:.005,decay:.25,sustain:.5,baseFrequency:400,octaves:2.5},envelope:{attack:.005,decay:.3,sustain:.4,release:.4}}).connect(rev);
    bass.volume.value=-8;
    const rich = new Tone.PolySynth(Tone.MonoSynth,{oscillator:{type:'sawtooth'},filter:{Q:.5,type:'lowpass'},filterEnvelope:{attack:.01,decay:.4,sustain:.7,baseFrequency:900,octaves:2},envelope:{attack:.01,decay:.3,sustain:.7,release:.4}}).connect(rev);
    rich.volume.value=-8;
    const drum = new Tone.PolySynth(Tone.MembraneSynth,{pitchDecay:.05,octaves:6,envelope:{attack:.001,decay:.35,sustain:0,release:.1}}).toDestination();
    drum.volume.value=-4;
    const click = new Tone.PolySynth(Tone.MembraneSynth,{pitchDecay:.006,octaves:2,envelope:{attack:.001,decay:.06,sustain:0,release:.02}}).toDestination();
    TS={piano,bass,drum,click,rich};
  }
  // Si el audio de Tone.js no arrancó en este equipo, se usa el sintetizador básico del navegador
  return Tone.getContext().rawContext.state==='running';
}
function bassNote(m,t,dur){ if(toneReady()){ TS.bass.triggerAttackRelease(mf(m),dur,Tone.now()+.05+t,.9); } else tone(m,t,dur,.3,'sawtooth'); }
function tick(t,accent){ if(toneReady()){ TS.click.triggerAttackRelease(accent?'C6':'G5',.05,Tone.now()+.05+t,accent?1:.6); } else tone(accent?96:91,t,.05,accent?.3:.18,'square'); }
function tone(m,t,dur,vol=.28,type='triangle'){
  if(toneReady()){ (type==='sawtooth'?TS.rich:TS.piano).triggerAttackRelease(mf(m),dur,Tone.now()+.05+t,Math.max(.03,Math.min(1,vol/.45))); return; }
  const c=ac(), o=c.createOscillator(), g=c.createGain(), s=c.currentTime+.05+t;
  o.type=type; o.frequency.value=mf(m);
  g.gain.setValueAtTime(0.0001,s); g.gain.exponentialRampToValueAtTime(vol,s+.02);
  g.gain.setValueAtTime(vol,s+Math.max(.03,dur*.6)); g.gain.exponentialRampToValueAtTime(0.0001,s+dur);
  o.connect(g).connect(c.destination); o.start(s); o.stop(s+dur+.05);
}
function drum(t,vol=.5){
  if(toneReady()){ TS.drum.triggerAttackRelease('A2',.3,Tone.now()+.05+t,Math.min(1,vol*1.6)); return; }
  const c=ac(), o=c.createOscillator(), g=c.createGain(), s=c.currentTime+.05+t;
  o.type='triangle'; o.frequency.setValueAtTime(320,s); o.frequency.exponentialRampToValueAtTime(110,s+.18);
  g.gain.setValueAtTime(vol,s); g.gain.exponentialRampToValueAtTime(0.0001,s+.25);
  o.connect(g).connect(c.destination); o.start(s); o.stop(s+.3);
}

/* ===================== Utilidades ===================== */
const rnd = n => Math.floor(Math.random()*n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { a=[...a]; for(let i=a.length-1;i>0;i--){ const j=rnd(i+1); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const NAMES = ['Do','Re','Mi','Fa','Sol','La','Si'];
const STEPS = [0,2,4,5,7,9,11];
const PLAY_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>';

/* Pentagrama: índice 0 = Mi4 (1.ª línea). Cada paso = 5px */
function staffSVG(i){
  const y = 80 - i*5, x = 130;
  let ledg = '';
  if(i<=-2) for(let k=-2;k>=i;k-=2) ledg += `<line x1="${x-14}" x2="${x+14}" y1="${80-k*5}" y2="${80-k*5}" stroke-width="1.6"/>`;
  if(i>=10) for(let k=10;k<=i;k+=2) ledg += `<line x1="${x-14}" x2="${x+14}" y1="${80-k*5}" y2="${80-k*5}" stroke-width="1.6"/>`;
  const lines=[40,50,60,70,80].map(v=>`<line x1="6" x2="214" y1="${v}" y2="${v}" stroke-width="1.4"/>`).join('');
  const up = i<4; const stem = up ? `<line x1="${x+6.5}" x2="${x+6.5}" y1="${y}" y2="${y-34}" stroke-width="1.6"/>` : `<line x1="${x-6.5}" x2="${x-6.5}" y1="${y}" y2="${y+34}" stroke-width="1.6"/>`;
  return `<svg class="staff" viewBox="0 0 220 125" width="330" role="img" aria-label="Nota en el pentagrama">${lines}
    <text class="clef" x="10" y="80" font-size="60">&#x1D11E;</text>${ledg}
    <ellipse class="head" cx="${x}" cy="${y}" rx="7" ry="5" transform="rotate(-20 ${x} ${y})"/>${stem}</svg>`;
}
/* Figuras rítmicas */
function figG(type,x){
  const y=52, head = (fill)=>`<ellipse class="${fill?'f':'h'}" cx="${x}" cy="${y}" rx="8" ry="5.6" stroke-width="2.4" transform="rotate(-20 ${x} ${y})"/>`;
  const stem = `<line x1="${x+7.4}" x2="${x+7.4}" y1="${y-2}" y2="${y-40}" stroke-width="2.2"/>`;
  const flag = (o)=>`<path class="h" d="M${x+7.4} ${y-40+o} c 2 9, 12 11, 9 22" stroke-width="2.4"/>`;
  switch(type){
    case 'w': return head(false);
    case 'h': return head(false)+stem;
    case 'q': return head(true)+stem;
    case 'e': return head(true)+stem+flag(0);
    case 's': return head(true)+stem+flag(0)+flag(8);
    case 'hd': return head(false)+stem+`<circle class="f" cx="${x+15}" cy="${y-2}" r="2.4"/>`;
  }
}
function figureSVG(type){ return `<svg class="fig" viewBox="0 0 60 66" width="120" role="img" aria-label="Figura musical">${figG(type,26)}</svg>`; }
function rhythmSVG(pat){
  let x=18, out='';
  for(const c of pat){
    if(c==='ee'){ const x2=x+26, y=52;
      out += `<ellipse class="f" cx="${x}" cy="${y}" rx="8" ry="5.6" transform="rotate(-20 ${x} ${y})"/><ellipse class="f" cx="${x2}" cy="${y}" rx="8" ry="5.6" transform="rotate(-20 ${x2} ${y})"/>
        <line x1="${x+7.4}" x2="${x+7.4}" y1="${y-2}" y2="${y-40}" stroke-width="2.2"/><line x1="${x2+7.4}" x2="${x2+7.4}" y1="${y-2}" y2="${y-40}" stroke-width="2.2"/>
        <line x1="${x+6.4}" x2="${x2+8.4}" y1="${y-38}" y2="${y-38}" stroke-width="6"/>`;
      x += 58;
    } else { out += figG(c,x); x += c==='h'?52:c==='w'?60:38; }
  }
  return `<svg class="fig" viewBox="0 0 ${x} 66" width="${Math.min(240,x*1.15)}" role="img" aria-label="Ritmo">${out}</svg>`;
}
const BEATS = {q:1,ee:1,h:2,w:4};
function makeRhythm(cells){ let p=[],s=0; while(s<4){ const c=pick(cells.filter(c=>BEATS[c]<=4-s)); p.push(c); s+=BEATS[c]; } return p; }
function playRhythm(p){ const b=.55; let t=0; drum(0,.15); drum(b,.15); drum(2*b,.15); drum(3*b,.15); t=4*b;
  for(const c of p){ if(c==='ee'){ tone(72,t,b*.45,.3); tone(72,t+b/2,b*.45,.3); } else tone(72,t,BEATS[c]*b*.9,.3); t+=BEATS[c]*b; } }

/* ===================== Ritmos del Ecuador ===================== */
/* Acompañamiento simplificado en La menor: Am – Dm – E – Am. B = bajo, C = acorde. */
const MINOR = [{b:45,c:[57,60,64]},{b:50,c:[57,62,65]},{b:40,c:[56,59,64]},{b:45,c:[57,60,64]}];
const MAJOR = [{b:48,c:[60,64,67]},{b:41,c:[60,65,69]},{b:43,c:[59,62,67]},{b:48,c:[60,64,67]}];
const STYLES = {
  pasillo:   {name:'Pasillo',    meter:'3/4', bpm:100, sub:2, grid:'B.C.C.', prog:MINOR, group:'ec'},
  sanjuanito:{name:'Sanjuanito', meter:'2/4', bpm:116, sub:4, grid:'B.CCB.CC', prog:MINOR, group:'ec'},
  albazo:    {name:'Albazo',     meter:'6/8', bpm:120, sub:1, grid:'B.CB.C', eighth:true, prog:MINOR, group:'ec'},
  yaravi:    {name:'Yaraví',     meter:'6/8', bpm:62,  sub:1, grid:'B.CC.C', eighth:true, prog:MINOR, group:'ec', dr:'X.....'},
  danzante:  {name:'Danzante',   meter:'6/8', bpm:84,  sub:1, grid:'B.CB.C', eighth:true, prog:MINOR, group:'ec', dr:'X.xX.x'},
  tonada:    {name:'Tonada',     meter:'6/8', bpm:100, sub:1, grid:'B.CBCC', eighth:true, prog:MINOR, group:'ec', dr:'X.xXxx'},
  capishca:  {name:'Capishca',   meter:'6/8', bpm:144, sub:1, grid:'BCCBCC', eighth:true, prog:MINOR, group:'ec', dr:'XxxXxx'},
  bomba:     {name:'Bomba del Chota', meter:'2/4', bpm:112, sub:4, grid:'B.CCB.CC', prog:MINOR, group:'ec', dr:'X.xxX.xx'},
  pasacalle: {name:'Pasacalle',  meter:'2/4', bpm:120, sub:2, grid:'BCBC', prog:MAJOR, group:'ec', dr:'XxXx'},
  vals:      {name:'Vals',       meter:'3/4', bpm:168, sub:1, grid:'BCC', prog:MAJOR, group:'cl'},
  marcha:    {name:'Marcha',     meter:'2/4', bpm:112, sub:2, grid:'B.C.', prog:MAJOR, group:'cl'},
  habanera:  {name:'Habanera',   meter:'2/4', bpm:72,  sub:4, grid:'B..CB.C.', prog:MINOR, group:'cl'},
  minueto:   {name:'Minueto',    meter:'3/4', bpm:108, sub:1, grid:'BCC', prog:MAJOR, group:'cl', dr:'X..'},
  polca:     {name:'Polca',      meter:'2/4', bpm:132, sub:2, grid:'BCBC', prog:MAJOR, group:'cl', dr:'X.x.'},
  tango:     {name:'Tango',      meter:'4/4', bpm:116, sub:2, grid:'B.C.B.CC', prog:MINOR, group:'cl', dr:'X.x.X.xx'},
  bolero:    {name:'Bolero',     meter:'4/4', bpm:80,  sub:2, grid:'B.CCB.C.', prog:MAJOR, group:'cl', dr:'X.xxX.x.'},
};
const styleIds = g => Object.keys(STYLES).filter(k=>STYLES[k].group===g);
const styleLabel = k => `${STYLES[k].name} (${STYLES[k].meter})`;
function playStyle(id,bars=4){
  const st=STYLES[id]; const beat=60/st.bpm; const step = st.eighth ? beat/2 : beat/st.sub; let t=0;
  for(let bar=0;bar<bars;bar++){ const h=st.prog[bar%st.prog.length];
    [...st.grid].forEach((g,i)=>{ const at=t+i*step;
      if(g==='B'){ bassNote(h.b,at,step*1.8); }
      if(g==='C'){ h.c.forEach(n=>tone(n,at,step*.9,.22)); }
      const d = st.dr ? st.dr[i] : (i===0?'X':'.');
      if(d==='X') drum(at,.25); else if(d==='x') drum(at,.12); });
    t += st.grid.length*step; }
  return t;
}

/* ===================== Canciones infantiles (dominio público) ===================== */
const NM = {C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const nmidi = n => 12*(+n.slice(-1)+1) + NM[n[0]] + (n.length===3 ? (n[1]==='#'?1:-1) : 0);
const SOLF = {C:'Do',D:'Re',E:'Mi',F:'Fa',G:'Sol',A:'La',B:'Si'};
/* Cada nota: "Nota:tiempos:sílaba". "/" separa frases */
const SONGS = {
  estrellita:{name:'Estrellita', big:'⭐', origin:'Melodía tradicional francesa (s. XVIII)', bpm:100, kids:true,
    src:'C4:1:Es C4:1:tre G4:1:lli G4:1:ta A4:1:dón A4:1:de_es G4:2:tás / F4:1:me F4:1:pre E4:1:gun E4:1:to D4:1:qué D4:1:se C4:2:rás / G4:1:en G4:1:el F4:1:cie F4:1:lo_y E4:1:en E4:1:el D4:2:mar / G4:1:un G4:1:dia F4:1:man F4:1:te E4:1:de E4:1:ver D4:2:dad / C4:1:Es C4:1:tre G4:1:lli G4:1:ta A4:1:dón A4:1:de_es G4:2:tás / F4:1:me F4:1:pre E4:1:gun E4:1:to D4:1:qué D4:1:se C4:2:rás'},
  pollitos:{name:'Los pollitos dicen', big:'🐥', origin:'Canción tradicional hispanoamericana', bpm:108, kids:true,
    src:'C4:1:Los D4:1:po E4:1:lli F4:1:tos G4:1:di G4:1:cen / A4:1:pí A4:1:o A4:1:pí A4:1:o G4:2:pío / F4:1:cuan F4:1:do F4:1:tie F4:1:nen E4:1:ham E4:1:bre / D4:1:cuan D4:1:do D4:1:tie D4:1:nen C4:2:frío'},
  martinillo:{name:'Martinillo', big:'🔔', origin:'Canon tradicional francés', bpm:110, kids:true,
    src:'C4:1:Mar D4:1:ti E4:1:ni C4:1:llo C4:1:Mar D4:1:ti E4:1:ni C4:1:llo / E4:1:¿dón F4:1:de_es G4:2:tás? E4:1:¿dón F4:1:de_es G4:2:tás? / G4:.5:To A4:.5:ca G4:.5:la F4:.5:cam E4:1:pa C4:1:na G4:.5:to A4:.5:ca G4:.5:la F4:.5:cam E4:1:pa C4:1:na / C4:1:din G3:1:don C4:2:dan C4:1:din G3:1:don C4:2:dan'},
  cucaracha:{name:'La cucaracha', big:'🪳', origin:'Canción tradicional mexicana', bpm:120,
    src:'G4:.5:La G4:.5:cu G4:.5:ca C5:1.5:ra E5:1:cha / G4:.5:la G4:.5:cu G4:.5:ca C5:1.5:ra E5:1:cha / C5:1:ya C5:.5:no B4:.5:pue B4:.5:de A4:.5:ca A4:.5:mi G4:2:nar'},
  alegria:{name:'Himno a la alegría', big:'🎻', origin:'L. van Beethoven, Novena Sinfonía (1824)', bpm:112,
    src:'E4:1: E4:1: F4:1: G4:1: G4:1: F4:1: E4:1: D4:1: / C4:1: C4:1: D4:1: E4:1: E4:1.5: D4:.5: D4:2: / E4:1: E4:1: F4:1: G4:1: G4:1: F4:1: E4:1: D4:1: / C4:1: C4:1: D4:1: E4:1: D4:1.5: C4:.5: C4:2:'},
  granja:{name:'La granja', big:'🐮', origin:'Melodía tradicional (Old MacDonald)', bpm:120, kids:true,
    src:'C5:1:La C5:1:gran C5:1:ja G4:1:de A4:1:mi A4:1:tí G4:2:o / E5:1:i E5:1:a D5:1:i D5:1:a C5:3:o / G4:1:y C5:1:tie C5:1:ne C5:1:u G4:1:na A4:1:va A4:1:qui G4:2:ta / E5:1:i E5:1:a D5:1:i D5:1:a C5:3:o'},
  oveja:{name:'Marita y su oveja', big:'🐑', origin:'Melodía tradicional (Mary had a little lamb)', bpm:112, kids:true,
    src:'E4:1:Ma D4:1:ri C4:1:ta D4:1:tie E4:1:ne_o E4:1:ve E4:2:ja / D4:1:o D4:1:ve D4:2:ja / E4:1:o G4:1:ve G4:2:ja / E4:1:Ma D4:1:ri C4:1:ta D4:1:tie E4:1:ne_o E4:1:ve E4:1:ji E4:1:ta / D4:1:blan D4:1:ca E4:1:co D4:1:mo C4:4:sal'},
  puente:{name:'El puente de Londres', big:'🌉', origin:'Canción tradicional inglesa', bpm:116, kids:true,
    src:'G4:1.5:El A4:.5:puen G4:1:te F4:1:se E4:1:va_a F4:1:ca G4:2:er / D4:1:va_a E4:1:ca F4:2:er / E4:1:va_a F4:1:ca G4:2:er / G4:1.5:El A4:.5:puen G4:1:te F4:1:se E4:1:va_a F4:1:ca G4:2:er / D4:2:be G4:2:lla E4:1:da C4:3:ma'},
  barquito:{name:'Rema, rema', big:'🚣', origin:'Canción tradicional (Row, row, row your boat)', bpm:100, kids:true,
    src:'C4:1.5:Re C4:1.5:ma C4:1:re D4:.5:ma E4:1.5:tu / E4:1:bar D4:.5:qui E4:1:to_en F4:.5:el G4:3:mar / C5:.5:a C5:.5:le C5:.5:gre G4:.5:a G4:.5:le G4:.5:gre E4:.5:a E4:.5:le E4:.5:gre C4:.5:a C4:.5:le C4:.5:gre / G4:1:va F4:.5:mos E4:1:a D4:.5:can C4:3:tar'},
  cuna:{name:'Canción de cuna', big:'🌙', origin:'J. Brahms, Wiegenlied (1868)', bpm:96,
    src:'E4:.5: E4:.5: G4:2: / E4:.5: E4:.5: G4:2: / E4:.5: G4:.5: C5:1: B4:1.5: A4:.5: A4:1: G4:2: / D4:.5: E4:.5: F4:1: D4:1: D4:.5: E4:.5: F4:2: / D4:.5: F4:.5: B4:.5: A4:.5: G4:1: B4:1: C5:2:'},
  elisa:{name:'Para Elisa', big:'🎹', origin:'L. van Beethoven (1810)', bpm:80,
    src:'E5:.5: D#5:.5: E5:.5: D#5:.5: E5:.5: B4:.5: D5:.5: C5:.5: A4:1.5: / C4:.5: E4:.5: A4:.5: B4:1.5: / E4:.5: G#4:.5: B4:.5: C5:1.5: / E4:.5: E5:.5: D#5:.5: E5:.5: D#5:.5: E5:.5: B4:.5: D5:.5: C5:.5: A4:1.5: / C4:.5: E4:.5: A4:.5: B4:1.5: / E4:.5: C5:.5: B4:.5: A4:2:'},
};
for(const s of Object.values(SONGS)){
  s.phrases = s.src.split(' / ').map(ph=>ph.trim().split(/\s+/).map(tok=>{ const [n,b,...sy]=tok.split(':'); return {n, m:nmidi(n), b:+b, syl:sy.join(':').replace(/_/g,' ')}; }));
}
let songTimers=[];
function stopSong(){ songTimers.forEach(clearTimeout); songTimers=[]; document.querySelectorAll('.syl.on').forEach(e=>e.classList.remove('on')); }
function playSong(id, maxPhrases=99, highlight=false){
  stopSong(); const s=SONGS[id], beat=60/s.bpm; let t=0, k=0;
  s.phrases.slice(0,maxPhrases).forEach(ph=>ph.forEach(nt=>{
    tone(nt.m,t,nt.b*beat*.92,.3);
    if(highlight){ const idx=k; songTimers.push(setTimeout(()=>{ document.querySelectorAll('.syl.on').forEach(e=>e.classList.remove('on')); document.getElementById('syl'+idx)?.classList.add('on'); },(t+.05)*1000)); }
    t+=nt.b*beat; k++; }));
  if(highlight) songTimers.push(setTimeout(()=>document.querySelectorAll('.syl.on').forEach(e=>e.classList.remove('on')),(t+.3)*1000));
  return t;
}
function songSheet(id){ let k=0; const s=SONGS[id];
  return `<div class="sheet">${s.phrases.map(ph=>`<div class="phrase">${ph.map(nt=>`<span class="syl" id="syl${k++}"><b>${SOLF[nt.n[0]]}${nt.n[1]==='#'?'♯':''}</b><span>${esc(nt.syl||'·')}</span></span>`).join('')}</div>`).join('')}</div>`; }

/* ===================== Formas musicales ===================== */
const PHR = { A:[[0,1],[4,1],[7,1],[4,1],[0,2]], B:[[9,1],[7,1],[5,1],[4,.5],[2,.5],[2,2]], C:[[12,.5],[11,.5],[9,1],[7,1],[5,1],[7,2]] };
const FORMS = {AB:'AB · binaria', ABA:'ABA · ternaria', ABACA:'ABACA · rondó', AABB:'AABB · binaria repetida'};
const FORMCOL = {A:'var(--l3)', B:'var(--l5)', C:'var(--l1)'};
function playForm(form, base){ const beat=.32; let t=0;
  for(const L of form){ for(const [s,b] of PHR[L]){ tone(base+s,t,b*beat*.9,.28); t+=b*beat; } t+=beat; }
  return t; }
const formBlocks = form => `<div class="row" style="justify-content:center;gap:6px">${[...form].map(L=>`<span class="formblock" style="background:${FORMCOL[L]}">${L}</span>`).join('')}</div>`;

/* ===================== Metrónomo ===================== */
const METRO = {on:false, bpm:90, meter:'4/4', timer:null, next:0, beat:0};
function metroStart(){
  const beats = +METRO.meter.split('/')[0]; const compound = METRO.meter==='6/8';
  METRO.on=true; METRO.beat=0;
  if(toneReady()){
    Tone.Transport.cancel(); Tone.Transport.bpm.value = METRO.bpm;
    const interval = compound ? '8n' : '4n';
    Tone.Transport.scheduleRepeat(time=>{ const b=METRO.beat%beats; const acc=b===0, mid=compound&&b===3;
      TS.click.triggerAttackRelease(acc?'C6':mid?'A5':'G5',.05,time,acc?1:mid?.8:.55); METRO.beat++; }, interval);
    Tone.Transport.start('+0.05');
  } else {
    const dt = (60/METRO.bpm)*(compound?.5:1);
    METRO.timer = setInterval(()=>{ const b=METRO.beat%beats; tick(0,b===0); METRO.beat++; }, dt*1000);
  }
}
function metroStop(){ METRO.on=false; if(window.Tone){ Tone.Transport.stop(); Tone.Transport.cancel(); } clearInterval(METRO.timer); }

/* ===================== Pentagramas con VexFlow ===================== */
const LETTERS=['c','d','e','f','g','a','b'];
/* Escribe una nota a partir de su letra (índice diatónico desde Do4) y su altura real en semitonos */
function spell(idx, midi){ const nat=60+12*Math.floor(idx/7)+STEPS[((idx%7)+7)%7]; const d=midi-nat;
  return {key:`${LETTERS[((idx%7)+7)%7]}/${4+Math.floor(idx/7)}`, acc: d===1?'#':d===-1?'b':d===2?'##':d===-2?'bb':''}; }
/* notes: [{keys:['c/4'], acc:['#'], d:'w'}] */
function vexHTML(notes, fallback=''){ return window.Vex ? `<div class="vf" data-vf="${esc(JSON.stringify(notes))}"></div>` : fallback; }
function drawVex(){
  if(!window.Vex) return; const VF=Vex.Flow;
  document.querySelectorAll('.vf:not([data-done])').forEach(el=>{
    el.dataset.done='1';
    try{
      const data=JSON.parse(el.dataset.vf); const w=data.length>1?260:200, h=150;
      const r=new VF.Renderer(el, VF.Renderer.Backends.SVG); r.resize(w,h);
      const ctx=r.getContext(); ctx.setFillStyle('currentColor'); ctx.setStrokeStyle('currentColor');
      const stave=new VF.Stave(4,22,w-8); stave.addClef('treble'); stave.setContext(ctx).draw();
      const notes=data.map(n=>{ const sn=new VF.StaveNote({keys:n.keys, duration:n.d||'w', auto_stem:true});
        (n.acc||[]).forEach((a,i)=>{ if(a) sn.addModifier(new VF.Accidental(a),i); }); return sn; });
      if(notes.length===1){ notes.unshift(new VF.GhostNote({duration:'w'})); notes.push(new VF.GhostNote({duration:'w'})); }
      VF.Formatter.FormatAndDraw(ctx, stave, notes);
      const svg=el.querySelector('svg'); svg.setAttribute('viewBox',`0 0 ${w} ${h}`); svg.removeAttribute('width'); svg.removeAttribute('height');
      svg.style.width=Math.round(w*1.5)+'px'; svg.style.maxWidth='100%'; svg.style.height='auto';
    }catch(e){ el.textContent=''; console.warn(e); }
  });
}

/* ===================== Juegos ===================== */
const twoWay = (title,ico,desc,prompt,a,b,play)=>({title,ico,desc,gen(){
  const first = Math.random()<.5; const q = {prompt, options:[a,b], answer:first?0:1};
  q.play=()=>play(first); return q; }});
const noteQ = (range)=>()=>{ const i=range[0]+rnd(range[1]-range[0]+1), k=i+2;
  const name=NAMES[k%7], midi=60+12*Math.floor(k/7)+STEPS[k%7];
  const opts=[name,...shuffle(NAMES.filter(n=>n!==name)).slice(0,3)].sort((a,b)=>NAMES.indexOf(a)-NAMES.indexOf(b));
  return {prompt:'¿Qué nota es?', visual:vexHTML([{keys:[spell(k,midi).key]}], staffSVG(i)), options:opts.map(l=>({label:l})), answer:opts.indexOf(name), after:()=>tone(midi,0,.9)}; };
const FIGN = {w:'Redonda',h:'Blanca',q:'Negra',e:'Corchea',s:'Semicorchea'};
const FIGV = {w:'4 tiempos',h:'2 tiempos',hd:'3 tiempos',q:'1 tiempo',e:'½ tiempo',s:'¼ de tiempo'};
const countQ = (max)=>()=>{ const n=1+rnd(max); const opts=Array.from({length:max},(_,i)=>({label:String(i+1)}));
  return {prompt:'¿Cuántas veces suena el tambor?', options:opts, answer:n-1, play:()=>{ for(let i=0;i<n;i++) drum(i*.55); }}; };
const upQ = (three)=>()=>{ const kinds=three?['up','down','same']:['up','down']; const k=pick(kinds); const base=60+rnd(5);
  const seq = k==='up'?[0,2,4,5,7]:k==='down'?[7,5,4,2,0]:[0,0,0,0,0];
  const opts=[{label:'Sube',big:'⬆️'},{label:'Baja',big:'⬇️'}]; if(three) opts.push({label:'Se repite',big:'➡️'});
  return {prompt:'Escucha la melodía. ¿Sube, baja o se repite?'.replace(three?'':', baja o se repite','').replace(three?'':'Sube','Sube o baja'),
    options:opts, answer:kinds.indexOf(k), play:()=>seq.forEach((s,i)=>tone(base+s,i*.38,.36))}; };
const rhythmQ = (cells)=>()=>{ const seen=new Set(), pats=[]; let guard=0;
  while(pats.length<3 && guard++<200){ const p=makeRhythm(cells), key=p.join(); if(!seen.has(key)){ seen.add(key); pats.push(p); } }
  const ans=rnd(pats.length);
  return {prompt:'Escucha 4 golpes de entrada y luego el ritmo. ¿Cuál escuchaste?', options:pats.map(p=>({html:rhythmSVG(p)})), answer:ans, play:()=>playRhythm(pats[ans])}; };
const intQ = (set)=>()=>{ const [name,s]=pick(set); const L=rnd(5), base=60+STEPS[L], num=parseInt(name);
  const pool=[name,...shuffle(set.map(x=>x[0]).filter(n=>n!==name)).slice(0,3)]; const order=set.map(x=>x[0]).filter(n=>pool.includes(n));
  const a=spell(L,base), b=spell(L+num-1,base+s);
  return {prompt:'¿Qué intervalo escuchas?', options:order.map(l=>({label:l})), answer:order.indexOf(name),
    reveal:vexHTML([{keys:[a.key],acc:[a.acc],d:'h'},{keys:[b.key],acc:[b.acc],d:'h'}]),
    play:()=>{ tone(base,0,.7); tone(base+s,.8,.7); tone(base,1.7,1.3,.2); tone(base+s,1.7,1.3,.2); }}; };
const CHORDS = {'Mayor':[0,4,7],'Menor':[0,3,7],'Disminuido':[0,3,6],'Aumentado':[0,4,8]};
const chordQ = (names)=>()=>{ const n=pick(names), iv=CHORDS[n], L=rnd(5), base=60+STEPS[L];
  const sp=iv.map((s,j)=>spell(L+2*j,base+s));
  return {prompt:'¿Qué acorde escuchas?', options:names.map(l=>({label:l})), answer:names.indexOf(n),
    reveal:vexHTML([{keys:sp.map(x=>x.key),acc:sp.map(x=>x.acc)}]),
    play:()=>{ iv.forEach((s,i)=>tone(base+s,i*.42,.45,.24)); iv.forEach(s=>tone(base+s,1.45,1.5,.18)); }}; };
/* Elige la respuesta y completa con otras opciones al azar (máximo n), en un orden fijo */
const choose = (ids,n)=>{ const id=pick(ids); const set=new Set([id,...shuffle(ids.filter(k=>k!==id)).slice(0,n-1)]); const opts=ids.filter(k=>set.has(k)); return {id,opts}; };
const songQ = (ids,n=4)=>()=>{ const {id,opts}=choose(typeof ids==='function'?ids():ids,n);
  return {prompt:'Escucha el comienzo. ¿Qué canción es?', options:opts.map(k=>({label:SONGS[k].name, big:SONGS[k].big})), answer:opts.indexOf(id),
    play:()=>playSong(id,2)}; };
const formQ = (forms)=>()=>{ const f=pick(forms), base=57+rnd(6);
  return {prompt:'Escucha las frases. A es el tema principal. ¿Qué forma tiene?', options:forms.map(k=>({label:FORMS[k]})), answer:forms.indexOf(f),
    reveal:formBlocks(f), revealLabel:'Así estaban ordenadas las frases:', play:()=>playForm(f,base)}; };
const styleQ = (ids,n=4)=>()=>{ const {id,opts}=choose(ids,n);
  return {prompt: STYLES[id].group==='ec'?'Escucha el acompañamiento. ¿Qué ritmo ecuatoriano es?':'Escucha el acompañamiento. ¿Qué ritmo es?', options:opts.map(k=>({label:styleLabel(k)})), answer:opts.indexOf(id),
    play:()=>playStyle(id,2)}; };
/* Compás: acentos fuertes cada 2, 3 o 4 tiempos */
const meterQ = ()=>()=>{ const opts=['2/4','3/4','4/4'], m=pick(opts), n=+m[0], b=.5;
  return {prompt:'Escucha los acentos (el golpe fuerte). ¿En qué compás está?', options:opts.map(k=>({label:`${k} · ${k[0]} tiempos`})), answer:opts.indexOf(m),
    play:()=>{ for(let i=0;i<n*4;i++){ const acc=i%n===0; drum(i*b,acc?.6:.12); if(acc) bassNote(48,i*b,b*.9); } }}; };
/* Escalas: mayor, menor natural o pentatónica (andina) */
const SCALES = {'Mayor':[0,2,4,5,7,9,11,12],'Menor':[0,2,3,5,7,8,10,12],'Pentatónica':[0,3,5,7,10,12]};
const SCALE_TIP = {'Mayor':'Suena alegre y brillante.','Menor':'Suena triste u oscura.','Pentatónica':'Tiene 5 notas, como en la música andina.'};
const scaleQ = (names)=>()=>{ const n=pick(names), base=57+rnd(6), sc=SCALES[n];
  return {prompt:'Escucha la escala. ¿Qué tipo es?', options:names.map(k=>({label:k})), answer:names.indexOf(n),
    revealLabel:`Escala ${n.toLowerCase()}:`, reveal:`<p>${SCALE_TIP[n]}</p>`,
    play:()=>{ sc.forEach((s,i)=>tone(base+s,i*.34,.32)); }}; };
/* Oído: suena Do y luego otra nota; ¿cuál es? */
const earQ = (maxIdx)=>()=>{ const k=1+rnd(maxIdx), name=NAMES[k%7], midi=60+12*Math.floor(k/7)+STEPS[k%7];
  const pool=NAMES.slice(1,Math.min(maxIdx,6)+1); const opts=[name,...shuffle(pool.filter(x=>x!==name)).slice(0,3)].sort((a,b)=>NAMES.indexOf(a)-NAMES.indexOf(b));
  if(k===7 && !opts.includes('Do')) opts.push('Do');
  const label = x => x==='Do'&&k===7 ? 'Do agudo' : x;
  return {prompt:'Primero suena Do. Luego otra nota. ¿Cuál es la segunda?', options:opts.map(l=>({label:label(l)})), answer:opts.indexOf(name),
    reveal:vexHTML([{keys:['c/4'],d:'h'},{keys:[spell(k,midi).key],d:'h'}]), play:()=>{ tone(60,0,.8); tone(midi,1,1); }}; };
const theoryQ = (bank)=>(i,ctx)=>{ ctx.order ??= shuffle(BANKS[bank]); const [q,opts,a]=ctx.order[i%ctx.order.length];
  const o=shuffle(opts.map((l,j)=>({label:l,ok:j===a}))); return {prompt:q, options:o, answer:o.findIndex(x=>x.ok)}; };

const GAMES = {
 agudo: twoWay('¿Agudo o grave?','🐦','Pajarito o oso','¿El sonido es agudo como un pajarito o grave como un oso?',{label:'Agudo',big:'🐦'},{label:'Grave',big:'🐻'},
   hi=>hi?tone(76+rnd(8),0,1.2,.3):tone(43+rnd(5),0,1.4,.45,'sawtooth')),
 fuerte: twoWay('¿Fuerte o suave?','🦁','León o gatito','¿El sonido es fuerte como un león o suave como un gatito?',{label:'Fuerte',big:'🦁'},{label:'Suave',big:'🐱'},
   f=>tone(64+rnd(5),0,1.2,f?.55:.035,'sawtooth')),
 largo: twoWay('¿Largo o corto?','🐍','Culebra o mariquita','¿El sonido es largo como una culebra o corto como una mariquita?',{label:'Largo',big:'🐍'},{label:'Corto',big:'🐞'},
   l=>tone(67,0,l?2.2:.25,.3)),
 silencio: twoWay('¿Sonido o silencio?','🤫','¿Suena algo?','Escucha con atención. ¿Hay sonido o hay silencio?',{label:'Sonido',big:'🔔'},{label:'Silencio',big:'🤫'},
   s=>{ if(s) tone(67+rnd(6),.3,1,.3); }),
 rapido: twoWay('¿Rápido o lento?','🐇','Conejo o tortuga','¿La música va rápido como un conejo o lento como una tortuga?',{label:'Rápido',big:'🐇'},{label:'Lento',big:'🐢'},
   r=>{ const m=[60,62,64,65,67,65,64,62,60,62]; if(r) m.forEach((x,i)=>tone(x,i*.15,.13)); else m.slice(0,4).forEach((x,i)=>tone(x,i*.8,.7)); }),
 sube: {title:'Sube o baja',ico:'🪜',desc:'Escalera o tobogán',gen:upQ(false)},
 sube3:{title:'Sube, baja o se repite',ico:'🪜',desc:'Dirección de la melodía',gen:upQ(true)},
 contar3:{title:'Cuenta los golpes',ico:'🥁',desc:'Del 1 al 3',gen:countQ(3)},
 contar5:{title:'Cuenta los golpes',ico:'🥁',desc:'Del 1 al 5',gen:countQ(5)},
 notaE:{title:'Lee la nota',ico:'𝄞',desc:'Do central a Do agudo',gen:noteQ([-2,5])},
 notaM:{title:'Lee la nota',ico:'𝄞',desc:'Con líneas adicionales',gen:noteQ([-2,11])},
 figura:{title:'Nombra la figura',ico:'♩',desc:'Redonda, blanca, negra, corchea',gen:()=>{ const t=pick(['w','h','q','e']); const o=['w','h','q','e'];
   return {prompt:'¿Cómo se llama esta figura?', visual:figureSVG(t), options:o.map(k=>({label:FIGN[k]})), answer:o.indexOf(t)}; }},
 valor:{title:'¿Cuánto dura?',ico:'⏱',desc:'Valor de cada figura',gen:()=>{ const all=['w','hd','h','q','e','s']; const t=pick(all);
   const o=[t,...shuffle(all.filter(x=>x!==t)).slice(0,3)].sort((a,b)=>all.indexOf(a)-all.indexOf(b));
   return {prompt:'¿Cuántos tiempos dura esta figura?', visual:figureSVG(t), options:o.map(k=>({label:FIGV[k]})), answer:o.indexOf(t)}; }},
 ritmoM:{title:'Dictado rítmico',ico:'👂',desc:'Negras, blancas y redondas',gen:rhythmQ(['q','q','h','w'])},
 ritmoS:{title:'Dictado rítmico',ico:'👂',desc:'Con corcheas',gen:rhythmQ(['q','ee','h'])},
 intervaloS:{title:'Intervalos',ico:'↕',desc:'3.ª, 5.ª y 8.ª',gen:intQ([['3.ª mayor',4],['5.ª justa',7],['8.ª justa',12]])},
 intervaloB:{title:'Intervalos',ico:'↕',desc:'De 2.ª a 8.ª',gen:intQ([['2.ª mayor',2],['3.ª menor',3],['3.ª mayor',4],['4.ª justa',5],['5.ª justa',7],['6.ª mayor',9],['8.ª justa',12]])},
 acordeS:{title:'Mayor o menor',ico:'🎹',desc:'Reconoce el acorde',gen:chordQ(['Mayor','Menor'])},
 acordeB:{title:'Calidad del acorde',ico:'🎹',desc:'4 tipos de tríada',gen:chordQ(['Mayor','Menor','Disminuido','Aumentado'])},
 ecuador:{title:'Ritmos del Ecuador',ico:'🎸',desc:'Pasillo, sanjuanito, albazo, pasacalle',gen:styleQ(['pasillo','sanjuanito','albazo','pasacalle'])},
 ecuador2:{title:'Más ritmos del Ecuador',ico:'🪘',desc:'Yaraví, danzante, bomba, capishca…',gen:styleQ(styleIds('ec'))},
 clasicos:{title:'Ritmos clásicos',ico:'🎼',desc:'Vals, marcha o habanera',gen:styleQ(['vals','marcha','habanera'])},
 clasicos2:{title:'Ritmos y danzas',ico:'💃',desc:'Minueto, polca, tango, bolero…',gen:styleQ(styleIds('cl'))},
 cancionK:{title:'¿Qué canción es?',ico:'🎵',desc:'Canciones infantiles',gen:songQ(()=>Object.keys(SONGS).filter(k=>SONGS[k].kids),3)},
 cancion:{title:'¿Qué canción es?',ico:'🎵',desc:'Todas las canciones',gen:songQ(()=>Object.keys(SONGS))},
 obras:{title:'Obras clásicas',ico:'🎻',desc:'Beethoven y Brahms',gen:songQ(['alegria','elisa','cuna'],3)},
 compas:{title:'¿En qué compás?',ico:'📏',desc:'2/4, 3/4 o 4/4',gen:meterQ()},
 oidoE:{title:'Oído: ¿qué nota?',ico:'👂',desc:'De Do a Sol',gen:earQ(4)},
 oidoS:{title:'Oído: ¿qué nota?',ico:'👂',desc:'De Do a Do agudo',gen:earQ(7)},
 escala:{title:'Escalas',ico:'🎚',desc:'Mayor, menor o pentatónica',gen:scaleQ(['Mayor','Menor','Pentatónica'])},
 formaM:{title:'Formas musicales',ico:'🧩',desc:'¿AB o ABA?',gen:formQ(['AB','ABA'])},
 formaS:{title:'Formas musicales',ico:'🧩',desc:'Binaria, ternaria, rondó',gen:formQ(['AB','ABA','ABACA','AABB'])},
 teoriaE:{title:'Teoría',ico:'📖',desc:'Preguntas del nivel',gen:theoryQ('E')},
 teoriaM:{title:'Teoría',ico:'📖',desc:'Preguntas del nivel',gen:theoryQ('M')},
 teoriaS:{title:'Teoría',ico:'📖',desc:'Preguntas del nivel',gen:theoryQ('S')},
 teoriaB:{title:'Teoría',ico:'📖',desc:'Preguntas del nivel',gen:theoryQ('B')},
};

/* ===================== Evaluación ===================== */
function grade(level, score){
  if(score==null) return {code:'—',label:'Sin evaluar',cls:'none'};
  if(LV[level].kids){
    if(score>=8) return {code:'A',label:'Adquirida',cls:'ok'};
    if(score>=5) return {code:'EP',label:'En proceso',cls:'warn'};
    return {code:'I',label:'Iniciada',cls:'bad'};
  }
  if(score>=9) return {code:'DAR',label:'Domina',cls:'ok'};
  if(score>=7) return {code:'AAR',label:'Alcanza',cls:'ok'};
  if(score>4) return {code:'PAAR',label:'Próximo a alcanzar',cls:'warn'};
  return {code:'NAAR',label:'No alcanza',cls:'bad'};
}
const starsOf = s => s==null?0 : s>=9?3 : s>=7?2 : s>=4?1 : 0;
const starsHTML = (n,cls='stars') => `<span class="${cls}" aria-label="${n} de 3 estrellas">${[0,1,2].map(i=>i<n?'★':'<span class="off">★</span>').join('')}</span>`;
const fmt = s => s==null?'—':(Math.round(s*10)/10).toFixed(1).replace('.',',');

