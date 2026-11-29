/* MúsicAula: cuentas, datos compartidos (Firebase) y pantallas. Depende de js/motor.js. */

/* ===================== Grados, paralelos y planificación ===================== */
const GRADOS = [
  ['inicial2','Inicial 2','inicial2'],['1egb','1.º EGB','preparatoria'],
  ['2egb','2.º EGB','elemental'],['3egb','3.º EGB','elemental'],['4egb','4.º EGB','elemental'],
  ['5egb','5.º EGB','media'],['6egb','6.º EGB','media'],['7egb','7.º EGB','media'],
  ['8egb','8.º EGB','superior'],['9egb','9.º EGB','superior'],['10egb','10.º EGB','superior'],
  ['1bgu','1.º BGU','bachillerato'],['2bgu','2.º BGU','bachillerato'],['3bgu','3.º BGU','bachillerato'],
].map(([id,name,lv])=>({id,name,lv}));
const GR = Object.fromEntries(GRADOS.map(g=>[g.id,g]));
const PARALELOS = ['A','B','C','D','E','F'];
const MAX_EST = 30;
const ROLES = {admin:'Administrador', docente:'Docente', coordinador:'Coordinación', pendiente:'Pendiente de aprobación'};

function defaultPlan(gid){
  const games=LV[GR[gid].lv].games, size=Math.ceil(games.length/3);
  return {activa:0, defecto:true, unidades:[0,1,2].map(i=>({titulo:`Unidad ${i+1}`, objetivo:'', desde:'', hasta:'', juegos:games.slice(i*size,(i+1)*size)})).filter(u=>u.juegos.length)};
}
function planOf(gid){ const p=DB.planes[gid]; return (p && Array.isArray(p.unidades) && p.unidades.length) ? p : defaultPlan(gid); }
function planGames(gid){ return [...new Set(planOf(gid).unidades.flatMap(u=>u.juegos||[]))]; }

/* ===================== Firebase ===================== */
firebase.initializeApp(window.FIREBASE_CONFIG);
const auth = firebase.auth();
const fs = firebase.firestore();
const EMU = new URLSearchParams(location.search).get('emu');
if(EMU){ fs.useEmulator('127.0.0.1', 8080); auth.useEmulator('http://127.0.0.1:9099', {disableWarnings:true}); }
else { try{ fs.enablePersistence({synchronizeTabs:true}).catch(()=>{}); }catch(e){} }

const DB = {cursos:{}, estudiantes:{}, resultados:{}, planes:{}, usuarios:{}};
const S = {user:null, tipo:null, rol:null, perfil:null, vinculo:null, ready:false};
let READONLY=false, LOAD_NOTE='', unsubs=[];

function writeErr(e){
  console.warn(e);
  if(e?.code==='permission-denied') toast('No tienes permiso para hacer este cambio.');
  else if(e?.code==='unavailable') toast('Sin conexión. El cambio se enviará cuando vuelva internet.');
  else toast('No se pudo guardar. Inténtalo de nuevo.');
}
async function put(col,id,data){
  DB[col]={...DB[col],[id]:data}; scheduleRender();
  try{ await fs.collection(col).doc(id).set(data); }catch(e){ writeErr(e); }
}
async function del(col,id){
  const c={...DB[col]}; delete c[id]; DB[col]=c; scheduleRender();
  try{ await fs.collection(col).doc(id).delete(); }catch(e){ writeErr(e); }
}
const newId = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2,6);
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const randCode = n => Array.from({length:n},()=>CODE_CHARS[rnd(CODE_CHARS.length)]).join('');

function listen(query, col, replace=true){
  const u = query.onSnapshot(snap=>{
    const next = replace ? {} : {...DB[col]};
    snap.docs.forEach(d=>next[d.id]=d.data());
    if(!replace) snap.docChanges().filter(c=>c.type==='removed').forEach(c=>delete next[c.doc.id]);
    DB[col]=next; LOAD_NOTE=''; scheduleRender();
  }, err=>{ console.warn(col, err); LOAD_NOTE='No se pudieron cargar algunos datos. Revisa tu conexión o tus permisos.'; scheduleRender(); });
  unsubs.push(u); return u;
}
function stopAll(){ unsubs.forEach(u=>{ try{u();}catch(e){} }); unsubs=[]; Object.keys(DB).forEach(k=>DB[k]={}); }

/* Suscripciones según el rol */
let studentSubKey='';
function subscribeStaff(){
  stopAll();
  const all = S.rol==='admin' || S.rol==='coordinador';
  listen(fs.collection('cursos'), 'cursos');
  listen(fs.collection('planes'), 'planes');
  if(all){
    listen(fs.collection('estudiantes'), 'estudiantes');
    listen(fs.collection('resultados'), 'resultados');
  } else {
    listen(fs.collection('estudiantes').where('docenteUid','==',S.user.uid), 'estudiantes');
    listen(fs.collection('resultados').where('docenteUid','==',S.user.uid), 'resultados');
  }
  if(S.rol==='admin') listen(fs.collection('usuarios'), 'usuarios');
}
function subscribeStudent(){
  stopAll(); const v=S.vinculo;
  unsubs.push(fs.collection('resultados').doc(v.estudianteId).onSnapshot(d=>{ DB.resultados = d.exists ? {[d.id]:d.data()} : {}; scheduleRender(); }, e=>console.warn(e)));
  unsubs.push(fs.collection('planes').doc(v.grado).onSnapshot(d=>{ DB.planes = d.exists ? {[d.id]:d.data()} : {}; scheduleRender(); }, e=>console.warn(e)));
}

/* Sesión */
auth.onAuthStateChanged(async user=>{
  S.user=user; S.tipo=null; S.rol=null; S.perfil=null; S.vinculo=null; READONLY=false; stopAll();
  if(!user){ S.ready=true; view={name:'login'}; return render(); }
  try{
    if(user.isAnonymous){
      const v = await fs.collection('vinculos').doc(user.uid).get();
      S.tipo='estudiante';
      if(v.exists){ S.vinculo=v.data(); subscribeStudent(); view={name:'student', sid:S.vinculo.estudianteId}; }
      else view={name:'codigo'};
    } else {
      S.tipo='staff';
      const [adm, perfil] = await Promise.all([ fs.collection('admins').doc(user.uid).get().catch(()=>null), fs.collection('usuarios').doc(user.uid).get() ]);
      if(!perfil.exists){
        const p={nombre:user.displayName||'', email:user.email||'', rol:'pendiente', creado:new Date().toISOString().slice(0,10)};
        await fs.collection('usuarios').doc(user.uid).set(p); S.perfil=p;
      } else S.perfil=perfil.data();
      S.rol = adm?.exists ? 'admin' : S.perfil.rol;
      READONLY = S.rol==='coordinador';
      if(S.rol==='pendiente'){ view={name:'pendiente'}; }
      else { subscribeStaff(); view={name: READONLY?'coord':'home'}; }
    }
  }catch(e){ console.warn(e); LOAD_NOTE='No se pudo abrir tu sesión. Revisa tu conexión e inténtalo de nuevo.'; view={name:'login'}; }
  S.ready=true; render();
});

/* ===================== Ayudantes de datos ===================== */
const cursosList = () => Object.entries(DB.cursos).map(([id,c])=>({id,...c})).filter(c=>GR[c.grado])
  .sort((a,b)=>GRADOS.findIndex(g=>g.id===a.grado)-GRADOS.findIndex(g=>g.id===b.grado) || a.paralelo.localeCompare(b.paralelo));
