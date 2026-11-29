import {initializeTestEnvironment, assertSucceeds, assertFails} from '@firebase/rules-unit-testing';
import fs from 'node:fs';
const env = await initializeTestEnvironment({projectId:'demo-musicaula', firestore:{rules:fs.readFileSync(new URL('../firestore.rules', import.meta.url),'utf8'), host:'127.0.0.1', port:8080}});
await env.withSecurityRulesDisabled(async c=>{ const db=c.firestore();
  await db.doc('admins/ADMIN').set({});
  await db.doc('usuarios/ADMIN').set({nombre:'Jose',email:'a@x',rol:'pendiente',creado:'x'});
  await db.doc('usuarios/DOC').set({nombre:'Doc',email:'d@x',rol:'docente',creado:'x'});
  await db.doc('usuarios/DOC2').set({nombre:'Doc2',email:'d2@x',rol:'docente',creado:'x'});
  await db.doc('usuarios/COORD').set({nombre:'Co',email:'c@x',rol:'coordinador',creado:'x'});
  await db.doc('usuarios/PEND').set({nombre:'P',email:'p@x',rol:'pendiente',creado:'x'});
});
const as = id => env.authenticatedContext(id).firestore();
const anon = id => env.authenticatedContext(id,{firebase:{sign_in_provider:'anonymous'}}).firestore();
let n=0; const t=async(name,p)=>{ try{ await p; n++; console.log('ok  ',name);}catch(e){ console.log('FAIL',name,e.message); process.exitCode=1; } };
const doc=as('DOC'), doc2=as('DOC2'), coord=as('COORD'), adm=as('ADMIN'), pend=as('PEND'), st=anon('ANON1'), st2=anon('ANON2');
// usuarios
await t('nuevo usuario se registra pendiente', assertSucceeds(as('NEW').doc('usuarios/NEW').set({nombre:'n',email:'e',rol:'pendiente',creado:'x'})));
await t('nuevo usuario no puede darse rol docente', assertFails(as('NEW2').doc('usuarios/NEW2').set({nombre:'n',email:'e',rol:'docente',creado:'x'})));
await t('pendiente no puede subirse de rol', assertFails(pend.doc('usuarios/PEND').set({nombre:'P',email:'p@x',rol:'docente',creado:'x'})));
await t('admin asigna rol', assertSucceeds(adm.doc('usuarios/PEND').set({nombre:'P',email:'p@x',rol:'pendiente',creado:'x'})));
await t('admin lista usuarios', assertSucceeds(adm.collection('usuarios').get()));
await t('docente no lista usuarios', assertFails(doc.collection('usuarios').get()));
// cursos
await t('docente crea su curso', assertSucceeds(doc.doc('cursos/2egb-A').set({grado:'2egb',paralelo:'A',docenteUid:'DOC',codigo:'ABCDEF'})));
await t('id de paralelo invalido', assertFails(doc.doc('cursos/2egb-G').set({grado:'2egb',paralelo:'G',docenteUid:'DOC'})));
await t('docente no crea curso a nombre de otro', assertFails(doc.doc('cursos/3egb-A').set({grado:'3egb',paralelo:'A',docenteUid:'DOC2'})));
await t('pendiente no crea curso', assertFails(pend.doc('cursos/4egb-A').set({grado:'4egb',paralelo:'A',docenteUid:'PEND'})));
await t('coord no crea curso', assertFails(coord.doc('cursos/4egb-B').set({grado:'4egb',paralelo:'B',docenteUid:'COORD'})));
await t('docente2 no modifica curso ajeno', assertFails(doc2.doc('cursos/2egb-A').set({grado:'2egb',paralelo:'A',docenteUid:'DOC2'})));
await t('staff lee cursos', assertSucceeds(coord.collection('cursos').get()));
await t('estudiante no lee cursos', assertFails(st.collection('cursos').get()));
// estudiantes y claves
await t('docente crea estudiante', assertSucceeds(doc.doc('estudiantes/e1').set({cursoId:'2egb-A',nombre:'Ana',pin:'1234',docenteUid:'DOC'})));
await t('docente crea clave', assertSucceeds(doc.doc('claves/ABCDEF-1234').set({estudianteId:'e1',cursoId:'2egb-A',docenteUid:'DOC',nombre:'Ana',grado:'2egb'})));
await t('docente lista sus estudiantes', assertSucceeds(doc.collection('estudiantes').where('docenteUid','==','DOC').get()));
await t('docente2 no lista estudiantes ajenos', assertFails(doc2.collection('estudiantes').where('docenteUid','==','DOC').get()));
await t('coord lista todos', assertSucceeds(coord.collection('estudiantes').get()));
await t('estudiante no lee estudiantes', assertFails(st.collection('estudiantes').get()));
await t('estudiante lee clave exacta', assertSucceeds(st.doc('claves/ABCDEF-1234').get()));
await t('estudiante no lista claves', assertFails(st.collection('claves').get()));
// vinculos
await t('vinculo con clave falsa falla', assertFails(st2.doc('vinculos/ANON2').set({clave:'ABCDEF-1234',estudianteId:'e9',cursoId:'2egb-A',docenteUid:'DOC'})));
await t('vinculo correcto', assertSucceeds(st.doc('vinculos/ANON1').set({clave:'ABCDEF-1234',estudianteId:'e1',cursoId:'2egb-A',docenteUid:'DOC',nombre:'Ana',grado:'2egb'})));
await t('no crear vinculo ajeno', assertFails(st2.doc('vinculos/ANON1').set({clave:'ABCDEF-1234',estudianteId:'e1',cursoId:'2egb-A',docenteUid:'DOC'})));
// resultados
const R={r:{'elemental:notaE':{best:8,last:8,tries:1,date:'x'}},cursoId:'2egb-A',docenteUid:'DOC',estudianteId:'e1'};
await t('estudiante lee su resultado inexistente', assertSucceeds(st.doc('resultados/e1').get()));
await t('estudiante guarda su nota', assertSucceeds(st.doc('resultados/e1').set(R)));
await t('estudiante no guarda nota de otro', assertFails(st.doc('resultados/e2').set({...R,estudianteId:'e2'})));
await t('estudiante sin vinculo no guarda', assertFails(st2.doc('resultados/e1').set(R)));
await t('docente guarda nota (juego en su dispositivo)', assertSucceeds(doc.doc('resultados/e1').set(R)));
await t('docente2 no guarda nota ajena', assertFails(doc2.doc('resultados/e1').set({...R,docenteUid:'DOC2'})));
await t('docente lee sus resultados', assertSucceeds(doc.collection('resultados').where('docenteUid','==','DOC').get()));
await t('coord lee resultados', assertSucceeds(coord.collection('resultados').get()));
await t('coord no modifica resultados', assertFails(coord.doc('resultados/e1').set(R)));
// planes
await t('estudiante lee planes', assertSucceeds(st.doc('planes/2egb').get()));
await t('docente guarda plan', assertSucceeds(doc.doc('planes/2egb').set({activa:0,unidades:[]})));
await t('coord no guarda plan', assertFails(coord.doc('planes/2egb').set({activa:0,unidades:[]})));
await t('estudiante no guarda plan', assertFails(st.doc('planes/2egb').set({activa:0,unidades:[]})));
await t('admins no se puede escribir', assertFails(doc.doc('admins/DOC').set({})));
await t('estudiante borra su vinculo', assertSucceeds(st.doc('vinculos/ANON1').delete()));
console.log('passed', n); await env.cleanup();
