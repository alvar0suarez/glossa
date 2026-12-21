// Comprueba los cursos.
//   node tools/test-content.js                      todas las semanas de todos los cursos
//   node tools/test-content.js courses/pl-3.js      la semana 1 del curso más ese archivo
// Cada semana nueva vive en courses/<curso>-<n>.js y hace window.CONTENT.<curso>.semanas.push({...}).
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
global.window = {};
const load = f => require(path.join(ROOT, f));
load('courses/index.js');
const C = require('../js/core.js');
let problems = 0;
const bad = (...a) => { problems++; console.log('✗', ...a); };
const ACTIVE = window.COURSES.filter(c => c.estado === 'activo');
for (const co of ACTIVE) load(`courses/${co.id}.js`);

const args = process.argv.slice(2).map(f => f.replace(/^\.\//, ''));
const weekFiles = args.length ? args : fs.readdirSync(path.join(ROOT, 'courses')).filter(f => /^[a-z]+-\d+\.js$/.test(f)).sort((a, b) => {
  const [, ca, na] = a.match(/^([a-z]+)-(\d+)/), [, cb, nb] = b.match(/^([a-z]+)-(\d+)/);
  return ca === cb ? na - nb : ca < cb ? -1 : 1;
}).map(f => 'courses/' + f);
const fileOfWeek = {};
for (const f of weekFiles) {
  const m = path.basename(f).match(/^([a-z]+)-(\d+)\.js$/);
  if (!m) { bad('nombre de archivo raro (debe ser courses/<curso>-<n>.js):', f); continue; }
  const [, cid, nStr] = m, n = +nStr;
  const data = window.CONTENT[cid];
  if (!data) { bad(f, 'no hay curso', cid); continue; }
  const before = data.semanas.length;
  try { load(f); } catch (e) { bad(f, 'no se puede cargar:', e.message); continue; }
  const added = data.semanas.slice(before);
  if (added.length !== 1) bad(f, 'debe añadir exactamente una semana y añade', added.length);
  for (const s of added) { if (s.n !== n) bad(f, `la semana dice n: ${s.n} y el archivo es la ${n}`); fileOfWeek[cid + s.n] = f; }
}

const str = v => typeof v === 'string' && v.trim().length > 0;
const stars = s => typeof s === 'string' && (s.replace(/\*\*/g, '').split('*').length - 1) % 2 === 1;
// Una lección (del curso o del plan express): texto, tarjetas, bloques y ejercicios. Devuelve cuántas tarjetas tiene.
function checkLesson(co, l, at, vseen, express) {
  let nv = 0;
  if (!str(l.titulo) || !str(l.intro) || !(l.min > 0)) bad(at, 'falta titulo, intro o min');
  if (stars(l.intro)) bad(at, 'asteriscos desparejados en intro');
  if (!Array.isArray(l.vocab) || !Array.isArray(l.bloques) || !Array.isArray(l.ejercicios)) { bad(at, 'vocab, bloques o ejercicios no son listas'); return 0; }
  for (const v of l.vocab) {
    nv++;
    if (!Array.isArray(v) || !str(v[0]) || !str(v[1])) { bad(at, 'tarjeta mal formada', JSON.stringify(v)); continue; }
    if (v.length > 2 && !(express && v.length === 3 && v[2] === 'entender')) bad(at, 'tarjeta con un tercer campo raro (solo vale «entender», y solo en el plan express)', JSON.stringify(v));
    const k = C.normKey(v[0]);
    if (vseen.has(k)) bad(at, 'vocabulario repetido:', v[0], '(ya está en', vseen.get(k) + ')'); else vseen.set(k, l.id);
  }
  for (const b of l.bloques) {
    if (b.t === 'tabla') {
      if (!Array.isArray(b.cab) || !Array.isArray(b.filas)) { bad(at, 'tabla sin cab o filas'); continue; }
      for (const f of b.filas) if (f.length !== b.cab.length) bad(at, 'fila con columnas distintas', JSON.stringify(f));
      for (const j of b.audio || []) if (!(j >= 0 && j < b.cab.length)) bad(at, 'columna de audio fuera de la tabla', j);
    } else if (b.t === 'p' || b.t === 'nota') {
      if (!str(b.x)) bad(at, 'bloque', b.t, 'sin texto x'); else if (stars(b.x)) bad(at, 'asteriscos desparejados en', b.x.slice(0, 50));
    } else if (b.t === 'ej') {
      if (!Array.isArray(b.items) || b.items.some(it => !Array.isArray(it) || !str(it[0]) || !str(it[1]))) bad(at, 'ejemplos mal formados');
    } else bad(at, 'tipo de bloque desconocido', b.t);
  }
  for (const e of l.ejercicios) {
    if (!['mc', 'oir', 'orden', 'decir'].includes(e.t)) { bad(at, 'tipo de ejercicio desconocido', e.t); continue; }
    if (e.t === 'mc' && (!str(e.q) || stars(e.q))) bad(at, 'mc sin pregunta o con asteriscos desparejados');
    if ((e.t === 'mc' || e.t === 'oir') && (!Array.isArray(e.ops) || e.ops.length < 2 || !(e.ok >= 0 && e.ok < e.ops.length))) bad(at, 'opciones o respuesta mal', JSON.stringify(e).slice(0, 80));
    if (e.ops && new Set(e.ops).size !== e.ops.length) bad(at, 'opciones repetidas', JSON.stringify(e.ops));
    if (e.t === 'oir' && e.ops && e.ops[e.ok] !== e.x) bad(at, 'oir: ops[ok] debe ser igual a x', e.x);
    if (e.t === 'orden' && (!str(e.es) || !str(e.x) || e.x.split(' ').length < 2)) bad(at, 'orden necesita es y una x de 2 palabras o más', e.x);
    if (e.t === 'decir' && !co.oido) bad(at, 'decir en un idioma sin reconocimiento de voz');
    if (e.t === 'decir' && (!str(e.es) || !str(e.x))) bad(at, 'decir incompleto');
    // otros órdenes que también valen: solo en «orden», y con las mismas palabras (son las fichas que se ordenan)
    const bolsa = t => String(t).split(' ').map(w => C.normSentence(w)).sort().join(' ');
    if (e.alt != null && (e.t !== 'orden' || !Array.isArray(e.alt) || e.alt.some(x => !str(x) || bolsa(x) !== bolsa(e.x)))) bad(at, 'alt va solo en «orden», con las mismas palabras que x', JSON.stringify(e.alt));
  }
  if (express && !l.ejercicios.length) bad(at, 'lección del plan sin ejercicios');
  return nv;
}
const checkPareja = (where, n, p) => {
  if (!(p && str(p.tema) && Array.isArray(p.preguntas) && p.preguntas.length && Array.isArray(p.frases) && p.frases.length)) bad(where, 'semana', n, 'sin sesión con ella (pareja)');
  else {
    if (p.preguntas.some(q => !Array.isArray(q) || !str(q[0]) || !str(q[1]))) bad(where, 'pareja.preguntas debe ser [[pl, es], …]');
    if (p.frases.some(f => !str(f))) bad(where, 'pareja.frases debe ser una lista de frases');
    if (p.reto && (!Array.isArray(p.reto) || !str(p.reto[0]) || !str(p.reto[1]))) bad(where, 'pareja.reto debe ser [pl, es]');
  }
};
for (const co of ACTIVE) {
  const data = window.CONTENT[co.id];
  if (!data) { bad('falta contenido de', co.id); continue; }
  data.semanas.sort((a, b) => a.n - b.n);
  if (data.semanasTitulos.length !== 8 || data.programa.length !== 8) bad(co.id, 'títulos o programa sin 8 semanas');
  const vseen = new Map(), ids = new Set(), nseen = new Set(); let nv = 0, nr = 0, nl = 0;
  for (const s of data.semanas) {
    const where = fileOfWeek[co.id + s.n] || `courses/${co.id}.js`;
    if (nseen.has(s.n)) bad(co.id, 'semana repetida', s.n); nseen.add(s.n);
    if (!Array.isArray(s.lecciones) || !s.lecciones.length) { bad(where, 'sin lecciones'); continue; }
    for (const l of s.lecciones) {
      nl++;
      const at = `${where} ${l.id}`;
      if (ids.has(l.id)) bad('id repetido', l.id); ids.add(l.id);
      if (!new RegExp(`^${co.id}${s.n}-\\d+$`).test(l.id)) bad(at, `id de lección debe ser ${co.id}${s.n}-<número>`);
      nv += checkLesson(co, l, at, vseen, false);
    }
    for (const r of s.lecturas || []) {
      nr++;
      const at = `${where} ${r.id}`;
      if (ids.has(r.id)) bad('id repetido', r.id); ids.add(r.id);
      if (!new RegExp(`^${co.id}${s.n}-r\\d+$`).test(r.id)) bad(at, `id de lectura debe ser ${co.id}${s.n}-r<número>`);
      checkLectura(at, r);
    }
    if (co.id === 'pl') checkPareja(where, s.n, s.pareja);
  }
  console.log(`${co.id} · semanas ${data.semanas.map(s => s.n).join(',')} · lecciones ${nl} · tarjetas ${nv} · lecturas ${nr}`);
}

// Una lectura (del curso o del plan express): título, texto y nivel, traducción, cada palabra del texto con su glosa
// y preguntas de comprensión.
function checkLectura(at, r) {
  if (!str(r.titulo) || !str(r.texto) || !str(r.nivel)) { bad(at, 'falta titulo, texto o nivel'); return; }
  if (!str(r.traduccion)) bad(at, 'lectura sin traducción');
  const glosa = r.glosa || {}, keys = Object.keys(glosa);
  for (const k of keys) if (!str(glosa[k])) bad(at, 'glosa vacía para', k);
  const missing = new Set();
  for (const w of C.words(r.texto)) {
    const low = w.toLowerCase();
    if (!(low in glosa) && !keys.some(k => C.normKey(k) === C.normKey(w)) && !keys.some(k => C.foldKey(k) === C.foldKey(w))) missing.add(w);
  }
  if (missing.size) bad(at, 'palabras sin glosa:', Array.from(missing).join(', '));
  if (!Array.isArray(r.preguntas) || !r.preguntas.length) bad(at, 'sin preguntas');
  else for (const q of r.preguntas) if (!str(q.q) || !Array.isArray(q.ops) || !(q.ok >= 0 && q.ok < q.ops.length)) bad(at, 'pregunta mal', JSON.stringify(q).slice(0, 80));
}
// Plan express (courses/<curso>-express.js → CONTENT.<curso>.express, de cualquier idioma): una lección por día, ids
// <curso>x-<día>, días seguidos del 1 al último sin huecos, semanas con meta y controles (con escena y hablar si un rato
// tiene conversación, con escucha si tiene escucha nativa, y en el polaco, con la sesión con ella); frases sin repetir
// dentro del plan (con el curso sí pueden coincidir: entonces son la misma tarjeta). Los ratos del día (`bloques`)
// suman los minutos del plan y sus tareas, los del rato; cada tarea cuenta con una actividad de Glossa que está en el
// rato. Lo que es solo de ese plan (`textos`, `ultimo`, `nivelIA`, y en cada rato `rutina`, `hora` y `detalle`) es
// opcional, y si está, bien hecho.
const ymd = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const ACTIVIDADES = ['lec', 'rep', 'aud', 'esc', 'con', 'par', 'hab', 'lee', 'rit', 'res'];
const VISTAS = ['leccion', 'repasar', 'drill', 'escucha', 'chat', 'grabar', 'pareja', 'ejercicios', 'ritmo', 'responder'];
function checkBloques(f, x) {
  if (!Array.isArray(x.bloques) || !x.bloques.length) { bad(f, 'el plan no tiene bloques (los ratos del día)'); return; }
  const vistos = new Set();
  for (const b of x.bloques) {
    const at = `${f} bloque ${b.id}`;
    if (!/^[a-z]+$/.test(b.id || '') || vistos.has(b.id)) bad(at, 'id vacío, raro o repetido'); vistos.add(b.id);
    if (!str(b.titulo) || !str(b.que) || !(b.min > 0) || !(b.listo > 0 && b.listo <= b.min)) bad(at, 'falta titulo, que, min o listo (0 < listo ≤ min)');
    if (!Array.isArray(b.act) || !b.act.length || b.act.some(a => ACTIVIDADES.indexOf(a) < 0)) bad(at, 'act: actividades de Glossa', JSON.stringify(b.act));
    if (!Array.isArray(b.tareas) || !b.tareas.length) { bad(at, 'sin tareas'); continue; }
    for (const t of b.tareas) if (!Array.isArray(t) || t.length !== 4 || (b.act || []).indexOf(t[0]) < 0 || !str(t[1]) || !(t[2] > 0) || VISTAS.indexOf(t[3]) < 0) bad(at, 'tarea mal hecha (actividad del rato, nombre, minutos, vista):', JSON.stringify(t));
    const suma = b.tareas.reduce((a, t) => a + (Number(t[2]) || 0), 0);
    if (suma !== b.min) bad(at, `sus tareas suman ${suma} minutos y el rato tiene ${b.min}`);
    if (b.rutina !== undefined && !str(b.rutina)) bad(at, 'rutina: el nombre de su rutina en Kairós');
    if (b.hora !== undefined && !/^([01]?\d|2[0-3]):[0-5]\d$/.test(b.hora)) bad(at, 'hora: «9:45», «21:30»…', JSON.stringify(b.hora));
    if (b.detalle !== undefined && !str(b.detalle)) bad(at, 'detalle: lo que se hace en el rato, en una frase');
    // sin clave de Claude, lo que se hace en los minutos de la conversación (tareasDe en js/app.js)
    if (b.sinClave !== undefined) {
      const sc = b.sinClave;
      if (!b.tareas.some(t => t[0] === 'con')) bad(at, 'sinClave sin conversación (con) en sus tareas');
      if (!Array.isArray(sc) || sc.length !== 3 || (b.act || []).indexOf(sc[0]) < 0 || sc[0] === 'con' || !str(sc[1]) || VISTAS.indexOf(sc[2]) < 0) bad(at, 'sinClave: [actividad del rato, nombre, vista]', JSON.stringify(sc));
      if (sc && sc[2] === 'responder' && !x.responder) bad(at, 'sinClave lleva a Responder y el plan no tiene responder');
    }
  }
  const todas = [].concat(...x.bloques.map(b => b.act || []));
  if (new Set(todas).size !== todas.length) bad(f, 'una actividad cuenta en dos ratos', JSON.stringify(todas));
  const total = x.bloques.reduce((a, b) => a + (Number(b.min) || 0), 0);
  if (total !== x.minutos) bad(f, `los ratos suman ${total} minutos y el plan dice ${x.minutos}`);
}
// Lo que es solo de un plan (planTexto, queBloque y planNivelIA en js/app.js): opcional, y si está, de la forma que lee
// la app. Un texto que falta no es un error: la app dice lo general.
const TEXTOS = { faltan: 1, hoy: 2, despues: 1, intro: 3, terminado: 1, atraso: 1, lecFin: 1, solo: 1, ajustes: 1, interruptor: 1 };
function checkPropio(f, x) {
  if (x.textos !== undefined) {
    if (!x.textos || typeof x.textos !== 'object') bad(f, 'textos: un objeto');
    else for (const k of Object.keys(x.textos)) {
      const v = x.textos[k], n = TEXTOS[k];
      if (!n) bad(f, `textos.${k}: la app no lo usa (usa ${Object.keys(TEXTOS).join(', ')})`);
      else if (n === 1 ? !str(v) : !Array.isArray(v) || !v.length || v.length > n || v.some(t => !str(t))) bad(f, `textos.${k}: ${n === 1 ? 'una frase' : `una lista de hasta ${n} frases`}`);
    }
  }
  if (x.ultimo !== undefined) {
    const u = x.ultimo || {}, ids = (x.bloques || []).map(b => b.id);
    if (u.sin !== undefined && (!Array.isArray(u.sin) || u.sin.some(id => ids.indexOf(id) < 0) || u.sin.length >= ids.length)) bad(f, 'ultimo.sin: los ratos que no hay el último día (no todos)', JSON.stringify(u.sin));
    for (const k of ['que', 'nota']) if (u[k] !== undefined && (!u[k] || typeof u[k] !== 'object' || Object.keys(u[k]).some(id => ids.indexOf(id) < 0 || !str(u[k][id])))) bad(f, `ultimo.${k}: una frase por rato`, JSON.stringify(u[k]));
  }
  if (x.nivelIA !== undefined && (!str(x.nivelIA) || x.nivelIA.indexOf('{dia}') < 0)) bad(f, 'nivelIA: lo que se le dice a Claude, con {dia}');
  if (x.responder !== undefined) checkResponder(f, x);
  if (x.ensayo !== undefined) checkEnsayo(f, x);
}
// El ensayo de la noche (Hablar › Ensayo de la cena): momentos en orden, cada uno con sus frases [en el idioma, en
// español, cuándo]. Son frases que ya ha visto: del plan o del curso, tal cual; y sin repetir ninguna.
function checkEnsayo(f, x) {
  const e = x.ensayo, at = `${f} ensayo`, cid = (/courses\/([a-z]+)-express\.js$/.exec(f) || [])[1];
  if (!e || !str(e.titulo) || !Array.isArray(e.momentos) || !e.momentos.length) { bad(at, 'falta titulo o momentos'); return; }
  if (e.intro !== undefined && !str(e.intro)) bad(at, 'intro: una frase');
  if (e.hoy !== undefined && !str(e.hoy)) bad(at, 'hoy: lo que dice Hoy en los últimos días');
  if (e.dias !== undefined && !(Number.isInteger(e.dias) && e.dias >= 1 && e.dias <= x.dias)) bad(at, `dias: cuántos días antes del último sale primero en Hoy (1-${x.dias})`, JSON.stringify(e.dias));
  const conocidas = new Set(C.frasesDelPlan(Object.assign({}, x, { ensayo: null })).map(C.normSentence));
  for (const s of (window.CONTENT[cid] || {}).semanas || []) for (const l of s.lecciones || []) {
    (l.vocab || []).forEach(v => conocidas.add(C.normSentence(v[0])));
    (l.bloques || []).forEach(b => { if (b.t === 'ej') (b.items || []).forEach(it => conocidas.add(C.normSentence(it[0]))); });
    (l.ejercicios || []).forEach(ej => { if (ej.x) conocidas.add(C.normSentence(ej.x)); });
  }
  const vistas = new Set();
  e.momentos.forEach((m, i) => {
    const w = `${at} momento ${i + 1}`;
    if (!m || !str(m.que) || !Array.isArray(m.frases) || !m.frases.length) { bad(w, 'falta que o frases'); return; }
    m.frases.forEach((fr, j) => {
      if (!Array.isArray(fr) || fr.length !== 3 || fr.some(v => !str(v))) { bad(`${w} #${j + 1}`, 'frase: [en el idioma, en español, cuándo]', JSON.stringify(fr)); return; }
      const k = C.normSentence(fr[0]);
      if (vistas.has(k)) bad(`${w} #${j + 1}`, 'repetida:', fr[0]); vistas.add(k);
      if (!conocidas.has(k)) bad(`${w} #${j + 1}`, 'no está en el plan ni en el curso (tiene que ser una frase que ya ha visto):', fr[0]);
      if (/[\/…+=]|\.\.\.|[()]/.test(fr[0])) bad(`${w} #${j + 1}`, 'tiene que poder decirse tal cual (sin «/», «…», «+» ni paréntesis):', fr[0]);
    });
  });
}
// Responder a la familia (vResponder en js/app.js): lo que te dicen, quién y desde qué día del plan, y respuestas que
// valen, [en el idioma, en español]; sin repetir lo que te dicen.
function checkResponder(f, x) {
  const rp = x.responder, at = `${f} responder`;
  if (!rp || !str(rp.titulo) || !Array.isArray(rp.preguntas) || !rp.preguntas.length) { bad(at, 'falta titulo o preguntas'); return; }
  if (rp.intro !== undefined && !str(rp.intro)) bad(at, 'intro: una frase');
  const vistas = new Set();
  rp.preguntas.forEach((p, i) => {
    const w = `${at} #${i + 1}`;
    if (!p || !Array.isArray(p.q) || !str(p.q[0]) || !str(p.q[1])) { bad(w, 'q: [lo que te dicen, en español]'); return; }
    if (!(Number.isInteger(p.dia) && p.dia >= 1 && p.dia <= x.dias)) bad(w, `dia: el día del plan desde el que sale (1-${x.dias})`, JSON.stringify(p.dia));
    if (p.de !== undefined && !str(p.de)) bad(w, 'de: quién te lo dice');
    if (!Array.isArray(p.r) || !p.r.length || p.r.some(r => !Array.isArray(r) || r.length !== 2 || !str(r[0]) || !str(r[1]))) bad(w, 'r: [[respuesta, en español], …]');
    if (p.nota !== undefined && !str(p.nota)) bad(w, 'nota: una frase');
    const k = C.normSentence(p.q[0]);
    if (vistas.has(k)) bad(w, 'repetida:', p.q[0]); vistas.add(k);
  });
}
for (const co of ACTIVE) {
  const f = `courses/${co.id}-express.js`;
  if (!fs.existsSync(path.join(ROOT, f)) || !window.CONTENT[co.id]) continue;
  try { load(f); } catch (e) { bad(f, 'no se puede cargar:', e.message); continue; }
  const x = window.CONTENT[co.id].express;
  if (!x) { bad(f, `no define CONTENT.${co.id}.express`); continue; }
  if (!str(x.id) || !str(x.titulo) || !str(x.lema) || !ymd(x.desde) || !ymd(x.hasta) || !(x.dias > 0) || !(x.minutos > 0)) { bad(f, 'cabecera del plan incompleta (id, titulo, lema, desde, hasta, dias, minutos)'); continue; }
  if (C.dayNum(x.hasta) - C.dayNum(x.desde) + 1 !== x.dias) bad(f, `dias (${x.dias}) no cuadra con ${x.desde} … ${x.hasta}`);
  checkBloques(f, x);
  checkPropio(f, x);
  // la app solo lo ve si index.html lo carga, y después del curso (que es el que crea CONTENT.<curso>)
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), iCurso = html.indexOf(`src="courses/${co.id}.js"`), iPlan = html.indexOf(`src="${f}"`);
  if (iPlan < 0 || iPlan < iCurso) bad(f, `index.html tiene que cargarlo (<script src="${f}">) después de courses/${co.id}.js`);
  if (!Array.isArray(x.semanas) || !x.semanas.length) { bad(f, 'plan sin semanas'); continue; }
  const tareas = [].concat(...(x.bloques || []).map(b => b.tareas || [])), hay = a => tareas.some(t => t[0] === a);
  const ids = new Set(), vseen = new Map(), dias = new Set(); let nl = 0, nv = 0, ne = 0, nr = 0, prev = 0;
  for (const s of window.CONTENT[co.id].semanas) for (const l of s.lecciones || []) ids.add(l.id);
  x.semanas.forEach((s, i) => {
    const where = `${f} semana ${s.n}`;
    if (s.n !== i + 1) bad(where, 'las semanas del plan van numeradas 1, 2, 3… en orden');
    if (!Array.isArray(s.dias) || s.dias.length !== 2 || !(s.dias[0] === prev + 1) || !(s.dias[1] >= s.dias[0])) bad(where, 'dias debe ser [primero, último] y seguir a la semana anterior', JSON.stringify(s.dias));
    prev = Array.isArray(s.dias) ? s.dias[1] : prev;
    if (!str(s.titulo) || !str(s.meta)) bad(where, 'falta titulo o meta');
    if (hay('con') && (!/^[a-z]+$/.test(s.escena || '') || !str(s.hablar))) bad(where, 'un rato tiene conversación: falta escena (la de la conversación) o hablar');
    if (hay('esc') && !str(s.escucha)) bad(where, 'un rato tiene escucha nativa: falta escucha (qué escuchar esta semana)');
    if (!Array.isArray(s.controles) || !s.controles.length || s.controles.some(t => !str(t))) bad(where, 'controles debe ser una lista de frases');
    if (co.id === 'pl') checkPareja(where, s.n, s.pareja);
    if (!Array.isArray(s.lecciones) || !s.lecciones.length) { bad(where, 'sin lecciones'); return; }
    for (const l of s.lecciones) {
      nl++;
      const at = `${f} ${l.id}`;
      if (ids.has(l.id)) bad('id repetido', l.id); ids.add(l.id);
      if (l.id !== `${co.id}x-${l.dia}`) bad(at, `el id de una lección del plan es ${co.id}x-<día> (y dia: ${l.dia})`);
      if (!(l.dia >= s.dias[0] && l.dia <= s.dias[1])) bad(at, 'el día', l.dia, 'no cae en su semana', JSON.stringify(s.dias));
      if (dias.has(l.dia)) bad(at, 'dos lecciones el día', l.dia); dias.add(l.dia);
      nv += checkLesson(co, l, at, vseen, true);
      ne += (l.ejercicios || []).length;
    }
    // sus lecturas: ids <curso>x-r<n>, cada una con el día de la lección desde la que sale
    for (const r of s.lecturas || []) {
      nr++;
      const at = `${f} ${r.id}`;
      if (ids.has(r.id)) bad('id repetido', r.id); ids.add(r.id);
      if (!new RegExp(`^${co.id}x-r\\d+$`).test(r.id)) bad(at, `el id de una lectura del plan es ${co.id}x-r<número>`);
      if (!(r.dia >= s.dias[0] && r.dia <= s.dias[1])) bad(at, 'el día', r.dia, 'no cae en su semana', JSON.stringify(s.dias));
      checkLectura(at, r);
    }
  });
  for (let d = 1; d <= x.dias; d++) if (!dias.has(d)) bad(f, 'falta la lección del día', d);
  if (prev !== x.dias) bad(f, `las semanas acaban el día ${prev} y el plan tiene ${x.dias}`);
  console.log(`${co.id} · plan express ${x.id} · ${x.dias} días · ${(x.bloques || []).map(b => b.id + ' ' + b.min).join(' + ')} = ${x.minutos} min · lecciones ${nl} · frases ${nv} · ejercicios ${ne} · lecturas ${nr}`);
}
// Palabra a palabra (courses/<curso>-palabras.js → CONTENT.<curso>.palabras): index.html lo carga después del curso; cada
// clave, una palabra o varias en minúsculas; cada valor, lo que significa (en las de varias, uno por palabra o uno para
// todas). Toda frase del plan en el idioma (de dos palabras o más) sale entera palabra a palabra: tarjetas, ejemplos, lo
// que suena en las tablas, ejercicios, las opciones de un «mc» si la respuesta está en el idioma, y la sesión con ella.
for (const co of ACTIVE) {
  const f = `courses/${co.id}-palabras.js`;
  if (!fs.existsSync(path.join(ROOT, f)) || !window.CONTENT[co.id]) continue;
  try { load(f); } catch (e) { bad(f, 'no se puede cargar:', e.message); continue; }
  const d = window.CONTENT[co.id].palabras;
  if (!d || typeof d !== 'object') { bad(f, `no define CONTENT.${co.id}.palabras`); continue; }
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), iCurso = html.indexOf(`src="courses/${co.id}.js"`), iPal = html.indexOf(`src="${f}"`);
  if (iPal < 0 || iPal < iCurso) bad(f, `index.html tiene que cargarlo (<script src="${f}">) después de courses/${co.id}.js`);
  for (const k of Object.keys(d)) {
    const v = d[k], n = k.split(' ').length;
    if (k !== k.toLowerCase() || !/^[\p{L}\p{M}'’-]+( [\p{L}\p{M}'’-]+)*$/u.test(k)) bad(f, 'clave rara (en minúsculas, palabras separadas por un espacio, sin puntos ni comas):', JSON.stringify(k));
    if (Array.isArray(v) ? (n < 2 || v.length !== n || v.some(x => !str(x))) : !str(v)) bad(f, `«${k}»: lo que significa (${n > 1 ? 'una frase, o una lista con una por palabra' : 'una frase'})`, JSON.stringify(v));
  }
  const x = window.CONTENT[co.id].express, todas = window.CONTENT[co.id].semanas || [], rev = window.CONTENT[co.id].palabrasSemanas;
  // las semanas del curso que también salen palabra a palabra (revisadas frase a frase)
  if (rev != null && (!Array.isArray(rev) || rev.some(n => !todas.some(s => s.n === n)))) bad(f, 'palabrasSemanas: los números de semanas del curso que están', JSON.stringify(rev));
  const revisadas = Array.isArray(rev) ? todas.filter(s => rev.includes(s.n)) : [];
  if (!x && !revisadas.length) continue;
  const formas = new Set(), deben = [];
  for (const s of todas.concat((x && x.semanas) || [])) for (const l of s.lecciones || []) {
    (l.vocab || []).forEach(v => formas.add(C.normSentence(v[0])));
    (l.bloques || []).forEach(b => { if (b.t === 'ej') b.items.forEach(it => formas.add(C.normSentence(it[0]))); if (b.t === 'tabla') b.filas.forEach(fl => (b.audio || []).forEach(j => formas.add(C.normSentence(fl[j] || '')))); });
  }
  for (const s of ((x && x.semanas) || []).concat(revisadas)) {
    const pj = s.pareja, sem = `semana ${s.n}${revisadas.includes(s) ? ' del curso' : ''}`;
    if (pj) { (pj.preguntas || []).forEach(q => deben.push([q[0], `${sem} (sesión con ella)`])); (pj.frases || []).forEach(t => deben.push([t, `${sem} (sesión con ella)`])); if (pj.reto) deben.push([pj.reto[0], `${sem} (reto)`]); }
    for (const l of s.lecciones || []) {
      (l.vocab || []).forEach(v => deben.push([v[0], l.id]));
      (l.bloques || []).forEach(b => { if (b.t === 'ej') b.items.forEach(it => deben.push([it[0], l.id])); if (b.t === 'tabla') b.filas.forEach(fl => (b.audio || []).forEach(j => deben.push([fl[j], l.id]))); });
      for (const e of l.ejercicios || []) {
        if (e.x) deben.push([e.x, l.id]);
        if (e.t === 'oir' || (e.t === 'mc' && e.ops && formas.has(C.normSentence(e.ops[e.ok])))) (e.ops || []).forEach(o => deben.push([o, l.id + ' (opción)']));
      }
    }
  }
  // Responder a la familia: lo que te dicen y las respuestas
  for (const p of (x && x.responder && x.responder.preguntas) || []) { deben.push([p.q[0], 'responder']); (p.r || []).forEach(r => deben.push([r[0], 'responder (respuesta)'])); }
  // El ensayo de la noche
  for (const m of (x && x.ensayo && x.ensayo.momentos) || []) (m.frases || []).forEach(fr => deben.push([fr[0], 'ensayo']));
  let nf = 0;
  const faltan = new Map();
  for (const [t, at] of deben) {
    // dos palabras o más, y enteras («Gdzie… miesz… kasz?», con la palabra cortada, no)
    if (!str(t) || C.words(String(t).replace(/\s*\([^)]*\)/g, '')).length < 2 || /\p{L}…\s*\p{Ll}/u.test(t)) continue;
    nf++;
    if (!C.glosas(d, t)) faltan.set(t, at);
  }
  for (const [t, at] of faltan) bad(f, `${at}: «${t}» no sale palabra a palabra; faltan:`, C.words(String(t).replace(/\s*\([^)]*\)/g, '')).filter(w => !Object.prototype.hasOwnProperty.call(d, w.toLowerCase())).join(', ') || '(lo que significa cada una ahí, en las juntas)');
  console.log(`${co.id} · palabra a palabra · ${Object.keys(d).length} entradas · ${nf} frases (${x ? 'del plan' : ''}${x && revisadas.length ? ' y ' : ''}${revisadas.length ? 'de las semanas ' + rev.join(', ') + ' del curso' : ''}), ${nf - faltan.size} enteras`);
}
// Piezas (courses/<curso>-piezas.js → CONTENT.<curso>.piezas): cómo se forma cada palabra y sus fichas con preguntas
// (Practicar › Piezas). Las piezas de una palabra, sin los guiones, juntas, son la palabra.
const TIPOS_PZ = ['preposición', 'conjunción', 'pronombre', 'partícula', 'adverbio'];
const asteriscos = t => ((String(t).match(/\*/g) || []).length % 2 === 0);
for (const co of ACTIVE) {
  const f = `courses/${co.id}-piezas.js`;
  if (!fs.existsSync(path.join(ROOT, f)) || !window.CONTENT[co.id]) continue;
  try { load(f); } catch (e) { bad(f, 'no se puede cargar:', e.message); continue; }
  const pz = window.CONTENT[co.id].piezas;
  if (!pz || typeof pz !== 'object' || !pz.palabras || !Array.isArray(pz.fichas)) { bad(f, `no define CONTENT.${co.id}.piezas con palabras y fichas`); continue; }
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  if (html.indexOf(`src="${f}"`) < 0 || html.indexOf(`src="${f}"`) < html.indexOf(`src="courses/${co.id}.js"`)) bad(f, `index.html tiene que cargarlo (<script src="${f}">) después de courses/${co.id}.js`);
  if (pz.intro != null && (!str(pz.intro) || !asteriscos(pz.intro))) bad(f, 'intro: un texto, con los asteriscos por pares');
  for (const k of Object.keys(pz.palabras)) {
    const v = pz.palabras[k];
    if (k !== k.toLowerCase() || !/^[\p{L}\p{M}]+$/u.test(k)) bad(f, 'clave rara (una palabra, en minúsculas):', JSON.stringify(k));
    if (!v || typeof v !== 'object' || (!v.p && !v.t && !v.n)) { bad(f, `«${k}»: necesita sus piezas (p), su tipo (t) o una nota (n)`); continue; }
    if (v.t != null && !TIPOS_PZ.includes(v.t)) bad(f, `«${k}»: tipo ${JSON.stringify(v.t)}; vale ${TIPOS_PZ.join(', ')}`);
    if (v.n != null && (!str(v.n) || !asteriscos(v.n))) bad(f, `«${k}»: la nota, un texto con los asteriscos por pares`);
    if (v.p != null) {
      if (!Array.isArray(v.p) || v.p.length < 2 || v.p.some(x => !Array.isArray(x) || x.length !== 2 || !str(x[0]) || typeof x[1] !== 'string' || !/^-?[\p{L}\p{M}]+-?$/u.test(x[0]))) { bad(f, `«${k}»: piezas [[pieza, qué es], …], dos o más, con guiones solo en los bordes`, JSON.stringify(v.p)); continue; }
      const junta = v.p.map(x => x[0].replace(/-/g, '')).join('');
      if (junta !== k) bad(f, `«${k}»: sus piezas juntas dicen «${junta}»`);
    }
  }
  const ids = new Set(), dias = (window.CONTENT[co.id].express || {}).dias || 99;
  let nq = 0;
  for (const x of pz.fichas) {
    const at = `ficha ${x && x.id}`;
    if (!x || !/^[a-z0-9-]+$/.test(x.id || '') || ids.has(x.id)) { bad(f, 'ficha sin id, o repetido:', JSON.stringify(x && x.id)); continue; }
    ids.add(x.id);
    if (!Number.isInteger(x.dia) || x.dia < 1 || x.dia > dias) bad(f, `${at}: dia, del 1 al ${dias}`, JSON.stringify(x.dia));
    if (!str(x.titulo) || !str(x.idea) || !asteriscos(x.idea)) bad(f, `${at}: titulo e idea (con los asteriscos por pares)`);
    if (!Array.isArray(x.filas) || !x.filas.length || x.filas.some(r => !Array.isArray(r) || r.length !== 2 || !str(r[0]) || !str(r[1]))) bad(f, `${at}: filas [[polaco, español], …]`);
    if (!Array.isArray(x.ej) || !x.ej.length) { bad(f, `${at}: sin preguntas (ej)`); continue; }
    x.ej.forEach((e, i) => {
      nq++;
      const ok = e.ok == null ? 0 : e.ok;
      if (!str(e.q) || !asteriscos(e.q)) bad(f, `${at} #${i}: q, con los asteriscos por pares`);
      if (!Array.isArray(e.ops) || e.ops.length < 2 || e.ops.some(o => !str(o)) || new Set(e.ops).size !== e.ops.length) bad(f, `${at} #${i}: dos opciones o más, distintas`, JSON.stringify(e.ops));
      else if (!Number.isInteger(ok) || ok < 0 || ok >= e.ops.length) bad(f, `${at} #${i}: ok fuera de las opciones`);
      if (e.show != null && !str(e.show)) bad(f, `${at} #${i}: show, la frase en ${co.id}`);
      if (e.nota != null && (!str(e.nota) || !asteriscos(e.nota))) bad(f, `${at} #${i}: la nota, con los asteriscos por pares`);
      if (e.pl != null && typeof e.pl !== 'boolean') bad(f, `${at} #${i}: pl es true o false`);
    });
  }
  console.log(`${co.id} · piezas · ${Object.keys(pz.palabras).length} palabras · ${pz.fichas.length} fichas · ${nq} preguntas`);
}
console.log(problems ? problems + ' PROBLEMAS' : 'contenido: todo bien');
process.exit(problems ? 1 : 0);