const misCursos = () => cursosList().filter(c=>S.rol==='admin' || c.docenteUid===S.user?.uid);
const estDe = cid => Object.entries(DB.estudiantes).map(([id,s])=>({id,...s})).filter(s=>s.cursoId===cid).sort((a,b)=>a.nombre.localeCompare(b.nombre,'es'));
const cursoName = c => `${GR[c.grado].name} ${c.paralelo}`;
const resOf = sid => DB.resultados[sid]?.r || {};
function avgFor(sid, lv, games){ const r=resOf(sid); const vals=games.map(g=>r[lv+':'+g]?.best).filter(v=>v!=null);
  return {avg: vals.length? vals.reduce((a,b)=>a+b,0)/vals.length : null, done: vals.length, total: games.length}; }
const mean = a => a.length ? a.reduce((x,y)=>x+y,0)/a.length : null;
/* ===== Importar nombres desde Excel/CSV (SheetJS, se carga solo cuando se usa) ===== */
const normName = x => String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim().toLowerCase();
function loadScript(src){ return new Promise((ok,bad)=>{ if(document.querySelector(`script[src="${src}"]`)) return ok(); const sc=document.createElement('script'); sc.src=src; sc.onload=ok; sc.onerror=bad; document.head.appendChild(sc); }); }
const looksName = v => { const t=String(v).trim(); return /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' .-]{4,}$/.test(t) && /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{2,}\s+[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]{2,}/.test(t); };
const titleCase = t => t===t.toUpperCase() ? t.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase()).replace(/\b(De|Del|La|Las|Los|Y)\b/g,w=>w.toLowerCase()).replace(/^./,c=>c.toUpperCase()) : t;
function namesFromRows(rows){
  rows = rows.map(r=>r.map(c=>String(c??'').replace(/\s+/g,' ').trim()));
  const H = c => normName(c);
  let hr=-1, cols=[];
  for(let i=0;i<Math.min(rows.length,25) && hr<0;i++){
    const r=rows[i].map(H);
    const ape=r.findIndex(c=>/^apellidos?\b/.test(c) && !/nombre/.test(c)), nom=r.findIndex(c=>/^nombres?\b/.test(c) && !/apellido/.test(c));
    const both=r.findIndex(c=>/(apellidos?.*nombres?|nombres?.*apellidos?|estudiantes?|alumnos?|nomina|nombre completo)/.test(c));
    if(ape>=0 && nom>=0){ hr=i; cols=[ape,nom]; }
    else if(both>=0){ hr=i; cols=[both]; }
    else if(nom>=0){ hr=i; cols=[nom]; }
  }
  let body = rows.slice(hr+1);
  if(hr<0){ // sin encabezado: la columna con más valores que parecen nombres
    const w=Math.max(0,...rows.map(r=>r.length)); let best=-1, bn=0;
    for(let c=0;c<w;c++){ const n=rows.filter(r=>looksName(r[c]||'')).length; if(n>bn){ bn=n; best=c; } }
    if(best<0) return []; cols=[best]; body=rows;
  }
  const out=[], seen=new Set();
  for(const r of body){
    const name=cols.map(c=>r[c]||'').join(' ').replace(/\s+/g,' ').trim();
    if(!looksName(name)) continue;
    const k=normName(name); if(seen.has(k)) continue; seen.add(k); out.push(titleCase(name).slice(0,60));
  }
  return out;
}
async function namesFromFile(f){
  if(!window.XLSX) await loadScript('lib/xlsx.full.min.js');
  const wb = XLSX.read(await f.arrayBuffer(), {type:'array'});
  for(const sn of wb.SheetNames){ const rows=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1, defval:'', raw:false}); const n=namesFromRows(rows); if(n.length) return n; }
  return [];
}

function toast(msg){ const t=document.getElementById('toast'); t.textContent=msg; t.hidden=false; clearTimeout(toast.h); toast.h=setTimeout(()=>t.hidden=true,Math.max(2800,msg.length*70)); }

/* ===================== Vistas ===================== */
const app = document.getElementById('app');
let view = {name:'login'};
let pendingDelete = null, PLAN_DRAFT = null, NOTAS_U = 'all', SONG_OPEN = null, pendingRender = false, BUSY=false;
const logo = `<svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true"><rect width="44" height="44" rx="12" fill="var(--accent)"/><path d="M17 30a4 4 0 1 1-2-3.5V12l14-3v17a4 4 0 1 1-2-3.5V13.4l-10 2.1z" fill="var(--accent-ink)"/></svg>`;
function header(right=''){
  const who = S.tipo==='staff' && S.perfil ? `<span class="muted" style="font-size:.85rem">${esc(S.perfil.nombre||S.perfil.email||'')} · ${ROLES[S.rol]||''}</span>` : '';
  const out = S.user ? `<button class="btn small ghost" data-act="logout">Salir</button>` : '';
  return `<header class="row spread"><div class="brand">${logo}<div><div class="name">MúsicAula</div><div class="tag">Juegos y teoría musical, de Inicial 2 a Bachillerato</div></div></div><div class="row">${right}${who}${out}</div></header>`;
}
const statusBar = () => LOAD_NOTE ? `<p class="banner warn">${LOAD_NOTE}</p>` : (navigator.onLine===false ? `<p class="banner">Sin conexión. Puedes seguir jugando; tus notas se enviarán cuando vuelva internet.</p>` : '');

function scheduleRender(){
  if(view.name==='game' && G && G.i<G.n) return;
  const a=document.activeElement;
  if(a && app.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)){ pendingRender=true; return; }
  render();
}
app.addEventListener('focusout',()=>setTimeout(()=>{ if(pendingRender){ const a=document.activeElement; if(!(a && app.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))){ pendingRender=false; render(); } } },0));
window.addEventListener('online',()=>scheduleRender()); window.addEventListener('offline',()=>scheduleRender());

function render(){
  if(!S.ready) return;
  if(view.name!=='home' && view.name!=='student' && METRO.on) metroStop();
  if(view.name!=='home' && view.name!=='student') stopSong();
  const v=view.name;
  if(v==='login') renderLogin();
  else if(v==='codigo') renderCodigo();
  else if(v==='pendiente') renderPendiente();
  else if(v==='home') renderHome();
  else if(v==='curso') renderCurso();
  else if(v==='student') renderStudent();
  else if(v==='game') renderGame();
  else if(v==='coord') renderCoord();
  else if(v==='usuarios') renderUsuarios();
  drawVex();
}
const scaleChip = gr => `<span class="chip ${gr.cls}">${gr.code}${gr.code!=='—'?' · '+gr.label:''}</span>`;

/* ---------- Ingreso ---------- */
function renderLogin(){
  app.innerHTML = header() + statusBar() + `
    <section class="levelhead" style="--lc:var(--accent)"><div style="display:flex;flex-direction:column;gap:6px">
      <h1>Bienvenido a MúsicAula</h1><p>Aprende música jugando, desde el aula o desde tu casa.</p></div></section>
    <div class="theory">
      <div class="card" style="gap:12px"><h2>Soy estudiante</h2><p class="muted">Necesitas el código de tu clase y tu PIN de 4 números. Te los da tu docente.</p>
        <div><button class="btn primary" data-act="anon" ${BUSY?'disabled':''}>Entrar con mi código</button></div></div>
      <div class="card" style="gap:12px"><h2>Soy docente o coordinador</h2><p class="muted">Entra con tu cuenta de Google. La primera vez, el administrador debe aprobar tu acceso.</p>
        <div><button class="btn" data-act="google" ${BUSY?'disabled':''}>Entrar con Google</button></div></div>
    </div>`;
}
function renderCodigo(){
  app.innerHTML = header() + statusBar() + `
    <section class="panel" style="max-width:520px;width:100%;margin:0 auto"><h1>Entra a tu clase</h1>
      <form id="codeform" style="display:flex;flex-direction:column;gap:12px">
        <label class="field" for="ccode">Código de la clase<input id="ccode" autocomplete="off" autocapitalize="characters" maxlength="6" placeholder="Ej.: K7P2QX" style="width:100%;font-size:1.3rem;letter-spacing:.15em;text-transform:uppercase"></label>
        <label class="field" for="cpin">Tu PIN<input id="cpin" inputmode="numeric" autocomplete="off" maxlength="4" placeholder="4 números" style="width:100%;font-size:1.3rem;letter-spacing:.3em"></label>
        <div><button class="btn primary" type="submit" ${BUSY?'disabled':''}>Entrar</button></div>
      </form>
      <p class="note">Si no tienes tu código o tu PIN, pídeselo a tu docente.</p></section>`;
  document.getElementById('codeform').addEventListener('submit', async e=>{ e.preventDefault();
    const code=document.getElementById('ccode').value.trim().toUpperCase(), pin=document.getElementById('cpin').value.trim();
    if(!/^[A-Z0-9]{6}$/.test(code) || !/^\d{4}$/.test(pin)){ toast('Revisa: el código tiene 6 caracteres y el PIN 4 números.'); return; }
    BUSY=true; try{
      const clave = code+'-'+pin; const k = await fs.collection('claves').doc(clave).get();
      if(!k.exists){ toast('Código o PIN incorrecto. Revísalos con tu docente.'); return; }
      const c=k.data(); const v={clave, estudianteId:c.estudianteId, cursoId:c.cursoId, docenteUid:c.docenteUid, nombre:c.nombre, grado:c.grado, curso:c.curso||''};
      await fs.collection('vinculos').doc(S.user.uid).set(v);
      S.vinculo=v; subscribeStudent(); view={name:'student', sid:v.estudianteId}; render();
    }catch(err){ writeErr(err); } finally{ BUSY=false; }
  });
}
function renderPendiente(){
  app.innerHTML = header() + `<section class="panel" style="max-width:640px"><h1>Tu cuenta espera aprobación</h1>
    <p>Ya registramos tu acceso como <b>${esc(S.perfil?.email||'')}</b>. El administrador de MúsicAula debe asignarte el rol de docente o de coordinación.</p>
    <p class="note">Si tú eres el administrador, crea en la consola de Firebase, en Firestore, una colección llamada <b>admins</b> con un documento cuyo ID sea este código, y vuelve a entrar:</p>
    <div class="row"><code class="copy" id="myuid" style="padding:8px 10px;user-select:all">${esc(S.user.uid)}</code><button class="btn small" data-act="copyuid">Copiar</button></div>
    <div><button class="btn" data-act="reload">Ya me aprobaron, volver a revisar</button></div></section>`;
}

/* ---------- Inicio del docente ---------- */
function renderHome(){
  const cs = misCursos();
  const byGrado = GRADOS.map(g=>({g, list:cs.filter(c=>c.grado===g.id)})).filter(x=>x.list.length);
  const used = new Set(cursosList().map(c=>c.grado+'-'+c.paralelo));
  const card = c => { const g=GR[c.grado], l=LV[g.lv], ests=estDe(c.id), p=planOf(c.grado), u=p.unidades[p.activa]||p.unidades[0];
    const av = mean(ests.map(s=>avgFor(s.id,g.lv,u?.juegos||[]).avg).filter(v=>v!=null));
    return `<button class="kid" style="--lc:var(${l.color})" data-act="curso" data-id="${c.id}">
      <span class="row spread" style="width:100%"><span class="avatar" style="border-radius:14px;width:auto;padding:0 12px">${esc(g.name)} ${esc(c.paralelo)}</span><span class="muted" style="font-weight:800">${ests.length}/${MAX_EST}</span></span>
      <span class="nm">${esc(c.docenteNombre||'Sin docente')}</span>
      <span class="muted">${esc(u?.titulo||'Sin planificación')} · código ${esc(c.codigo||'')}</span>
      <span class="row" style="gap:8px">${scaleChip(grade(g.lv,av))}</span></button>`; };
  const extra = (S.rol==='admin'?`<button class="btn ghost" data-act="usuarios">Usuarios</button>`:'') + `<button class="btn ghost" data-act="coord">Coordinación</button>`;
  app.innerHTML = header(extra) + statusBar() + `
    <section style="display:flex;flex-direction:column;gap:14px">
      <h1>${S.rol==='admin'?'Todos los cursos':'Mis cursos'}</h1>
      ${byGrado.length ? byGrado.map(({g,list})=>`<div style="display:flex;flex-direction:column;gap:8px"><h3>${g.name} <span class="muted" style="font-weight:600">· ${LV[g.lv].name}</span></h3><div class="grid">${list.map(card).join('')}</div></div>`).join('')
        : `<div class="card"><h3>Todavía no tienes paralelos</h3><p class="muted">Crea tu primer paralelo abajo, por ejemplo 2.º EGB A. Luego agrega a tus estudiantes (hasta ${MAX_EST}) y entrégales su código y PIN.</p></div>`}
    </section>
    <section class="panel"><h2>Crear paralelo</h2>
      <form class="form" id="cursoform">
        <label class="field" for="cg">Grado<select id="cg">${GRADOS.map(g=>`<option value="${g.id}">${g.name}</option>`).join('')}</select></label>
        <label class="field" for="cp">Paralelo<select id="cp"></select></label>
        <label class="field" for="cd">Docente<input id="cd" maxlength="60" value="${esc(S.perfil?.nombre||'')}"></label>
        <button class="btn primary" type="submit">Crear</button>
      </form>
      <p class="note">Cada grado puede tener hasta 6 paralelos (A a F) y cada paralelo hasta ${MAX_EST} estudiantes.</p></section>
    ${toolsHTML()}`;
  const cg=document.getElementById('cg'), cp=document.getElementById('cp');
  const fill=()=>{ cp.innerHTML = PARALELOS.map(p=>`<option value="${p}" ${used.has(cg.value+'-'+p)?'disabled':''}>${p}${used.has(cg.value+'-'+p)?' (ya existe)':''}</option>`).join('');
    const free=PARALELOS.find(p=>!used.has(cg.value+'-'+p)); if(free) cp.value=free; };
  cg.addEventListener('change',fill); fill();
  document.getElementById('cursoform').addEventListener('submit',async e=>{ e.preventDefault();
    const g=cg.value, p=cp.value, id=g+'-'+p;
    if(!p || used.has(id)){ toast('Ese paralelo ya existe. Elige otra letra.'); return; }
    put('cursos', id, {grado:g, paralelo:p, docenteUid:S.user.uid, docenteNombre:document.getElementById('cd').value.trim(), codigo:randCode(6), creado:new Date().toISOString().slice(0,10)});
    toast(`Paralelo ${GR[g].name} ${p} creado`); });
  bindTools();
}

function toolsHTML(){ return `
    <section style="display:flex;flex-direction:column;gap:10px">
      <h2>Herramientas</h2>
      <div class="theory">
        <div class="card" style="gap:10px"><h3>Metrónomo</h3>
          <label class="field" for="bpm"><span>Velocidad: <b id="bpmv" style="color:var(--ink)">${METRO.bpm}</b> pulsos por minuto</span>
            <input id="bpm" type="range" min="40" max="200" value="${METRO.bpm}" style="width:100%"></label>
          <div class="row">
            <label class="field" for="meter">Compás<select id="meter">${['2/4','3/4','4/4','6/8'].map(m=>`<option ${m===METRO.meter?'selected':''}>${m}</option>`).join('')}</select></label>
            <button class="btn primary" data-act="metro">${METRO.on?'Detener':'Iniciar'}</button>
          </div></div>
        <div class="card" style="gap:10px"><h3>Ritmos del Ecuador</h3><p class="muted">Acompañamiento en La menor para escuchar y tocar encima.</p>
          <div class="row">${styleIds('ec').map(k=>`<button class="btn" data-act="style" data-s="${k}">${STYLES[k].name} · ${STYLES[k].meter}</button>`).join('')}</div></div>
        <div class="card" style="gap:10px"><h3>Ritmos clásicos</h3><p class="muted">Vals y marcha en Do mayor; habanera en La menor.</p>
          <div class="row">${styleIds('cl').map(k=>`<button class="btn" data-act="style" data-s="${k}">${STYLES[k].name} · ${STYLES[k].meter}</button>`).join('')}</div></div>
      </div>
    </section>
    <section style="display:flex;flex-direction:column;gap:10px">
      <h2>Cancionero</h2>
      <p class="muted">Canciones de dominio público. Toca una para escucharla y seguir la letra con el nombre de las notas.</p>
      <div class="row">${Object.entries(SONGS).map(([k,s])=>`<button class="btn${SONG_OPEN===k?' primary':''}" data-act="song" data-s="${k}">${s.big} ${s.name}</button>`).join('')}</div>
      ${SONG_OPEN?`<div class="card" style="gap:10px"><div class="row spread"><div><h3>${SONGS[SONG_OPEN].name}</h3><p class="muted">${SONGS[SONG_OPEN].origin}</p></div>
        <div class="row"><button class="btn primary" data-act="songplay">Escuchar</button><button class="btn ghost" data-act="songstop">Detener</button></div></div>
        ${songSheet(SONG_OPEN)}</div>`:''}
    </section>
    <footer class="note">Hecho con código abierto: <b>Tone.js</b> (MIT), <b>VexFlow</b> (MIT) y <b>Firebase</b> (Apache 2.0).</footer>`; }
function bindTools(){
  const bpm=document.getElementById('bpm'); if(!bpm) return;
  bpm.addEventListener('input',()=>{ METRO.bpm=+bpm.value; document.getElementById('bpmv').textContent=bpm.value; if(METRO.on && window.Tone) Tone.Transport.bpm.value=METRO.bpm; });
  bpm.addEventListener('change',()=>{ if(METRO.on && !window.Tone){ metroStop(); metroStart(); } });
  document.getElementById('meter').addEventListener('change',e=>{ METRO.meter=e.target.value; if(METRO.on){ metroStop(); metroStart(); } });
}

/* ---------- Curso ---------- */
function renderCurso(){
  const c=DB.cursos[view.cid]; if(!c){ view={name:READONLY?'coord':'home'}; return render(); }
  const cur={id:view.cid,...c}, g=GR[c.grado], l=LV[g.lv], ests=estDe(view.cid);
  const tabs = READONLY ? ['notas','plan'] : ['jugar','estudiantes','notas','plan'];
  if(!tabs.includes(view.tab)) view.tab=tabs[0];
  const labels={jugar:'Jugar en este dispositivo',estudiantes:`Estudiantes y PIN (${ests.length}/${MAX_EST})`,notas:'Calificaciones',plan:'Planificación'};
  let body='';
  if(view.tab==='jugar') body = ests.length ? `<h2>¿Quién va a jugar?</h2><p class="note">Para jugar en clase con tu propio celular o computadora. Desde casa, cada estudiante entra con el código y su PIN.</p><div class="grid">${ests.map(s=>{ const p=planOf(c.grado), u=p.unidades[p.activa]||p.unidades[0], a=avgFor(s.id,g.lv,u?.juegos||[]);
      return `<button class="kid" style="--lc:var(${l.color})" data-act="open" data-id="${s.id}"><span class="avatar">${esc((s.nombre.trim()[0]||'?').toUpperCase())}</span><span class="nm">${esc(s.nombre)}</span>${starsHTML(starsOf(a.avg))}</button>`; }).join('')}</div>`
    : `<div class="card"><h3>Este paralelo no tiene estudiantes</h3><p class="muted">Agrégalos en la pestaña Estudiantes.</p><div><button class="btn primary" data-act="tab" data-t="estudiantes">Agregar estudiantes</button></div></div>`;
  else if(view.tab==='estudiantes') body = renderEstudiantes(cur, ests);
  else if(view.tab==='notas') body = renderNotas(cur, ests);
  else if(view.tab==='plan') body = renderPlan(cur);
  app.innerHTML = header(`<button class="btn ghost" data-act="${READONLY?'coord':'home'}">${READONLY?'Volver al panel':'Mis cursos'}</button>`) + statusBar() + `
    <section class="levelhead" style="--lc:var(${l.color})">
      <div style="display:flex;flex-direction:column;gap:4px"><span class="eyebrow" style="color:rgba(255,255,255,.85)">${l.name} · ${esc(c.docenteNombre||'')}</span><h1>${esc(cursoName(c))}</h1>
      <p>${ests.length} de ${MAX_EST} estudiantes${READONLY?'':` · Código de clase: <b style="letter-spacing:.12em">${esc(c.codigo||'')}</b>`}</p></div></section>
    <div class="tabs" role="group" aria-label="Secciones del paralelo">${tabs.map(t=>`<button class="tab" style="--lc:var(${l.color})" aria-pressed="${view.tab===t}" data-act="tab" data-t="${t}">${labels[t]}</button>`).join('')}</div>
    <section class="panel" style="--lc:var(${l.color})">${body}</section>`;
  if(view.tab==='estudiantes' && !READONLY){
    document.getElementById('estfile')?.addEventListener('change',async e=>{ const f=e.target.files[0]; e.target.value=''; if(!f) return;
      try{
        toast('Leyendo el archivo…');
        const found=await namesFromFile(f), have=new Set(ests.map(s=>normName(s.nombre)));
        const ta=document.getElementById('estnames'), already=new Set(ta.value.split('\n').map(normName));
        const fresh=found.filter(n=>!have.has(normName(n)) && !already.has(normName(n)));
        if(!found.length){ toast('No encontré nombres en ese archivo. Prueba copiando la columna de nombres y pegándola aquí.'); return; }
        ta.value=[ta.value.trim(),...fresh].filter(Boolean).join('\n'); ta.focus();
        const skip=found.length-fresh.length;
        toast(`Encontré ${found.length} nombres${skip?` (${skip} ya estaban)`:''}. Revísalos y toca "Agregar estudiantes".`);
      }catch(err){ console.warn(err); toast('No pude leer el archivo. Ábrelo en Excel, copia la columna de nombres y pégala aquí.'); }
    });
    document.getElementById('estform')?.addEventListener('submit',e=>{ e.preventDefault();
      const names=document.getElementById('estnames').value.split(/\n|;/).map(x=>x.trim()).filter(Boolean);
      if(!names.length) return;
      const room=MAX_EST-ests.length, take=names.slice(0,room);
      const usedPins=new Set(ests.map(s=>s.pin));
      take.forEach(n=>{ let pin; do{ pin=String(1000+rnd(9000)); }while(usedPins.has(pin)); usedPins.add(pin);
        const id=newId('e'), nombre=n.slice(0,60);
        put('estudiantes', id, {cursoId:view.cid, nombre, pin, docenteUid:c.docenteUid});
        put('claves', `${c.codigo}-${pin}`, {estudianteId:id, cursoId:view.cid, docenteUid:c.docenteUid, nombre, grado:c.grado, curso:cursoName(c)}); });
      toast(take.length<names.length ? `Se agregaron ${take.length}. El paralelo llegó al máximo de ${MAX_EST}.` : `Se agregaron ${take.length} estudiante(s)`); });
  }
  if(view.tab==='plan' && !READONLY) bindPlan();
}

function renderEstudiantes(cur, ests){
  const full = ests.length>=MAX_EST;
  return `<div class="row spread"><h2>Estudiantes</h2>${ests.length?`<button class="btn small" data-act="csv" data-k="pins">Copiar lista de PIN</button>`:''}</div>
    <p class="note">Entrega a cada estudiante el código de la clase <b>${esc(cur.codigo||'')}</b> y su PIN. Con eso entra desde cualquier celular o computadora.</p>
    ${full?`<p class="banner warn">Este paralelo ya tiene ${MAX_EST} estudiantes, el máximo.</p>`:`<form id="estform" style="display:flex;flex-direction:column;gap:8px">
      <label class="field" for="estnames">Escribe o pega los nombres, uno por línea (quedan ${MAX_EST-ests.length} cupos)
        <textarea id="estnames" rows="4" class="copy" style="min-height:96px;font-family:var(--body);font-size:.95rem" placeholder="Camila Andrade&#10;Mateo Zambrano&#10;Valentina Quishpe"></textarea></label>
      <div class="row"><label class="btn" for="estfile" style="cursor:pointer">📄 Importar lista de Excel</label>
        <input id="estfile" type="file" accept=".xlsx,.xls,.csv,.ods" hidden>
        <button class="btn primary" type="submit">Agregar estudiantes</button></div>
      <p class="note">Puedes subir el Excel que descargas de Runachay (u otro sistema). Los nombres aparecerán arriba para que los revises antes de agregarlos.</p></form>`}
    <div class="tablewrap"><table><thead><tr><th>#</th><th>Estudiante</th><th class="num">PIN</th><th></th></tr></thead><tbody>${ests.map((s,i)=>`<tr><td class="num">${i+1}</td><td><b>${esc(s.nombre)}</b></td><td class="num" style="letter-spacing:.15em;font-weight:800">${esc(s.pin||'')}</td>
      <td>${pendingDelete===s.id?`<button class="btn small danger" data-act="delest" data-id="${s.id}">¿Eliminar con sus notas? Sí</button> <button class="btn small" data-act="nodel">No</button>`:`<button class="btn small ghost" data-act="askdel" data-id="${s.id}">Eliminar</button>`}</td></tr>`).join('') || `<tr><td colspan="4" class="muted">Sin estudiantes todavía.</td></tr>`}</tbody></table></div>
    <div id="csvbox"></div>
    ${ests.length===0 ? (pendingDelete==='curso' ? `<div class="row"><button class="btn small danger" data-act="delcurso">¿Eliminar el paralelo ${esc(cursoName(cur))}? Sí</button><button class="btn small" data-act="nodel">No</button></div>` : `<div><button class="btn small ghost" data-act="askdel" data-id="curso">Eliminar este paralelo</button></div>`) : ''}`;
}

function renderNotas(cur, ests){
  const g=GR[cur.grado], p=planOf(cur.grado);
  if(NOTAS_U!=='all' && !p.unidades[+NOTAS_U]) NOTAS_U='all';
  const games = NOTAS_U==='all' ? planGames(cur.grado) : (p.unidades[+NOTAS_U].juegos||[]);
  const chips = `<div class="tabs" role="group" aria-label="Unidad"><button class="tab" style="--lc:var(--accent)" aria-pressed="${NOTAS_U==='all'}" data-act="nu" data-u="all">Todo el año</button>${p.unidades.map((u,i)=>`<button class="tab" style="--lc:var(--accent)" aria-pressed="${NOTAS_U===String(i)}" data-act="nu" data-u="${i}">${esc(u.titulo)}${i===p.activa?' · actual':''}</button>`).join('')}</div>`;
  const table = `<table><thead><tr><th>Estudiante</th>${games.map(k=>`<th class="num">${GAMES[k].title}</th>`).join('')}<th class="num">Promedio</th><th>Escala</th></tr></thead><tbody>${
    ests.map(s=>{ const r=resOf(s.id), a=avgFor(s.id,g.lv,games);
      return `<tr><td><b>${esc(s.nombre)}</b></td>${games.map(k=>{ const x=r[g.lv+':'+k]; return `<td class="num" title="${x?`${x.tries} intento(s), último ${fmt(x.last)} el ${x.date}`:'Sin jugar'}">${fmt(x?.best)}</td>`; }).join('')}
      <td class="num"><b>${fmt(a.avg)}</b></td><td>${scaleChip(grade(g.lv,a.avg))}</td></tr>`; }).join('') || `<tr><td colspan="${games.length+3}" class="muted">Sin estudiantes.</td></tr>`}</tbody></table>`;
  return `<div class="row spread"><h2>Calificaciones</h2><button class="btn small" data-act="csv" data-k="curso">Copiar para Excel</button></div>${chips}
    <div class="tablewrap">${table}</div><p class="note">Se guarda la mejor nota de cada juego sobre 10. Pasa el cursor sobre una nota para ver intentos y fecha.</p>${scalesHTML()}<div id="csvbox"></div>`;
}
const scalesHTML = () => `<div class="scale">
  <div class="card" style="background:var(--bg)"><h3>Inicial 2 y 1.º EGB</h3><p><span class="chip ok">A</span> Adquirida (8 a 10)</p><p><span class="chip warn">EP</span> En proceso (5 a 7,9)</p><p><span class="chip bad">I</span> Iniciada (menos de 5)</p></div>
  <div class="card" style="background:var(--bg)"><h3>2.º EGB a 3.º BGU</h3><p><span class="chip ok">DAR</span> Domina (9 a 10)</p><p><span class="chip ok">AAR</span> Alcanza (7 a 8,99)</p><p><span class="chip warn">PAAR</span> Próximo a alcanzar (4,01 a 6,99)</p><p><span class="chip bad">NAAR</span> No alcanza (4 o menos)</p></div></div>`;

function renderPlan(cur){
  const g=GR[cur.grado], l=LV[g.lv];
  if(READONLY || !PLAN_DRAFT || PLAN_DRAFT.grado!==cur.grado){ PLAN_DRAFT={grado:cur.grado, ...structuredClone(planOf(cur.grado))}; }
  const p=PLAN_DRAFT;
  if(READONLY) return `<h2>Planificación de ${g.name}</h2>${p.defecto?'<p class="note">Planificación sugerida (todavía no la ha guardado ningún docente).</p>':''}
    ${p.unidades.map((u,i)=>`<div class="card unit${i===p.activa?' on':''}"><div class="row spread"><h3>${esc(u.titulo)}</h3>${i===p.activa?'<span class="chip ok">Unidad actual</span>':''}</div>
      ${u.desde||u.hasta?`<p class="muted">${esc(u.desde||'…')} a ${esc(u.hasta||'…')}</p>`:''}${u.objetivo?`<p>${esc(u.objetivo)}</p>`:''}
      <p class="muted">Juegos evaluados: ${(u.juegos||[]).map(k=>esc(GAMES[k].title)).join(', ')||'ninguno'}</p></div>`).join('')}`;
  return `<div class="row spread"><h2>Planificación de ${g.name}</h2><button class="btn primary" data-act="saveplan">Guardar planificación</button></div>
    <p class="note">La planificación es la misma para todos los paralelos de ${g.name}. Los estudiantes ven primero los juegos de la unidad actual, y las calificaciones se pueden revisar por unidad.${p.defecto?' Esta es una propuesta inicial: ajústala y guárdala.':''}</p>
    ${p.unidades.map((u,i)=>`<div class="card unit${i===p.activa?' on':''}" style="gap:10px">
      <div class="row spread"><label class="field" style="flex:1 1 220px" for="ut${i}">Nombre de la unidad<input id="ut${i}" data-u="${i}" data-f="titulo" value="${esc(u.titulo)}" maxlength="80" style="width:100%"></label>
        <div class="row">${i===p.activa?'<span class="chip ok">Unidad actual</span>':`<button class="btn small" data-act="uactiva" data-u="${i}">Marcar como actual</button>`}
        ${p.unidades.length>1?`<button class="btn small ghost" data-act="udel" data-u="${i}">Quitar</button>`:''}</div></div>
      <div class="row"><label class="field" for="ud${i}">Desde<input type="date" id="ud${i}" data-u="${i}" data-f="desde" value="${esc(u.desde||'')}" style="width:auto"></label>
        <label class="field" for="uh${i}">Hasta<input type="date" id="uh${i}" data-u="${i}" data-f="hasta" value="${esc(u.hasta||'')}" style="width:auto"></label></div>
      <label class="field" for="uo${i}">Objetivo o destreza<textarea id="uo${i}" data-u="${i}" data-f="objetivo" rows="2" class="copy" style="min-height:60px;font-family:var(--body);font-size:.95rem">${esc(u.objetivo||'')}</textarea></label>
      <fieldset class="gamepick"><legend class="field">Juegos que se evalúan en esta unidad</legend>
        ${l.games.map(k=>`<label class="check"><input type="checkbox" data-u="${i}" data-g="${k}" ${(u.juegos||[]).includes(k)?'checked':''}> ${GAMES[k].ico} ${GAMES[k].title}</label>`).join('')}</fieldset>
    </div>`).join('')}
    <div><button class="btn" data-act="uadd">Agregar unidad</button></div>`;
}
function bindPlan(){
  app.querySelectorAll('[data-f]').forEach(el=>el.addEventListener('input',()=>{ PLAN_DRAFT.unidades[+el.dataset.u][el.dataset.f]=el.value; }));
  app.querySelectorAll('input[type=checkbox][data-g]').forEach(el=>el.addEventListener('change',()=>{ const u=PLAN_DRAFT.unidades[+el.dataset.u]; const set=new Set(u.juegos||[]);
    el.checked?set.add(el.dataset.g):set.delete(el.dataset.g); const order=LV[GR[PLAN_DRAFT.grado].lv].games; u.juegos=order.filter(k=>set.has(k)); }));
}

/* ---------- Estudiante ---------- */
function studentCtx(){
  if(S.tipo==='estudiante' && S.vinculo) return {sid:S.vinculo.estudianteId, nombre:S.vinculo.nombre, grado:S.vinculo.grado, curso:S.vinculo.curso, cursoId:S.vinculo.cursoId, docenteUid:S.vinculo.docenteUid};
  const s=DB.estudiantes[view.sid]; const c=s && DB.cursos[s.cursoId]; if(!c) return null;
  return {sid:view.sid, nombre:s.nombre, grado:c.grado, curso:cursoName(c), cursoId:s.cursoId, docenteUid:c.docenteUid};
}
function renderStudent(){
  const st=studentCtx(); if(!st){ view={name:'home'}; return render(); }
  const g=GR[st.grado], l=LV[g.lv], r=resOf(st.sid), p=planOf(st.grado);
  const order=[p.activa, ...p.unidades.map((_,i)=>i).filter(i=>i!==p.activa)].filter(i=>p.unidades[i]);
  const inPlan=new Set(planGames(st.grado)); const libres=l.games.filter(k=>!inPlan.has(k));
  const gameBtn = k => { const G_=GAMES[k], res=r[g.lv+':'+k];
    return `<button class="game" data-act="play" data-g="${k}"><span class="ico">${G_.ico}</span><h3>${G_.title}</h3><span class="muted">${G_.desc}</span>
      <span class="row spread">${starsHTML(starsOf(res?.best))}${!l.kids&&res?`<span class="muted" style="font-weight:800">${fmt(res.best)}/10</span>`:''}</span></button>`; };
  const cu=p.unidades[p.activa]; const a=avgFor(st.sid,g.lv,cu?.juegos||[]);
  const back = S.tipo==='estudiante' ? '' : `<button class="btn ghost" data-act="curso" data-id="${st.cursoId}">Cambiar estudiante</button>`;
  app.innerHTML = header(back) + statusBar() + `
    <section class="levelhead" style="--lc:var(${l.color})">
      <div style="display:flex;flex-direction:column;gap:4px"><span class="eyebrow" style="color:rgba(255,255,255,.85)">${esc(st.curso)} · ${l.name}</span><h1>¡Hola, ${esc(st.nombre)}!</h1>
      <p>${esc(cu?.titulo||'')}: ${a.done} de ${a.total} juegos completados</p></div>
      <div style="font-size:2.2rem;color:#fff">${starsHTML(starsOf(a.avg),'')}</div>
    </section>
    <section style="display:flex;flex-direction:column;gap:10px"><h2>Aprende</h2>
      <div class="theory">${l.theory.map(([t,d])=>`<div class="card"><h3>${t}</h3><p>${d}</p></div>`).join('')}</div></section>
    ${order.map(i=>{ const u=p.unidades[i]; if(!(u.juegos||[]).length) return '';
      return `<section style="display:flex;flex-direction:column;gap:10px"><div class="row" style="gap:10px"><h2>${esc(u.titulo)}</h2>${i===p.activa?'<span class="chip ok">Unidad actual</span>':''}</div>
      ${u.objetivo?`<p class="muted">${esc(u.objetivo)}</p>`:''}<div class="games" style="--lc:var(${l.color})">${u.juegos.map(gameBtn).join('')}</div></section>`; }).join('')}
    ${libres.length?`<section style="display:flex;flex-direction:column;gap:10px"><h2>Práctica libre</h2><div class="games" style="--lc:var(${l.color})">${libres.map(gameBtn).join('')}</div></section>`:''}
    ${S.tipo==='estudiante'?toolsHTML():''}`;
  if(S.tipo==='estudiante') bindTools();
}

/* ---------- Juego ---------- */
let G;
function startGame(gid){
  const st=studentCtx(); const lv=GR[st.grado].lv, l=LV[lv];
  G = {gid, level:lv, n:l.n, i:0, marks:[], ctx:{}, q:null, answered:false, st};
  G.q = GAMES[gid].gen(0,G.ctx);
  view = {name:'game', sid:st.sid}; render(); autoPlay();
}
function autoPlay(){ if(G.q?.play){ setTimeout(()=>{ try{ G.q.play(); }catch(e){} },250); } }
function renderGame(){
  const l=LV[G.level], game=GAMES[G.gid];
  const dots = Array.from({length:G.n},(_,i)=>`<span class="dot ${G.marks[i]===true?'ok':G.marks[i]===false?'bad':i===G.i?'now':''}"></span>`).join('');
  if(G.i>=G.n){
    const ok=G.marks.filter(Boolean).length, score=ok/G.n*10, gr=grade(G.level,score);
    app.innerHTML = header() + `<section class="play pop" style="--lc:var(${l.color})">
      <span class="eyebrow">${game.title} · resultado</span>
      <div class="bigstars">${starsHTML(starsOf(score),'')}</div>
      <div class="result">${ok} de ${G.n}</div>
      <p class="prompt">${score>=9?'¡Excelente trabajo!':score>=7?'¡Muy bien!':score>=4?'¡Vas mejorando, sigue practicando!':'Practiquemos un poco más.'}</p>
      ${l.kids?'':`<p class="muted">Nota: <b>${fmt(score)}/10</b> · ${scaleChip(gr)}</p>`}
      <div class="row" style="justify-content:center"><button class="btn primary" data-act="play" data-g="${G.gid}">Jugar otra vez</button><button class="btn" data-act="back">Volver a mis juegos</button></div>
    </section>`;
    return;
  }
  const q=G.q;
  app.innerHTML = header(`<button class="btn ghost" data-act="back">Salir del juego</button>`) + `<section class="play" style="--lc:var(${l.color})">
    <span class="eyebrow">${game.title} · pregunta ${G.i+1} de ${G.n}</span>
    <div class="dots">${dots}</div>
    <p class="prompt">${esc(q.prompt)}</p>
    ${q.play?`<button class="listen" data-act="listen">${PLAY_ICON} Escuchar</button>`:''}
    ${q.play?`<button class="link" data-act="soundtest" style="font-size:.85rem">¿No se escucha? Probar sonido</button>`:''}
    ${q.visual?`<div class="visual">${q.visual}</div>`:''}
    <div class="opts">${q.options.map((o,i)=>`<button class="opt" data-act="ans" data-i="${i}">${o.big?`<span class="big">${o.big}</span>`:''}${o.html||''}${o.label?`<span>${esc(o.label)}</span>`:''}</button>`).join('')}</div>
    <div class="feedback" id="fb" aria-live="polite"></div>
    <div id="reveal" class="visual"></div>
    <div id="next"></div></section>`;
}
function answer(i){
  if(G.answered) return; G.answered=true;
  const ok = i===G.q.answer; G.marks[G.i]=ok;
  const btns=[...app.querySelectorAll('.opt')]; btns.forEach(b=>b.disabled=true);
  btns[G.q.answer].classList.add('right','pop'); if(!ok) btns[i].classList.add('wrong');
  const fb=document.getElementById('fb'); fb.className='feedback '+(ok?'ok':'bad');
  const o=G.q.options[G.q.answer];
  fb.textContent = ok ? pick(['¡Muy bien!','¡Correcto!','¡Excelente!','¡Así se hace!']) : (o.label?`Era: ${o.label}`:'Era el ritmo marcado en verde');
  if(G.q.reveal){ document.getElementById('reveal').innerHTML = `<p class="muted">${G.q.revealLabel||'Así se escribe:'}</p>${G.q.reveal}`; drawVex(); }
  if(G.q.after) G.q.after(); else if(ok) { tone(72,0,.12,.15); tone(79,.12,.2,.15); }
  const last = G.i===G.n-1;
  document.getElementById('next').innerHTML = `<button class="btn primary" data-act="next">${last?'Ver resultado':'Siguiente'}</button>`;
  [...app.querySelectorAll('.dot')][G.i].className='dot '+(ok?'ok':'bad');
}
function record(){
  if(READONLY) return;
  const st=G.st, score = G.marks.filter(Boolean).length/G.n*10, k=G.level+':'+G.gid;
  const r = {...resOf(st.sid)}; const prev=r[k];
  r[k] = {best: Math.max(prev?.best??0, score), last: score, tries:(prev?.tries||0)+1, date:new Date().toISOString().slice(0,10)};
  put('resultados', st.sid, {r, cursoId:st.cursoId, docenteUid:st.docenteUid, estudianteId:st.sid});
}
function nextQ(){ G.i++; G.answered=false; if(G.i<G.n){ G.q=GAMES[G.gid].gen(G.i,G.ctx); } else record(); render(); if(G.i<G.n) autoPlay(); }

/* ---------- Coordinación ---------- */
function cursoStats(c){
  const g=GR[c.grado], ests=estDe(c.id), p=planOf(c.grado), u=p.unidades[p.activa]||p.unidades[0], games=u?.juegos||[];
  let done=0; const avgs=[]; const dist={};
  ests.forEach(s=>{ const a=avgFor(s.id,g.lv,games); done+=a.done; if(a.avg!=null){ avgs.push(a.avg); const code=grade(g.lv,a.avg).code; dist[code]=(dist[code]||0)+1; } });
  const expected=ests.length*games.length;
  return {g, ests, u, avance: expected? done/expected : null, prom: mean(avgs), dist};
}
const CODE_SCORE = {A:9,EP:6,I:2,DAR:9.5,AAR:8,PAAR:5,NAAR:2};
function renderCoord(){
  const cs = S.rol==='docente' ? misCursos() : cursosList();
  const rows = cs.map(c=>{ const st=cursoStats(c);
    const distHTML = Object.entries(st.dist).map(([code,n])=>`<span class="chip ${grade(st.g.lv, CODE_SCORE[code]).cls}">${code} ${n}</span>`).join(' ') || '<span class="muted">—</span>';
    return `<tr><td><button class="link" data-act="curso" data-id="${c.id}" data-t="notas"><b>${esc(cursoName(c))}</b></button></td><td>${esc(c.docenteNombre||'—')}</td><td class="num">${st.ests.length}</td>
      <td>${esc(st.u?.titulo||'—')}</td><td class="num">${st.avance==null?'—':Math.round(st.avance*100)+' %'}</td><td class="num"><b>${fmt(st.prom)}</b></td><td>${distHTML}</td></tr>`; }).join('');
  const totalEst = cs.reduce((n,c)=>n+estDe(c.id).length,0);
  app.innerHTML = header(READONLY?'':`<button class="btn ghost" data-act="home">Mis cursos</button>`) + statusBar() + `
    <h1>Panel de coordinación</h1>
    <p class="muted">${cs.length} paralelos · ${totalEst} estudiantes. El avance mide cuántas evaluaciones de la unidad actual ya se completaron.${S.rol==='docente'?' Como docente, aquí ves solo tus paralelos.':''}</p>
    <section class="panel"><div class="row spread"><h2>Avance por paralelo</h2><button class="btn small" data-act="csv" data-k="coord">Copiar para Excel</button></div>
      <div class="tablewrap"><table><thead><tr><th>Paralelo</th><th>Docente</th><th class="num">Estudiantes</th><th>Unidad actual</th><th class="num">Avance</th><th class="num">Promedio</th><th>Distribución</th></tr></thead>
      <tbody>${rows || `<tr><td colspan="7" class="muted">Aún no hay paralelos creados.</td></tr>`}</tbody></table></div>
      <div id="csvbox"></div></section>
    ${scalesHTML()}`;
}

/* ---------- Usuarios (administrador) ---------- */
function renderUsuarios(){
  const list = Object.entries(DB.usuarios).map(([id,u])=>({id,...u})).sort((a,b)=>(a.rol==='pendiente'?0:1)-(b.rol==='pendiente'?0:1) || (a.nombre||'').localeCompare(b.nombre||'','es'));
  app.innerHTML = header(`<button class="btn ghost" data-act="home">Mis cursos</button>`) + statusBar() + `
    <h1>Usuarios</h1><p class="muted">Aprueba a docentes y coordinadores. Quien entra con Google por primera vez aparece como pendiente.</p>
    <section class="panel"><div class="tablewrap"><table><thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th></tr></thead><tbody>${list.map(u=>`<tr><td><b>${esc(u.nombre||'—')}</b></td><td>${esc(u.email||'')}</td>
      <td>${u.id===S.user.uid?'Administrador':`<select data-act="rol" data-id="${u.id}" aria-label="Rol de ${esc(u.nombre||u.email||'')}">${['pendiente','docente','coordinador'].map(r=>`<option value="${r}" ${u.rol===r?'selected':''}>${ROLES[r]}</option>`).join('')}</select>`}</td></tr>`).join('') || '<tr><td colspan="3" class="muted">Nadie más ha entrado todavía.</td></tr>'}</tbody></table></div></section>`;
}

/* ---------- Exportar ---------- */
function csvRows(kind){
  if(kind==='coord'){
    const rows=[['Grado','Paralelo','Docente','Estudiantes','Unidad actual','Avance %','Promedio','Distribución']];
    (S.rol==='docente'?misCursos():cursosList()).forEach(c=>{ const st=cursoStats(c); rows.push([st.g.name,c.paralelo,c.docenteNombre||'',st.ests.length,st.u?.titulo||'',st.avance==null?'':Math.round(st.avance*100),fmt(st.prom),Object.entries(st.dist).map(([k,n])=>k+' '+n).join(' ')]); });
    return rows;
  }
  const c=DB.cursos[view.cid], g=GR[c.grado], p=planOf(c.grado);
  if(kind==='pins'){ const rows=[['Paralelo','Código de clase','Estudiante','PIN']]; estDe(view.cid).forEach(s=>rows.push([cursoName(c),c.codigo,s.nombre,s.pin])); return rows; }
  const rows=[['Paralelo','Estudiante','Unidad','Juego','Mejor nota','Última nota','Intentos','Fecha']];
  estDe(view.cid).forEach(s=>{ const r=resOf(s.id);
    p.unidades.forEach(u=>{ (u.juegos||[]).forEach(k=>{ const x=r[g.lv+':'+k]; rows.push([cursoName(c),s.nombre,u.titulo,GAMES[k].title,x?fmt(x.best):'',x?fmt(x.last):'',x?x.tries:0,x?x.date:'']); });
      const a=avgFor(s.id,g.lv,u.juegos||[]); rows.push([cursoName(c),s.nombre,u.titulo,'PROMEDIO DE LA UNIDAD',fmt(a.avg),'','',grade(g.lv,a.avg).label]); }); });
  return rows;
}
const toCSV = rows => rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(';')).join('\n');

/* ---------- Eventos ---------- */
app.addEventListener('click',async e=>{
  const b=e.target.closest('[data-act]'); if(!b||b.tagName==='SELECT'||b.tagName==='INPUT') return;
  const a=b.dataset.act;
  if(a==='anon'){ BUSY=true; render(); try{ await auth.signInAnonymously(); }catch(err){ toast('No se pudo iniciar. Revisa tu conexión.'); } BUSY=false; }
  else if(a==='google'){ try{ await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()); }
    catch(err){ if(err?.code==='auth/popup-blocked'||err?.code==='auth/operation-not-supported-in-this-environment') auth.signInWithRedirect(new firebase.auth.GoogleAuthProvider()); else if(err?.code!=='auth/popup-closed-by-user') toast('No se pudo entrar con Google. Inténtalo de nuevo.'); } }
  else if(a==='logout'){ if(S.tipo==='estudiante' && S.user){ try{ await fs.collection('vinculos').doc(S.user.uid).delete(); }catch(err){} } await auth.signOut(); }
  else if(a==='reload'){ location.reload(); }
  else if(a==='copyuid'){ try{ await navigator.clipboard.writeText(S.user.uid); toast('Copiado'); }catch(err){ toast('Selecciona el código y cópialo.'); } }
  else if(a==='curso'){ view={name:'curso',cid:b.dataset.id,tab:b.dataset.t||view.tab}; pendingDelete=null; NOTAS_U='all'; render(); }
  else if(a==='tab'){ view.tab=b.dataset.t; pendingDelete=null; render(); }
  else if(a==='open'){ view={name:'student',sid:b.dataset.id}; render(); }
  else if(a==='home'){ view={name:'home'}; render(); }
  else if(a==='coord'){ view={name:'coord'}; render(); }
  else if(a==='usuarios'){ view={name:'usuarios'}; render(); }
  else if(a==='play'){ unlockAudio(); startGame(b.dataset.g); }
  else if(a==='listen'){ unlockAudio().then(()=>G.q.play()); }
  else if(a==='soundtest'){ await unlockAudio(); const c=ac(); const o=c.createOscillator(), g=c.createGain(), t=c.currentTime+.05;
    o.frequency.value=660; g.gain.setValueAtTime(.4,t); g.gain.exponentialRampToValueAtTime(.0001,t+.8); o.connect(g).connect(c.destination); o.start(t); o.stop(t+.9);
    setTimeout(()=>tone(72,0,.8,.4),1000);
    toast(`Prueba de sonido: navegador ${c.state}, Tone ${window.Tone?Tone.getContext().rawContext.state:'no cargó'}. Debes oír dos pitidos.`); }
  else if(a==='metro'){ unlockAudio(); if(METRO.on) metroStop(); else metroStart(); b.textContent=METRO.on?'Detener':'Iniciar'; }
  else if(a==='style'){ unlockAudio(); playStyle(b.dataset.s,4); }
  else if(a==='song'){ stopSong(); SONG_OPEN=b.dataset.s; render(); }
  else if(a==='songplay'){ unlockAudio(); playSong(SONG_OPEN,99,true); }
  else if(a==='songstop'){ stopSong(); }
  else if(a==='ans'){ answer(+b.dataset.i); }
  else if(a==='next'){ nextQ(); }
  else if(a==='back'){ view={name:'student',sid:G?.st?.sid||view.sid}; render(); }
  else if(a==='nu'){ NOTAS_U=b.dataset.u; render(); }
  else if(a==='askdel'){ pendingDelete=b.dataset.id; render(); }
  else if(a==='nodel'){ pendingDelete=null; render(); }
  else if(a==='delest'){ const id=b.dataset.id, s=DB.estudiantes[id], c=DB.cursos[s?.cursoId]; pendingDelete=null;
    if(c && s?.pin) del('claves', `${c.codigo}-${s.pin}`); del('estudiantes',id); if(DB.resultados[id]) del('resultados',id); toast('Estudiante eliminado'); }
  else if(a==='delcurso'){ const id=view.cid; pendingDelete=null; view={name:'home'}; del('cursos',id); toast('Paralelo eliminado'); }
  else if(a==='uactiva'){ PLAN_DRAFT.activa=+b.dataset.u; render(); }
  else if(a==='uadd'){ PLAN_DRAFT.unidades.push({titulo:`Unidad ${PLAN_DRAFT.unidades.length+1}`,objetivo:'',desde:'',hasta:'',juegos:[]}); render(); }
  else if(a==='udel'){ const i=+b.dataset.u; PLAN_DRAFT.unidades.splice(i,1); if(PLAN_DRAFT.activa>=PLAN_DRAFT.unidades.length) PLAN_DRAFT.activa=0; else if(PLAN_DRAFT.activa>i) PLAN_DRAFT.activa--; render(); }
  else if(a==='saveplan'){ const {grado}=PLAN_DRAFT;
    const clean={activa:PLAN_DRAFT.activa, unidades:PLAN_DRAFT.unidades.map(u=>({titulo:(u.titulo||'').trim()||'Unidad', objetivo:u.objetivo||'', desde:u.desde||'', hasta:u.hasta||'', juegos:u.juegos||[]}))};
    PLAN_DRAFT=null; put('planes', grado, clean); toast(`Planificación de ${GR[grado].name} guardada`); }
  else if(a==='csv'){ const text=toCSV(csvRows(b.dataset.k));
    const done=()=>toast('Copiado. Pégalo en Excel o Google Sheets.');
    const fallback=()=>{ document.getElementById('csvbox').innerHTML='<textarea class="copy" id="csvtext" aria-label="Datos para copiar" readonly></textarea><p class="note">Selecciona todo y copia este texto.</p>'; const t=document.getElementById('csvtext'); t.value=text; t.select(); };
    try{ navigator.clipboard.writeText(text).then(done,fallback); }catch(err){ fallback(); } }
});
app.addEventListener('change',e=>{
  const el=e.target;
  if(el.dataset.act==='rol'){ const id=el.dataset.id; const u={...DB.usuarios[id], rol:el.value}; put('usuarios', id, u); toast('Rol actualizado'); }
});
/* Activa el audio en el primer toque (Android/iPhone lo exigen) y lo reactiva si el sistema lo pausó */
function unlockAudio(){
  try{
    if(window.Tone){ toneReady(); Tone.start().catch(()=>{}); }
    const ctxs = [ac()]; if(window.Tone) ctxs.push(Tone.getContext().rawContext);
    for(const raw of ctxs){ if(raw.state!=='running') raw.resume().catch(()=>{});
      const buf=raw.createBuffer(1,1,22050), src=raw.createBufferSource(); src.buffer=buf; src.connect(raw.destination); src.start(0); }
    return ctxs.every(c=>c.state==='running') ? Promise.resolve() : Promise.race([Promise.all(ctxs.map(c=>c.resume())), new Promise(r=>setTimeout(r,400))]);
  }catch(e){ try{ ac(); }catch(_){} return Promise.resolve(); }
}
['pointerdown','touchend','keydown'].forEach(ev=>document.addEventListener(ev,()=>{ unlockAudio(); },{passive:true}));
document.addEventListener('visibilitychange',()=>{ if(!document.hidden && window.Tone && TS){ Tone.getContext().rawContext.resume?.().catch(()=>{}); } });
