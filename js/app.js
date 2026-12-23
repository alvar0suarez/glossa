// Glossa · interfaz: rutas, vistas y eventos.
// render() compone el HTML de la vista y lo aplica sobre el DOM que ya hay, nodo a nodo (sin reconstruirlo):
// así un toque nunca mueve la página ni pierde el foco. Solo un cambio de ruta vuelve arriba.
(function () {
  'use strict';
  const K = window.Core, ST = window.Store, VO = window.Voice, AI = window.AI;
  const COURSES = window.COURSES, CONTENT = window.CONTENT;
  const ACTIVE = COURSES.filter(c => c.estado === 'activo' && CONTENT[c.id]);
  const courseOf = id => COURSES.find(c => c.id === id) || ACTIVE[0];
  const VERSION = window.GLOSSA_VERSION || 'dev';
  const START = '2026-11-02';
  // Disposición según el ancho real. Si el navegador simula una pantalla de escritorio en un móvil
  // (Chrome «Sitio de escritorio», p. ej. en la pantalla exterior del Fold), se amplía la página
  // para que se vea como en un móvil. Pone las clases .wide y .mid en <html>.
  const WIDE_Q = (() => {
    const fns = [], de = document.documentElement;
    const o = { matches: false, mid: false, zoom: 1, addEventListener(type, fn) { fns.push(fn); } };
    const touch = (navigator.maxTouchPoints || 0) > 0 || 'ontouchstart' in window;
    function measure() {
      const iw = window.innerWidth || de.clientWidth || 400, ih = window.innerHeight || de.clientHeight || 800;
      const s1 = (window.screen && screen.width) || iw, s2 = (window.screen && screen.height) || ih;
      const sw = iw > ih ? Math.max(s1, s2) : Math.min(s1, s2);
      let z = 1;
      if (touch && sw > 0 && iw > sw * 1.25) z = iw / sw;
      // Respaldo: la página se ha cargado «alejada», como una web de escritorio en un móvil.
      const vv = window.visualViewport;
      if (vv && vv.scale > 0.2 && vv.scale < 0.85 && iw >= 600) z = Math.max(z, 1 / vv.scale);
      z = Math.min(4, Math.round(z * 100) / 100);
      const ew = iw / z, wide = ew >= 680, mid = wide && ew <= 900;
      const changed = wide !== o.matches || mid !== o.mid || z !== o.zoom;
      o.matches = wide; o.mid = mid; o.zoom = z;
      de.classList.toggle('wide', wide); de.classList.toggle('mid', mid); de.classList.toggle('zoomed', z > 1);
      de.style.zoom = z === 1 ? '' : String(z);
      de.style.setProperty('--z', String(z));
      return changed;
    }
    measure();
    let t = 0;
    window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { if (measure()) fns.forEach(f => f()); }, 120); });
    return o;
  })();

  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const fmt = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em class="t">$1</em>');
  const todayStr = () => K.localDateStr();
  const today = () => K.todayNum();
  const isStandalone = () => (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent || '');
  const lower = c => courseOf(c).nombre.toLowerCase();
  const corto = c => courseOf(c).nombre.split(' ')[0];
  const pct = (a, b) => (b > 0 ? Math.round(a / b * 100) : 0);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const clip = (s, n) => { s = String(s == null ? '' : s).trim(); return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s; };
  const str = v => typeof v === 'string' && v.trim().length > 0;
  const cleanT = s => String(s || '').replace(/…/g, ' ').replace(/\s+/g, ' ').trim();
  const WORD_RE = /[\p{L}\p{M}'’-]+/u;
  function rng(seed) {
    let a = (seed >>> 0) || 1;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function shuf(arr, R) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); const x = a[i]; a[i] = a[j]; a[j] = x; } return a; }

  const I = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    cards: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="13" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 4h11a2 2 0 0 1 2 2v11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    talk: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    chart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20V11M12 20V5M19 20v-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M5.5 18.5l2.1-2.1M16.4 7.6l2.1-2.1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    cross: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    camera: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-2.5h6L17 8h3v11H4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    rec: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6" fill="currentColor"/></svg>',
    stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    undo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    spark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" fill="currentColor"/></svg>'
  };

  // ---------------- Datos ----------------
  // Documentos: perfil · <c> · <c>-tarjetas · <c>-propias · <c>-generadas · <c>-niveles (unidades de los niveles 2 y 3).
  // Campos nuevos en <c>: prog (por dónde vas en cada lección), ejs (ejercicios por día: {n, ok, t: {tipo: [n, ok]}}),
  // fallos (ejercicios fallados, con lo que contestaste en x), hist (los últimos 400 intentos, para Claude).
  // En <c>-tarjetas, rev: cómo puntúas las tarjetas cada día ([n, otra vez, difícil, bien, fácil]).
  function defaultFor(k) {
    if (k === 'perfil') return {
      cursoActivo: 'pl', nombre: '', pareja: { nombre: '', familia: '' }, cursos: {},
      ajustes: {
        nuevas: { pl: 30, la: 20 }, rate: 0.9, pausa: 4, voces: { pl: '', es: '' }, autoAudio: true, escucharme: true, escribir: false, silencio: false,
        drill: { pl: 'producir', la: 'entender' }, ia: { key: '', modelo: 'claude-sonnet-5-5', rapido: 'claude-haiku-5-5' },
        minutos: {}, vozpro: {}, compartir: true, pron: true, palabras: true
      },
      ui: { ocultarInstalar: false, ultimaCopia: '' }
    };
    if (/-tarjetas$/.test(k)) return { c: {}, nh: { d: 0, n: 0 } };
    if (/-propias$/.test(k)) return { c: {} };
    if (/-generadas$/.test(k)) return { l: [] };
    if (/-niveles$/.test(k)) return { u: {} };
    // Los ratos de estudio con su hora, de todos los idiomas, para Kairós (Core.addTramo).
    if (k === 'ratos') return { t: [] };
    return { lec: {}, lee: {}, min: {}, ctrl: {}, err: [], par: { ultima: '', n: 0 }, prog: {}, ejs: {}, fallos: {}, hist: [], pron: {}, buscadas: {} };
  }
  const P = () => ST.doc('perfil');
  const L = c => ST.doc(c);
  const T = c => ST.doc(c + '-tarjetas');
  const PR = c => ST.doc(c + '-propias');
  const G = c => ST.doc(c + '-generadas');
  const NV = c => ST.doc(c + '-niveles');
  const inicio = c => (P().cursos[c] && P().cursos[c].inicio) || START;
  const curWeek = c => K.weekOf(inicio(c), todayStr());
  const nuevasDia = c => (P().ajustes.nuevas[c] != null ? P().ajustes.nuevas[c] : 20);
  const ella = () => (P().pareja.nombre || '').trim() || 'tu chica';
  const aiReady = () => !!(P().ajustes.ia.key || '').trim();

  // Cursos en curso o en pausa (perfil.cursos[c].estado). Polaco y latín empiezan en curso, y un idioma que aún no has
  // empezado, también mientras va su plan exprés (planVa): el plan es empezarlo. Lo que pausas tú sigue en pausa.
  const EN_CURSO = { pl: 1, la: 1 };
  const estadoDe = c => { const x = P().cursos[c]; return (x && x.estado) || (EN_CURSO[c] || planVa(c) ? 'curso' : 'pausa'); };
  const enCurso = c => estadoDe(c) === 'curso';
  const running = () => ACTIVE.filter(co => enCurso(co.id));
  function setEstado(c, estado, desdeHoy) {
    const x = Object.assign({}, P().cursos[c], { estado });
    if (desdeHoy) x.inicio = todayStr();
    P().cursos[c] = x; ST.mark('perfil');
  }
  function startBtn(c, cls) {
    const again = !!(P().cursos[c] && P().cursos[c].estado);
    return `<button class="btn ${cls || 'small primary'}" data-act="${again ? 'course-resume' : 'course-start'}" data-c="${c}">${again ? 'Reanudar' : 'Empezar'}</button>`;
  }

  // ---------------- Contenido ----------------
  const C = c => CONTENT[c];
  for (const k in CONTENT) if (Array.isArray(CONTENT[k].semanas)) CONTENT[k].semanas.sort((a, b) => a.n - b.n);
  const weekData = (c, n) => (C(c).semanas || []).find(s => s.n === n) || null;
  const semTitulo = (c, w) => (C(c).semanasTitulos || [])[w - 1] || 'Semana ' + w;
  function niveles(c) {
    const n = C(c).niveles;
    const base = Array.isArray(n) && n.length ? n : [{ n: 1, nombre: 'Nivel 1', lema: courseOf(c).meta, semanas: [1, 2, 3, 4, 5, 6, 7, 8] }];
    // El plan express va delante, como «nivel 0», mientras dura o si ya hiciste alguna de sus lecciones.
    const x = XP(c);
    if (x && (planOn(c) || x.semanas.some(s => s.lecciones.some(l => L(c).lec[l.id])))) return [{ n: 0, nombre: x.titulo, lema: x.lema, express: true }].concat(base);
    return base;
  }

  // ---------------- Plan express (el de cualquier idioma) ----------------
  // CONTENT.<curso>.express (courses/<curso>-express.js; el primero, el del polaco hasta Nochebuena): una lección
  // corta por día, de `desde` a `hasta`, en los ratos de `bloques`. Va encendido entre esas fechas (y la semana
  // siguiente) salvo que lo apagues en Ajustes, y va UNO a la vez: si se pisan dos, el que empezó más tarde
  // (planCurso). Mientras va, Hoy enseña solo ese idioma con el plan del día y Aprender empieza por él. Sus tarjetas
  // son las del curso cuando la frase ya está en él (cardId): lo aprendido aquí sigue valiendo después. Lo que es
  // solo de un plan (la fecha que se celebra, lo que pasa el último día, lo que se le dice a Claude) va en su
  // contenido (`textos`, `ultimo`, `nivelIA`); sin ello, Glossa dice lo general (planTexto).
  const XP = c => (CONTENT[c] && CONTENT[c].express) || null;
  // perfil.plan: lo que eliges de cada plan, por su id: {<id>: {off, visto}}. Lo de antes de que hubiera más de un
  // plan ({off, visto} sin id) es del de Nochebuena.
  const PLAN_VIEJO = 'pl-nochebuena';
  function planPrefs(x) {
    const p = P().plan || {}, k = p[x.id];
    if (k && typeof k === 'object') return { off: !!k.off, visto: k.visto || '' };
    return x.id === PLAN_VIEJO ? { off: !!p.off, visto: p.visto || '' } : { off: false, visto: '' };
  }
  function setPlanPrefs(x, cambios) {
    const p = Object.assign({}, P().plan);
    p[x.id] = Object.assign(planPrefs(x), cambios);
    if (x.id === PLAN_VIEJO) { delete p.off; delete p.visto; }
    P().plan = p;
  }
  // Va si estamos entre sus fechas (o en la semana siguiente) y no lo has apagado.
  function planVa(c) {
    const x = XP(c);
    if (!x || planPrefs(x).off) return false;
    const d = todayStr();
    return d >= x.desde && d <= K.dayStr(K.dayNum(x.hasta) + 7);
  }
  // El idioma del plan que va (uno a la vez: si se pisan, el que empezó más tarde), o null.
  const planCurso = () => ACTIVE.map(co => co.id).filter(planVa).sort((a, b) => (XP(a).desde < XP(b).desde ? 1 : XP(a).desde > XP(b).desde ? -1 : 0))[0] || null;
  const planOn = c => !!c && planCurso() === c;
  // El plan del que hablan Ajustes, el informe y lo que se sube para Claude: el que va; si no va ninguno, el último
  // que empezó, y si aún no ha empezado ninguno, el primero que viene.
  function planUltimo() {
    const va = planCurso();
    if (va) return va;
    const hoy = todayStr(), xs = ACTIVE.map(co => co.id).filter(XP);
    const antes = xs.filter(c => XP(c).desde <= hoy).sort((a, b) => (XP(a).desde < XP(b).desde ? 1 : -1));
    const luego = xs.filter(c => XP(c).desde > hoy).sort((a, b) => (XP(a).desde < XP(b).desde ? -1 : 1));
    return antes[0] || luego[0] || null;
  }
  // «a, b y c» (o «e» delante de i-, hi-: «latín, griego e italiano»).
  const yJunta = xs => (xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + (/^h?i(?![aeiouáéíóú])/i.test(xs[xs.length - 1]) ? ' e ' : ' y ') + xs[xs.length - 1]);
  // Lo que un plan dice con sus palabras (x.textos) o, si no las trae, lo general. {ella}: el nombre de tu chica.
  function planTexto(c, k) {
    const x = XP(c), t = (x.textos || {})[k], idioma = courseOf(c).nombre.toLowerCase();
    if (t != null) return Array.isArray(t) ? t.map(v => String(v).replace(/\{ella\}/g, ella())) : String(t).replace(/\{ella\}/g, ella());
    const otros = ACTIVE.filter(co => co.id !== c).map(co => co.nombre.toLowerCase());
    const ratos = (x.bloques || []).map(b => `${b.titulo.toLowerCase()}, ${b.que.toLowerCase()} (${b.min} min)`).join('; ');
    switch (k) {
      case 'faltan': return 'para acabar el plan';
      case 'hoy': return ['Hoy es el último día del plan.', 'Repasa lo que más te cueste y usa lo que has aprendido.'];
      case 'despues': return 'El plan ha terminado: repasa lo que usaste y, cuando quieras, vuelve al curso.';
      case 'intro': return [`Tu plan de ${idioma}.`, `${x.dias} días, ${x.minutos} minutos al día${(x.bloques || []).length > 1 ? ` en ${x.bloques.length} ratos: ${ratos}` : ''}. Cada día, una lección corta con frases que vas a decir u oír de verdad, y sus tarjetas.`,
        `Mientras dure, Hoy solo te pone ${idioma}${otros.length ? `; ${yJunta(otros)} siguen donde los dejaste` : ''}. Se apaga en Ajustes.`];
      case 'terminado': return '¡Plan terminado! Sigue con las tarjetas y el audio para que no se te olvide.';
      case 'atraso': return 'Haz dos al día hasta ponerte al día.';
      case 'lecFin': return 'Plan terminado: repasa las lecciones que más te cuesten';
      case 'solo': return `Mientras dure el plan, solo ${idioma}`;
      case 'ajustes': return `${x.minutos} minutos al día${(x.bloques || []).length > 1 ? ` en ${x.bloques.length} ratos: ${ratos}` : ''}. Solo ${idioma}.`;
      case 'interruptor': return `Plan express encendido: Hoy solo enseña ${idioma}, con la lección del día (se apaga solo una semana después de acabar)`;
      default: return '';
    }
  }
  // Lo que se le dice a Claude del nivel mientras va el plan: el `nivelIA` del plan ({dia}: el día por el que vas) o
  // lo general.
  function planNivelIA(c) {
    const x = XP(c), d = planDia(c);
    return x.nivelIA ? x.nivelIA.replace(/\{dia\}/g, d) : `Está en el día ${d} de ${x.dias} de un plan exprés (${x.titulo}): aprende frases hechas para usarlas ya, casi sin gramática; es principiante. Usa las frases del plan tal cual y no le pidas formas que no conoce.`;
  }
  const planDia = c => { const x = XP(c); return clamp(today() - K.dayNum(x.desde) + 1, 1, x.dias); };
  const planFecha = (c, dia) => K.dayNum(XP(c).desde) + dia - 1;
  const xWeekOf = (c, dia) => { const ss = XP(c).semanas; return ss.find(s => dia >= s.dias[0] && dia <= s.dias[1]) || ss[ss.length - 1]; };
  // Por dónde vas frente al calendario: hechas, la siguiente y cuántas llevas de retraso o de adelanto.
  function planEstado(c) {
    const ls = allLessons(c).filter(l => l.nv === 0), lec = L(c).lec, dia = planDia(c);
    const done = ls.filter(l => lec[l.id]).length, hoyHechas = ls.filter(l => lec[l.id] === todayStr()).length;
    const sig = ls.find(l => !lec[l.id]) || null;
    return { total: ls.length, done, dia, sig, hoyHechas, atraso: Math.max(0, dia - done - (hoyHechas ? 0 : 1)), adelanto: Math.max(0, done - dia) };
  }
  function planInfo() {
    const c = planUltimo();
    if (!c) return null;
    const x = XP(c), pe = planEstado(c);
    return { id: x.id, idioma: c, nombre: courseOf(c).nombre, titulo: x.titulo, activo: planOn(c), apagado: planPrefs(x).off, desde: x.desde, hasta: x.hasta, dia: pe.dia, de: x.dias, minutos: x.minutos, hechas: pe.done, total: pe.total, atraso: pe.atraso, adelanto: pe.adelanto, siguiente: pe.sig ? { id: pe.sig.id, dia: pe.sig.dia, titulo: pe.sig.titulo } : null,
      bloques: (x.bloques || []).map(b => ({ id: b.id, titulo: b.titulo, que: b.que, min: b.min, listo: b.listo, act: (b.act || []).slice(), hoy: minutes(c, b.act) })) };
  }
  // Una frase del plan que ya está en el curso es la MISMA tarjeta (mismo id): no se repasa dos veces.
  const CANON = {};
  function cardId(c, l, i) {
    if (l.nv !== 0) return l.id + ':' + i;
    let m = CANON[c];
    if (!m) { m = CANON[c] = new Map(); for (const s of C(c).semanas || []) for (const x of s.lecciones || []) (x.vocab || []).forEach((v, j) => { const k = K.normSentence(v[0]); if (k && !m.has(k)) m.set(k, x.id + ':' + j); }); }
    return m.get(K.normSentence(l.vocab[i][0])) || l.id + ':' + i;
  }
  // Ids de los niveles generados: <c>-n2u1-1 (lección), <c>-n2u1-r1 (lectura)
  const GEN_RE = /^([a-z]+)-n(\d+)u(\d+)-(r?)(\d+)$/;
  const ukey = (n, u) => 'n' + n + 'u' + u;
  const genId = (c, k, j, r) => c + '-' + k + '-' + (r ? 'r' : '') + (j + 1);
  function allLessons(c) {
    const out = [];
    for (const s of C(c).semanas || []) (s.lecciones || []).forEach((l, i) => out.push(Object.assign({ semana: s.n, num: i + 1, nv: 1, un: s.n, uk: ukey(1, s.n) }, l)));
    for (const lv of niveles(c)) {
      if (!Array.isArray(lv.temario)) continue;
      lv.temario.forEach((_, i) => {
        const k = ukey(lv.n, i + 1), g = NV(c).u[k];
        if (g && Array.isArray(g.lecciones)) g.lecciones.forEach((l, j) => { if (l && l.id) out.push(Object.assign({ num: j + 1, nv: lv.n, un: i + 1, uk: k }, l)); });
      });
    }
    const x = XP(c);
    if (x) for (const s of x.semanas) (s.lecciones || []).forEach((l, i) => out.push(Object.assign({ semana: s.n, num: i + 1, nv: 0, un: s.n, uk: ukey(0, s.n), express: true }, l)));
    return out;
  }
  function allReadings(c) {
    const out = [], x = XP(c);
    // las del plan express, con su semana y el día de la lección desde la que salen
    if (x) for (const s of x.semanas) (s.lecturas || []).forEach(r => out.push(Object.assign({ semana: s.n, nv: 0, un: s.n, uk: ukey(0, s.n), express: true }, r)));
    for (const s of C(c).semanas || []) (s.lecturas || []).forEach(r => out.push(Object.assign({ semana: s.n, nv: 1, un: s.n, uk: ukey(1, s.n) }, r)));
    for (const lv of niveles(c)) {
      if (!Array.isArray(lv.temario)) continue;
      lv.temario.forEach((_, i) => {
        const k = ukey(lv.n, i + 1), g = NV(c).u[k];
        if (g && Array.isArray(g.lecturas)) g.lecturas.forEach(r => { if (r && r.id) out.push(Object.assign({ nv: lv.n, un: i + 1, uk: k }, r)); });
      });
    }
    for (const g of G(c).l) out.push(Object.assign({ gen: true }, g));
    return out;
  }
  const lessonById = (c, id) => allLessons(c).find(l => l.id === id) || null;
  const readingById = (c, id) => allReadings(c).find(r => r.id === id) || null;
  // Con el plan express en marcha, primero sus lecciones; sin él, sus lecciones no se proponen.
  function nextLesson(c) {
    const ls = allLessons(c), lec = L(c).lec;
    if (planOn(c)) { const x = ls.find(l => l.nv === 0 && !lec[l.id]); if (x) return x; }
    return ls.find(l => l.nv !== 0 && !lec[l.id]) || null;
  }
  // Hasta qué día del plan llevas lecciones hechas: lo de «Responder a la familia» y las lecturas del plan salen hasta ahí.
  function planHasta(c) {
    const dias = allLessons(c).filter(l => l.nv === 0 && L(c).lec[l.id]).map(l => l.dia || 0);
    return dias.length ? Math.max.apply(null, dias) : 0;
  }
  // La lectura que toca: con el plan en marcha, la primera del plan sin leer de lo que ya has visto; si no, la siguiente
  // del curso (las del plan, solo mientras va).
  function nextReading(c) {
    const lee = L(c).lee, rs = allReadings(c);
    if (planOn(c)) { const hasta = planHasta(c), x = rs.find(r => r.express && !lee[r.id] && (r.dia || 0) <= hasta); if (x) return x; }
    const resto = rs.filter(r => !r.express);
    return resto.find(r => !lee[r.id] && !r.antiguo) || resto.find(r => !lee[r.id]) || null;
  }
  function courseOfItem(id) {
    const m = GEN_RE.exec(id || '');
    if (m && CONTENT[m[1]]) return m[1];
    for (const co of ACTIVE) if (lessonById(co.id, id) || readingById(co.id, id)) return co.id;
    return null;
  }
  function cardDefs(c) {
    const defs = new Map(), xs = [];
    for (const l of allLessons(c)) {
      if (!L(c).lec[l.id]) continue;
      if (l.nv === 0) { xs.push(l); continue; }
      l.vocab.forEach((v, i) => defs.set(l.id + ':' + i, { id: l.id + ':' + i, t: v[0], es: v[1], src: l.titulo }));
    }
    // Las del plan express: con el id de la misma frase en el curso si la tiene; «entender» = solo reconocerla.
    for (const l of xs) l.vocab.forEach((v, i) => { const id = cardId(c, l, i); if (!defs.has(id)) defs.set(id, { id, t: v[0], es: v[1], src: 'Plan Nochebuena · día ' + l.dia, rec: v[2] === 'entender' }); });
    for (const id of Object.keys(PR(c).c)) { const x = PR(c).c[id]; defs.set(id, { id, t: x.t, es: x.es, src: x.src || 'Añadida por ti' }); }
    return defs;
  }
  function newToday(c) { const nh = T(c).nh; return nh && nh.d === today() ? nh.n : 0; }
  function cardCounts(c) {
    const defs = cardDefs(c), st = T(c).c, td = today();
    let due = 0, fresh = 0, learned = 0, cons = 0, seen = 0;
    for (const id of defs.keys()) {
      const s = st[id];
      if (s) { seen++; if (s[3] > 0 || s[4] > 0) learned++; if (s[1] >= 21) cons++; if (s[0] <= td) due++; } else fresh++;
    }
    return { due, fresh: Math.min(fresh, Math.max(0, nuevasDia(c) - newToday(c))), unseen: fresh, learned, cons, seen, total: defs.size };
  }
  function knownWords(c, max) {
    const defs = cardDefs(c), st = T(c).c, out = [];
    for (const [id, d] of defs) if (st[id]) out.push(d.t.replace(/…/g, ''));
    const nl = nextLesson(c);
    if (nl) nl.vocab.forEach(v => out.push(v[0].replace(/…/g, '')));
    return Array.from(new Set(out)).slice(0, max || 160);
  }
  function hardestCards(c, n) {
    const defs = cardDefs(c), st = T(c).c;
    return Array.from(defs.values()).filter(d => st[d.id] && (st[d.id][4] > 0 || st[d.id][2] < 230))
      .sort((a, b) => (st[b.id][4] - st[a.id][4]) || (st[a.id][2] - st[b.id][2])).slice(0, n);
  }
  function addCard(c, t, es, src) {
    t = String(t || '').trim(); es = String(es || '').trim();
    if (!t || !es) return false;
    const id = 'p:' + K.hash(K.normKey(t));
    if (PR(c).c[id]) return false;
    PR(c).c[id] = { t: t.slice(0, 160), es: es.slice(0, 240), src: src || 'Añadida por ti', d: todayStr() };
    ST.mark(c + '-propias');
    return true;
  }

  // ---------------- Niveles, unidades y ruta ----------------
  // Nivel 1 = las 8 semanas del curso (unidad = semana). Niveles 2 y 3: un temario de 8 unidades que Claude prepara.
  function unitsOf(c, n) {
    const lv = niveles(c).find(x => x.n === n);
    if (!lv) return [];
    if (lv.express) return XP(c).semanas.map(s => {
      const k = ukey(0, s.n);
      return { key: k, nv: 0, un: s.n, express: true, dias: s.dias, titulo: s.titulo, resumen: s.meta || '', ready: true, gen: false,
        lecciones: s.lecciones.map((l, i) => Object.assign({ semana: s.n, num: i + 1, nv: 0, un: s.n, uk: k, express: true }, l)),
        lecturas: (s.lecturas || []).map(r => Object.assign({ semana: s.n, nv: 0, un: s.n, uk: k, express: true }, r)) };
    });
    if (!Array.isArray(lv.temario)) return (lv.semanas || []).map(w => {
      const wd = weekData(c, w), k = ukey(n, w);
      return {
        key: k, nv: n, un: w, semana: w, titulo: semTitulo(c, w), resumen: (C(c).programa || [])[w - 1] || '', ready: !!wd, gen: false,
        lecciones: wd ? wd.lecciones.map((l, i) => Object.assign({ semana: w, num: i + 1, nv: n, un: w, uk: k }, l)) : [],
        lecturas: wd ? (wd.lecturas || []).map(r => Object.assign({ semana: w, nv: n, un: w, uk: k }, r)) : []
      };
    });
    return lv.temario.map((tema, i) => {
      const k = ukey(n, i + 1), g = NV(c).u[k], plan = g && g.plan;
      const ls = plan ? (plan.lecciones || []).map((p, j) => {
        const l = g.lecciones && g.lecciones[j];
        return l && l.id ? Object.assign({ num: j + 1, nv: n, un: i + 1, uk: k }, l) : { id: genId(c, k, j), titulo: p.titulo, foco: p.foco, num: j + 1, nv: n, un: i + 1, uk: k, pend: true };
      }) : [];
      const rs = plan ? (plan.lecturas || []).map((p, j) => {
        const r = g.lecturas && g.lecturas[j];
        return r && r.id ? Object.assign({ nv: n, un: i + 1, uk: k }, r) : { id: genId(c, k, j, true), titulo: p.titulo, foco: p.foco, nv: n, un: i + 1, uk: k, pend: true };
      }) : [];
      return { key: k, nv: n, un: i + 1, tema, titulo: (plan && plan.titulo) || tema, resumen: plan && Array.isArray(plan.objetivos) ? plan.objetivos.join(' · ') : '', ready: !!plan, gen: true, lecciones: ls, lecturas: rs };
    });
  }
  function unitOrder(u) {
    const ls = u.lecciones.map(x => Object.assign({ r: false }, x)), rs = u.lecturas.map(x => Object.assign({ r: true }, x));
    if (u.express) return ls.concat(rs).sort((a, b) => (a.dia || 0) - (b.dia || 0) || (a.r ? 1 : 0) - (b.r ? 1 : 0));
    if (!u.gen) return ls.concat(rs);
    const out = [];
    ls.forEach((l, i) => { out.push(l); if (i === 2 && rs.length) out.push(rs.shift()); });
    return out.concat(rs);
  }
  function unitStats(c, u) {
    const ld = u.lecciones.filter(l => !l.pend && L(c).lec[l.id]).length, rd = u.lecturas.filter(r => !r.pend && L(c).lee[r.id]).length;
    return { ld, lt: u.lecciones.length, rd, rt: u.lecturas.length, done: u.ready && u.lecciones.length > 0 && ld === u.lecciones.length && rd === u.lecturas.length };
  }
  function levelStats(c, n) {
    const lv = niveles(c).find(x => x.n === n);
    const s = { done: 0, total: 0, rdone: 0, rtotal: 0, missing: 0, p: 0 };
    if (!lv) return s;
    for (const u of unitsOf(c, n)) {
      if (!u.ready) {
        if (u.gen) { s.total += 6; s.rtotal += 2; } else s.missing++;
        continue;
      }
      const st = unitStats(c, u);
      s.done += st.ld; s.total += st.lt; s.rdone += st.rd; s.rtotal += st.rt;
    }
    s.p = s.total ? s.done / s.total : 0;
    return s;
  }
  function nivelAbierto(c, n) {
    if (n <= 1) return true;
    const x = P().cursos[c];
    if (x && x.abierto >= n) return true;
    if (!nivelAbierto(c, n - 1)) return false;
    const s = levelStats(c, n - 1);
    return !s.missing && s.total > 0 && s.p >= 0.8;
  }
  function currentUnit(c) {
    const nl = nextLesson(c);
    if (nl) return { nv: nl.nv, uk: nl.uk };
    for (const lv of niveles(c)) {
      if (!nivelAbierto(c, lv.n)) break;
      for (const u of unitsOf(c, lv.n)) if (!unitStats(c, u).done) return { nv: lv.n, uk: u.key };
    }
    return null;
  }
  const curLevelNum = c => { const u = currentUnit(c); return u ? u.nv : 1; };
  function unitTitle(c, uk) {
    const m = /^n(\d+)u(\d+)$/.exec(uk || ''); if (!m) return '';
    const u = unitsOf(c, +m[1]).find(x => x.key === uk);
    return u ? u.titulo : '';
  }

  // ---------------- Tiempo de estudio ----------------
  // `desde` y `hasta`: el primer y el último cuarto de minuto que se contaron, para saber CUÁNDO (Kairós).
  const ACT = { kind: null, c: 'pl', acc: 0, touch: Date.now(), desde: 0, hasta: 0 };
  const touch = () => { ACT.touch = Date.now(); };
  function addSeconds(c, kind, s) {
    const m = L(c).min, d = todayStr();
    m[d] = m[d] || {};
    m[d][kind] = Math.max(0, (m[d][kind] || 0) + Math.round(s));
    ST.mark(c);
  }
  function commitAct() {
    if (!ACT.kind || ACT.acc <= 0) return;
    addSeconds(ACT.c, ACT.kind, ACT.acc);
    const r = ST.doc('ratos');
    r.t = K.addTramo(r.t, { c: ACT.c, k: ACT.kind, i: ACT.desde || ACT.hasta - ACT.acc * 1000, f: ACT.hasta || Date.now(), s: ACT.acc }, Date.now(), 60);
    ST.mark('ratos');
    ACT.acc = 0;
  }
  function setAct(kind) { if (ACT.kind === kind && ACT.c === ui.course) return; commitAct(); ACT.kind = kind; ACT.c = ui.course; touch(); }
  setInterval(() => {
    if (!ACT.kind || document.visibilityState !== 'visible' || Date.now() - ACT.touch >= 120000) return;
    const t = Date.now();
    if (!ACT.acc) ACT.desde = t - 15000;
    ACT.acc += 15; ACT.hasta = t;
  }, 15000);
  setInterval(() => { if (ACT.acc >= 180) commitAct(); }, 60000);
  // kind: una clave ('lec'), varias (['aud', 'esc']) o nada (todo el día)
  function minutes(c, kind, dayS) {
    const d = L(c).min[dayS || todayStr()] || {};
    const kinds = Array.isArray(kind) ? kind : kind ? [kind] : null;
    let s = kinds ? kinds.reduce((a, k) => a + (d[k] || 0), 0) : Object.values(d).reduce((a, b) => a + b, 0);
    if ((!dayS || dayS === todayStr()) && ACT.c === c && ACT.kind && (!kinds || kinds.indexOf(ACT.kind) >= 0)) s += ACT.acc;
    return Math.round(s / 60);
  }
  function streak() {
    const tot = ds => ACTIVE.reduce((a, co) => a + minutes(co.id, null, ds), 0);
    let n = 0, d = today();
    if (tot(K.dayStr(d)) < 20) d -= 1;
    while (n < 400 && tot(K.dayStr(d)) >= 20) { n++; d--; }
    return n;
  }

  // ---------------- Para Kairós ----------------
  // Lo que se sube (Core.kairosPayload): los ratos y los segundos de cada día; el resumen que Kairós enseña como
  // «Te toca» (su formato, en docs/kairos2/formato-resumen.md del repo de Kairós) y, mientras dura, el plan exprés
  // día a día. Y su huella: si no ha cambiado nada desde la última vez, no se sube. `forzar`: «Subir ahora».
  const KA = window.Kairos;
  // «Te toca» en Kairós es lo mismo que el primer «Continuar» de Hoy: con el plan exprés, su lección (y nada si ya
  // las hiciste todas); sin él, la siguiente del idioma que tienes delante.
  function resumenKairos() {
    const xc = planCurso(), xp = !!xc;
    const c = xc || (enCurso(ui.course) ? ui.course : (ACTIVE.find(co => enCurso(co.id)) || {}).id);
    if (!c) return null;
    const lec = L(c).lec, hoyS = todayStr(), ls = allLessons(c).filter(l => (xp ? l.nv === 0 : l.nv !== 0) && !l.pend);
    const sig = xp ? ls.find(l => !lec[l.id]) || null : nextLesson(c);
    const donde = courseOf(c).nombre + (sig && sig.nv === 0 ? ' · ' + XP(c).titulo : '');
    return {
      version: 1, calculado: new Date().toISOString(), unidad: 'lecciones',
      hechas: ls.filter(l => lec[l.id]).length, total: ls.length,
      siguiente: sig ? { id: sig.id, titulo: sig.nv === 0 ? `Día ${sig.dia} · ${sig.titulo}` : sig.titulo, donde, ruta: '#leccion/' + encodeURIComponent(sig.id) } : null,
      repasos: cardCounts(c).due, hoy: ls.filter(l => lec[l.id] === hoyS).length
    };
  }
  // El plan exprés que va, con la fecha de cada día: Kairós pone en cada vez de tu rutina de ese idioma la lección de
  // ese día y, con `bloques`, cada rato (en el polaco: mañana, durante el día, noche) en la suya, con lo que toca, los
  // minutos que llevas (`hecho`, de las actividades del rato) y `listo` cuando llegas a los suyos. Cada rato lleva
  // también cómo se llama su rutina, a qué hora va y lo que se hace en él (`rutina`, `hora`, `detalle`), si el plan lo
  // dice: Kairós escribe con eso las líneas de «Tu plan de estudio». El último día, lo de `ultimo` (en el polaco, la cena en vez de la noche).
  // `que` no lleva el número del día: Kairós lo pone delante («Día 3 de 20 · …»).
  function queBloque(c, b, l, ultimo, ia) {
    const x = XP(c), u = ultimo && x.ultimo && x.ultimo.que;
    if (u && u[b.id]) return u[b.id];
    const ts = tareasDe(b, ia), wk = xWeekOf(c, l.dia), conCon = b.tareas.some(t => t[0] === 'con');
    if (ts.some(t => t[0] === 'lec')) return yJunta([`${l.titulo} (lección de ${l.min} min)`].concat(ts.filter(t => t[0] !== 'lec').map(t => t[1].toLowerCase())));
    if (conCon && !ia && !b.sinClave) return 'Repite y grábate: las frases de estos días' + (wk.pareja && wk.pareja.reto ? ' y el reto de la semana' : '');
    // la escena de la semana, solo si hay conversación con Claude
    const txt = yJunta(ts.map((t, i) => `${i ? t[1].toLowerCase() : t[1]} ${t[2]} min`)), sc = ts.some(t => t[0] === 'con') && escenaDe(c, wk.escena);
    return sc ? `${sc}: ${txt.charAt(0).toLowerCase()}${txt.slice(1)}` : txt;
  }
  function planKairos() {
    const c = planCurso();
    if (!c) return null;
    const x = XP(c), lec = L(c).lec, hoy = today(), ia = aiReady(), sin = (x.ultimo && x.ultimo.sin) || [];
    return {
      id: x.id, idioma: courseOf(c).nombre, titulo: x.titulo, desde: x.desde, hasta: x.hasta, minutos: x.minutos,
      bloques: (x.bloques || []).map(b => Object.assign({ id: b.id, titulo: b.titulo, que: b.que, min: b.min, listo: b.listo }, b.rutina ? { rutina: b.rutina } : null, b.hora ? { hora: b.hora } : null, b.detalle ? { detalle: b.detalle } : null)),
      dias: allLessons(c).filter(l => l.nv === 0).map(l => {
        const f = planFecha(c, l.dia), fecha = K.dayStr(f), ultimo = l.dia >= x.dias;
        return {
          dia: l.dia, fecha, id: l.id, titulo: l.titulo, min: l.min, hecha: lec[l.id] || null,
          bloques: (x.bloques || []).filter(b => !(ultimo && sin.indexOf(b.id) >= 0)).map(b => {
            const hecho = f <= hoy ? minutes(c, b.act, fecha) : 0;
            return { id: b.id, que: queBloque(c, b, l, ultimo, ia), min: b.min, hecho, listo: hecho >= b.listo };
          })
        };
      })
    };
  }
  function payloadKairos() {
    const porCurso = {}, nombres = {};
    for (const co of ACTIVE) { porCurso[co.id] = L(co.id).min; nombres[co.id] = co.nombre; }
    return K.kairosPayload({ tramos: ST.doc('ratos').t, porCurso, nombres, ahoraMs: Date.now(), dias: 60, version: VERSION, resumen: resumenKairos(), plan: planKairos() });
  }
  // Para Claude: cómo vas (perfil/aprendizaje.json, Core.aprendizajePayload). Solo lo que sirve para ver cómo
  // aprendes: ni claves, ni tokens, ni tu nombre o el de ella, ni las conversaciones. De la clave de Claude, solo si
  // está puesta: sin ella, la conversación de la noche del plan es lo de su `sinClave` (en el polaco, «Responder a la
  // familia»). Del micro, si puede oírte: sin él no hay notas de pronunciación.
  function payloadAprendizaje() {
    const idiomas = [];
    for (const co of ACTIVE) {
      const c = co.id, l = L(c), st = T(c).c, defs = cardDefs(c);
      if (!enCurso(c) && !Object.keys(l.lec).length && !Object.keys(st).length) continue;
      const sg = sabesGrupos(c), grupo = {};
      [['cuestan', 'cuesta'], ['casi', 'casi'], ['salen', 'sale']].forEach(([k, v]) => sg[k].forEach(x => { grupo[x.id] = v; }));
      const nl = nextLesson(c);
      idiomas.push({
        id: c, nombre: co.nombre, estado: estadoDe(c), inicio: inicio(c),
        lecciones: allLessons(c).map(x => { const pr = l.prog[x.id] || {}; return { id: x.id, titulo: x.titulo, hecha: l.lec[x.id] || '', dia: x.dia, paso: pr.p || '', res: pr.res || null, ejercicio: pr.pl && pr.pl.i != null ? pr.pl.i : undefined }; }),
        siguiente: nl ? { id: nl.id, titulo: nl.titulo } : null,
        lecturas: allReadings(c).filter(r => l.lee[r.id]).map(r => ({ id: r.id, titulo: r.origen === 'propio' ? 'Texto tuyo' : r.titulo, hecha: l.lee[r.id] })),
        tarjetas: Array.from(defs.entries()).map(([id, d]) => ({ t: d.t, es: d.es, src: d.src, rec: d.rec, st: st[id] || null, g: grupo[id], dx: sg.dx[id] })),
        nuevasHoy: newToday(c), nuevasDia: nuevasDia(c),
        ejs: l.ejs, rev: T(c).rev || {}, fallos: l.fallos, min: l.min, err: l.err, hist: l.hist || [], pron: l.pron || {}, par: c === 'pl' ? l.par : null, ctrl: l.ctrl
      });
    }
    const a = P().ajustes;
    let zona = '';
    try { zona = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* sin zona */ }
    // los nombres de su familia: lo que va antes de «:» en cada línea, o las palabras con mayúscula
    const fam = String(P().pareja.familia || '').split(/[\n;,]+/).map(x => (x.indexOf(':') >= 0 ? x.split(':')[0] : (x.match(/\p{Lu}[\p{L}-]*/gu) || []).join(' ')).trim()).filter(Boolean);
    const tachar = [[P().nombre, '[tú]'], [P().pareja.nombre, '[ella]']].concat(fam.map(n => [n, '[familia]']));
    return K.aprendizajePayload({
      idiomas, hoy: todayStr(), ahoraMs: Date.now(), version: VERSION, zona, racha: streak(), plan: planInfo(), tachar,
      ajustes: { nuevasAlDia: a.nuevas, minutosAlDia: a.minutos, velocidadVoz: a.rate, audioAutomatico: !!a.autoAudio, escribirEnVezDeHablar: !!a.escribir, silencio: !!a.silencio, pronunciacionFigurada: a.pron !== false, palabraAPalabra: a.palabras !== false, piezas: a.piezas !== false, audioParaHablar: a.drill, escucharme: !!a.escucharme, microDisponible: !!VO.STT.ok && !ui.noMic, conClaveDeClaude: aiReady() }
    });
  }
  function publicarKairos(forzar) {
    if (!KA || !KA.listo()) return Promise.resolve(false);
    const pay = payloadKairos();
    // El resumen lleva la hora a la que se calculó: esa no cuenta para saber si algo cambió.
    const huella = K.hash(JSON.stringify([pay.tramos, pay.porDia, pay.resumen ? Object.assign({}, pay.resumen, { calculado: '' }) : null, pay.plan || null]));
    const uno = KA.publicar(pay, huella, forzar);
    let dos = Promise.resolve(false);
    if (P().ajustes.compartir !== false) {
      try {
        const ap = payloadAprendizaje();
        dos = KA.publicar(ap, K.hash(JSON.stringify(Object.assign({}, ap, { exportado: '' }))), forzar, 'aprendizaje');
      } catch (e) { console.warn('aprendizaje', e); }
    }
    return Promise.all([uno, dos]).then(r => { if (ui.view === 'ajustes') render(); return r[0] || r[1]; });
  }
  setInterval(() => { if (document.visibilityState === 'visible') { commitAct(); publicarKairos(false); } }, 15 * 60 * 1000);

  // ---------------- Resultados de ejercicios ----------------
  const tipoOf = it => (it ? (it.t === 'mc' ? it.tipo || 'mc' : it.tipo === 'contesta' ? 'resp' : it.t) : '');
  function logEx(c, ok, tipo) {
    const d = todayStr(), e = L(c).ejs, x = e[d] || (e[d] = { n: 0, ok: 0 });
    x.n++; if (ok) x.ok++;
    if (tipo) { const t = (x.t || (x.t = {}))[tipo] || (x.t[tipo] = [0, 0]); t[0]++; if (ok) t[1]++; }
    ST.mark(c);
  }
  // Lo que contestaste: la opción elegida, las palabras en el orden en que las pusiste o lo que dijiste o escribiste.
  function givenOf(it, st) {
    if (!it || !st) return '';
    if (it.t === 'mc' || it.t === 'oir' || it.t === 'hueco') return st.pick != null && it.ops ? String(it.ops[st.pick] == null ? '' : it.ops[st.pick]) : '';
    if (it.t === 'orden') { const tk = String(it.x || '').split(' '); return (st.built || []).map(j => tk[j]).join(' '); }
    return String(st.heard || '');
  }
  // Los últimos intentos, para que Claude vea cómo te equivocas (perfil/aprendizaje.json).
  function logHist(c, o) {
    const l = L(c), h = Array.isArray(l.hist) ? l.hist : (l.hist = []);
    h.push(Object.assign({ t: Date.now() }, o));
    if (h.length > 600) h.splice(0, h.length - 600);
    ST.mark(c);
  }
  // Cuánto tardaste, si se puede contar: más de 2 minutos es que estabas a otra cosa.
  const tardaste = t0 => { const ms = t0 ? Date.now() - t0 : 0; return ms > 0 && ms < 120000 ? { ms } : {}; };
  // Cómo te entiende el micro cada frase (Dilo en voz alta, Audio para hablar, Repite y grábate), por frase: veces,
  // cuántas bien (≥ 60 %), la suma y la última nota (0-100), el día y lo último que oyó cuando no fue perfecto.
  function logPron(c, t, score, heard) {
    const k = K.normSentence(t);
    if (!k || score == null) return;
    const l = L(c), pr = l.pron && typeof l.pron === 'object' && !Array.isArray(l.pron) ? l.pron : (l.pron = {});
    const p = Math.round(clamp(score, 0, 1) * 100), x = pr[k] || (pr[k] = { t: clip(t, 80), n: 0, ok: 0, s: 0 });
    x.n++; if (p >= 60) x.ok++; x.s += p; x.u = p; x.d = todayStr();
    if (p < 85) x.x = clip(heard, 80);
    const ks = Object.keys(pr);
    if (ks.length > 400) ks.sort((a, b) => (pr[a].d < pr[b].d ? -1 : pr[a].d > pr[b].d ? 1 : 0)).slice(0, ks.length - 400).forEach(q => { delete pr[q]; });
    ST.mark(c);
  }
  // Lo que oyó el micro en Audio para hablar, en Repite y grábate o al darle a «Repetirla»: un intento más, con su nota (0-100).
  function logOido(c, ty, donde, t, es, heard, score) {
    const p = Math.round(clamp(score, 0, 1) * 100), ok = p >= 60;
    logHist(c, Object.assign({ k: 'frase:' + K.normSentence(t), ty, ok: ok ? 1 : 0, s: donde, m: 'voz', p, a: clip(t, 80) }, p < 100 ? { x: clip(heard, 80) } : {}, ok ? {} : { q: clip(es, 80) }));
    logPron(c, t, score, heard);
  }
  function accuracy(c, days) {
    const td = today(); let n = 0, ok = 0;
    for (let d = td - days + 1; d <= td; d++) { const x = L(c).ejs[K.dayStr(d)]; if (x) { n += x.n || 0; ok += x.ok || 0; } }
    return { n, ok };
  }
  const errOf = e => 'err:' + K.hash(e.mejor + '|' + e.dijiste);
  const errItems = c => L(c).err.filter(e => e.dijiste && e.mejor && !e.dom && K.normSentence(e.dijiste) !== K.normSentence(e.mejor));
  const errCount = c => Object.keys(L(c).fallos).length + errItems(c).length;
  // ns: no lo sabía («No lo sé»), sin contestar nada. pi: te salió, pero con pista: queda en Tus errores (y vuelve en
  // Consolidar) hasta que te salga sin ella; si ya estaba por un fallo, sigue como estaba.
  function noteFallo(c, it, ok, mode, first, given, ns, pi) {
    if (!it || !it.k || it.tipo === 'ref') return;
    const f = L(c).fallos;
    if (pi) {
      const x = f[it.k];
      f[it.k] = x ? Object.assign(x, { d: todayStr() }) : { n: 1, d: todayStr(), q: clip(questionText(it), 90), a: clip(answerOf(it), 90), t: tipoOf(it), pi: 1 };
      ST.mark(c);
      return;
    }
    if (!ok) {
      const x = f[it.k];
      f[it.k] = Object.assign({ n: (x ? x.n : 0) + 1, d: todayStr(), q: clip(questionText(it), 90), a: clip(answerOf(it), 90), t: tipoOf(it) }, given ? { x: clip(given, 90) } : {}, ns ? { ns: 1 } : {});
      const keys = Object.keys(f);
      if (keys.length > 200) keys.sort((a, b) => (f[a].d < f[b].d ? -1 : 1)).slice(0, keys.length - 200).forEach(k => { delete f[k]; });
      ST.mark(c);
      return;
    }
    if (first && (mode === 'mezcla' || mode === 'errores' || mode === 'hablar' || mode === 'piezas' || mode === 'consolidar' || mode === 'contesta' || mode === 'ensayo')) {
      if (f[it.k]) { delete f[it.k]; ST.mark(c); }
      if (it.tipo === 'corr') { const e = L(c).err.find(x => errOf(x) === it.k); if (e) { e.dom = 1; ST.mark(c); } }
    }
  }

  // ---------------- Voz ----------------
  function say(c, text, o) {
    o = Object.assign({ rate: P().ajustes.rate }, o || {});
    if (c === 'pl' && ui.view === 'consolidar' && ui.param === 'oido') {
      // Incluye el altavoz de la corrección y las voces premium (ralentizan por debajo de 0,8).
      const normal = Math.min(0.78, P().ajustes.rate * 0.8);
      o.rate = o.masDespacio ? normal * 0.8 : normal;
    }
    const co = courseOf(c);
    text = K.spokenText(c, text) || text;
    if (co.voz === 'la-clasico') {
      o.voice = P().ajustes.voces.es;
      VO.TTS.speak(K.latinToSpanish(o.antiguo ? K.modernizeLatin(text) : text), 'es-ES', o);
      return;
    }
    if (co.voz === 'grc-erasmo') {
      o.voice = P().ajustes.voces.es;
      VO.TTS.speak(K.greekToSpanish ? K.greekToSpanish(text) : text, 'es-ES', o);
      return;
    }
    o.voice = P().ajustes.voces[c] || '';
    VO.TTS.speak(text, co.voz || 'es-ES', o);
  }
  const sayEs = (text, o) => VO.TTS.speak(text, 'es-ES', Object.assign({ rate: P().ajustes.rate, voice: P().ajustes.voces.es }, o || {}));
  const sayBtn = (c, text, label, antiguo, cls) => `<button class="say${cls ? ' ' + cls : ''}" type="button" data-say="${esc(text)}" data-c="${c}"${antiguo ? ' data-antiguo="1"' : ''} aria-label="${esc(label || 'Escuchar')}">${I.play}</button>`;
  // Modo silencio (de noche, con alguien durmiendo al lado): no suena nada ni se usa el micrófono.
  // Cómo suena el polaco con letras españolas («DO-bri VIE-chur»; Core.plPron). Se quita en Ajustes.
  const pronOn = c => c === 'pl' && P().ajustes.pron !== false;
  const pronHtml = (c, t, cls) => (pronOn(c) && t ? `<span class="pron${cls ? ' ' + cls : ''}" aria-hidden="true">${esc(K.plPron(String(t).replace(/\s*\([^)]*\)/g, '')))}</span>` : '');
  // Palabra a palabra (CONTENT.<c>.palabras, Core.glosas): debajo de cada frase del plan, qué significa cada palabra
  // («Nie wiem, jak to powiedzieć» → no · sé · cómo · lo · decir). Solo en las frases del plan y de las semanas del
  // curso de CONTENT.<c>.palabrasSemanas, revisadas una a una (Core.frasesDelPlan), estén donde estén. Se quita en Ajustes.
  const palabrasOn = c => !!(CONTENT[c] && CONTENT[c].palabras) && P().ajustes.palabras !== false;
  const GLOS = {};
  function frasesGlosadas(c) {
    if (!GLOS[c]) {
      const co = CONTENT[c] || {}, rev = co.palabrasSemanas || [];
      const semanas = (co.semanas || []).filter(s => rev.indexOf(s.n) >= 0);
      GLOS[c] = new Set(K.frasesDelPlan(co.express).concat(K.frasesDelPlan({ semanas })).map(K.normSentence));
    }
    return GLOS[c];
  }
  function glosasDe(c, t) {
    if (!t || !CONTENT[c] || !CONTENT[c].palabras || !frasesGlosadas(c).has(K.normSentence(t))) return null;
    return K.glosas(CONTENT[c].palabras, t);
  }
  function glosasHtml(c, t) {
    const g = palabrasOn(c) ? glosasDe(c, t) : null;
    if (!g) return '';
    const pz = g.map(x => piezaDe(c, x[0])), con = pz.some(p => p && (p.p || p.t));
    return `<span class="glosas" aria-label="Palabra a palabra">${g.map((x, i) => `<span class="gl"><span class="t" lang="${c}">${esc(x[0])}</span><span class="ge">${esc(x[1])}</span>${con ? `<span class="gp"${pz[i] ? ` title="${esc(pz[i].t || 'Sus piezas')}"` : ' aria-hidden="true"'}>${esc(piezasLinea(x[0], pz[i]))}</span>` : ''}</span>`).join('')}</span>`;
  }
  // Piezas (CONTENT.<c>.piezas): cómo se forma cada palabra («Żebyśmy» → żeby·śmy: para que + nosotros) y qué tipo de
  // palabra es cada una de las pequeñas (z: preposición). Debajo del palabra a palabra y, al contestar, «Cómo se forma».
  // Se quita en Ajustes. Practicar › Piezas tiene sus fichas y su ejercicio.
  const pzDe = c => (CONTENT[c] && CONTENT[c].piezas) || null;
  const piezasOn = c => !!pzDe(c) && P().ajustes.piezas !== false;
  const TIPO_ABR = { 'preposición': 'prep.', 'conjunción': 'conj.', 'pronombre': 'pron.', 'partícula': 'partíc.', 'adverbio': 'adv.' };
  function piezaDe(c, w) {
    const d = piezasOn(c) ? pzDe(c).palabras : null, k = String(w || '').toLowerCase();
    return d && Object.prototype.hasOwnProperty.call(d, k) ? d[k] : null;
  }
  // «Żebyśmy» con [żeby, -śmy] → «Żeby·śmy» (con sus mayúsculas); sin piezas, el tipo abreviado («prep.»)
  function piezasLinea(w, p) {
    if (!p) return '';
    if (!p.p) return p.t ? TIPO_ABR[p.t] || p.t : '';
    const ch = Array.from(String(w)), out = [];
    let i = 0;
    for (const x of p.p) { const n = Array.from(x[0].replace(/-/g, '')).length; out.push(ch.slice(i, i + n).join('')); i += n; }
    return out.join('·');
  }
  // Lo que explica cada palabra de la frase: sus piezas con lo que es cada una, el tipo y la nota. Primero las que más
  // dicen (con piezas y nota), hasta 4, en el orden de la frase.
  function porqueDe(c, t) {
    if (!piezasOn(c) || !t) return [];
    const vistas = new Set(), out = [];
    K.words(String(t).replace(/\s*\([^)]*\)/g, '')).forEach((w, i) => {
      const k = w.toLowerCase(), p = piezaDe(c, k);
      if (!p || vistas.has(k) || !(p.n || (p.p && p.p.length > 1))) return;
      vistas.add(k);
      out.push({ w, p, i, peso: (p.p ? 2 : 0) + (p.n ? 1 : 0) + (p.t ? 0 : 1) });
    });
    return out.sort((a, b) => b.peso - a.peso || a.i - b.i).slice(0, 4).sort((a, b) => a.i - b.i);
  }
  function porqueItem(c, x) {
    const p = x.p, pzs = p.p ? p.p.map(y => `<b lang="${c}">${esc(y[0])}</b>${y[1] ? ` <i>${esc(y[1])}</i>` : ''}`).join(' + ') : '';
    return `<li><span class="pz-w t" lang="${c}">${esc(p.p ? piezasLinea(x.w, p) : x.w)}</span>${p.t ? ` <span class="pz-t">${esc(p.t)}</span>` : ''}${pzs ? `<span class="pz-p">${pzs}</span>` : ''}${p.n ? `<span class="pz-n">${fmt(p.n)}</span>` : ''}</li>`;
  }
  // Plegado o abierto como lo dejaste la última vez (Ajustes no; se recuerda al abrirlo o cerrarlo).
  function porqueHtml(c, t) {
    const xs = porqueDe(c, t);
    if (!xs.length) return '';
    return `<details class="porque"${P().ajustes.porque !== false ? ' open' : ''}><summary>Cómo se forma: <span class="t" lang="${c}">${xs.map(x => esc(x.w.toLowerCase())).join(' · ')}</span></summary><ul>${xs.map(x => porqueItem(c, x)).join('')}</ul></details>`;
  }
  document.addEventListener('toggle', e => {
    const d = e.target;
    if (!d || !d.matches || !d.matches('details.porque')) return;
    const a = P().ajustes, v = !!d.open;
    if ((a.porque !== false) !== v) { a.porque = v; ST.mark('perfil'); }
  }, true);
  // ---------- Tocar una palabra ----------
  // Cualquier palabra en el idioma (en una frase de la lección, una tabla, un ejercicio, una tarjeta, el palabra a
  // palabra): al tocarla (o al seleccionarla), qué significa ahí (el palabra a palabra de esa frase o, si no, la palabra
  // con las de al lado o sola), cómo se forma, cómo suena y la frase con su traducción. Se apunta (L(c).buscadas) y
  // vuelve en Consolidar, con la frase y esa palabra en blanco, hasta que la digas bien dos veces. Las lecturas tienen la
  // suya, con su glosa (y también se apunta).
  const BUSCADAS_MAX = 300;
  const buscadas = c => { const x = L(c); return x.buscadas || (x.buscadas = {}); };
  function apuntarBuscada(c, w, frase, m, es) {
    const B = buscadas(c), k = String(w).toLowerCase(), hoy = todayStr();
    const b = B[k] || (B[k] = { w, n: 0, d: hoy, ok: 0 });
    b.w = w; b.n = (b.n || 0) + 1; b.u = hoy; b.ok = 0;
    if (frase) b.f = clip(frase, 160);
    if (m) b.m = clip(m, 80);
    if (es) b.es = clip(es, 160);
    const ks = Object.keys(B);
    // si son muchas, fuera primero las que ya te sabes y las más antiguas
    if (ks.length > BUSCADAS_MAX) ks.sort((a, z) => ((B[z].ok || 0) - (B[a].ok || 0)) || ((B[a].u || '') < (B[z].u || '') ? -1 : 1)).slice(0, ks.length - BUSCADAS_MAX).forEach(x => { delete B[x]; });
    ST.mark(c);
  }
  // La palabra en ese punto de la pantalla (lo que hay entre espacios y signos) y el nodo de texto donde está.
  function palabraEnPunto(x, y) {
    let node = null, off = 0;
    if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(x, y); if (r) { node = r.startContainer; off = r.startOffset; } }
    else if (document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(x, y); if (p) { node = p.offsetNode; off = p.offset; } }
    if (!node || node.nodeType !== 3) return null;
    const t = node.textContent, letra = ch => /[\p{L}\p{M}'’-]/u.test(ch || '');
    let a = off, b = off;
    while (a > 0 && letra(t[a - 1])) a--;
    while (b < t.length && letra(t[b])) b++;
    const w = t.slice(a, b).replace(/^['’-]+|['’-]+$/g, '');
    return w && /\p{L}/u.test(w) ? { node, a, w } : null;
  }
  // La frase de la palabra y en qué posición está. En el palabra a palabra y en la corrección, cada palabra va en su
  // cajita: la frase son todas las de esa fila.
  const sinParen = t => String(t).replace(/\s*\([^)]*\)/g, '');
  function fraseDe(host, node, a) {
    const antes = el => { const r = document.createRange(); r.setStart(el, 0); r.setEnd(node, a); return K.words(sinParen(r.toString())).length; };
    const caja = host.closest('.gl, .cw');
    if (caja && caja.parentElement) {
      const cajas = Array.from(caja.parentElement.children).filter(el => el.matches('.gl, .cw')), txt = el => { const t = el.querySelector('.t'); return t ? t.textContent : ''; };
      let idx = 0;
      for (const el of cajas) { if (el === caja) break; idx += K.words(txt(el)).length; }
      return { frase: cajas.map(txt).join(' '), idx: idx + antes(host) };
    }
    return { frase: sinParen(host.textContent).trim(), idx: antes(host) };
  }
  // Qué significa la palabra en esa frase: el palabra a palabra de la frase entera; si no sale entera, la palabra con las
  // de al lado (una clave de varias) o sola. { m, grupo } o null.
  function sentidoPalabra(c, frase, idx, w) {
    const dic = (CONTENT[c] && CONTENT[c].palabras) || {}, own = k => (Object.prototype.hasOwnProperty.call(dic, k) ? dic[k] : null);
    const g = K.glosas(dic, frase);
    if (g) {
      let n = 0;
      for (const x of g) { const k = K.words(x[0]).length; if (idx < n + k) return { m: x[1], grupo: k > 1 ? x[0] : '' }; n += k; }
    }
    const ws = K.words(frase);
    for (let len = 4; len >= 2; len--) {
      for (let a = Math.max(0, idx - len + 1); a <= idx && a + len <= ws.length; a++) {
        const grupo = ws.slice(a, a + len), v = own(grupo.join(' ').toLowerCase());
        if (Array.isArray(v) && v.length === len && v[idx - a]) return { m: v[idx - a], grupo: '' };
        if (typeof v === 'string' && v) return { m: v, grupo: grupo.join(' ') };
      }
    }
    const v = own(String(w).toLowerCase());
    return typeof v === 'string' && v ? { m: v, grupo: '' } : null;
  }
  // ¿Se puede tocar ahí? Texto en el idioma del curso que tiene palabra a palabra, fuera de botones, opciones y campos.
  const NO_TOCAR = 'button, a, input, textarea, select, label, summary, .opt, .chip, [data-act], [data-go], [data-say], .reading, .word-sheet';
  function hostDePalabra(el) {
    const host = el && el.closest ? el.closest('[lang]') : null;
    if (!host || host === document.documentElement) return null;
    const c = host.getAttribute('lang');
    if (c !== ui.course || !CONTENT[c] || !CONTENT[c].palabras || el.closest(NO_TOCAR)) return null;
    return host;
  }
  function abrirPalabra(c, host, node, a, w) {
    const { frase, idx } = fraseDe(host, node, a), s = sentidoPalabra(c, frase, idx, w), es = sentidoDe(c, frase);
    ui.wpop = { c, w, frase, m: s ? s.m : '', grupo: s ? s.grupo : '', es };
    apuntarBuscada(c, w, frase, s ? s.m : '', es);
    render();
    if (!silent()) say(c, w);
  }
  function tocarPalabra(e) {
    if (e.button || !e.target) return false;
    const host = hostDePalabra(e.target);
    if (!host) return false;
    const sel = window.getSelection ? window.getSelection() : null;
    if (sel && !sel.isCollapsed && String(sel).trim()) return false;
    const p = palabraEnPunto(e.clientX, e.clientY);
    if (!p || !host.contains(p.node)) return false;
    abrirPalabra(host.getAttribute('lang'), host, p.node, p.a, p.w);
    return true;
  }
  // Al seleccionar una palabra (pulsando un rato), lo mismo que al tocarla.
  let selT = 0;
  document.addEventListener('selectionchange', () => {
    clearTimeout(selT);
    selT = setTimeout(() => {
      const sel = window.getSelection ? window.getSelection() : null;
      if (!sel || sel.isCollapsed || !sel.rangeCount) return;
      const w = String(sel).trim(), r = sel.getRangeAt(0), node = r.startContainer;
      if (!/^[\p{L}\p{M}'’-]{2,}$/u.test(w) || node.nodeType !== 3 || (ui.wpop && ui.wpop.w === w)) return;
      const host = hostDePalabra(node.parentElement);
      if (host) abrirPalabra(host.getAttribute('lang'), host, node, r.startOffset, w);
    }, 450);
  });
  function wpopHtml() {
    const p = ui.wpop;
    if (!p) return '';
    const c = p.c, pz = piezaDe(c, p.w), pzs = pz && pz.p ? pz.p.map(y => `<b lang="${c}">${esc(y[0])}</b>${y[1] ? ` <i>${esc(y[1])}</i>` : ''}`).join(' + ') : '';
    return `<div class="sheet word-sheet wpop" role="dialog" aria-label="Qué significa"><div class="sheet-in">
      <div class="sheet-top">${sayBtn(c, p.w, 'Escuchar')}<strong class="t wp-w">${esc(p.w)}</strong>${pronHtml(c, p.w)}<button class="x" data-act="wpop-close" aria-label="Cerrar">${I.close}</button></div>
      ${p.m ? `<p class="wp-m">${esc(p.m)}</p>` : '<p class="muted">Aún no tengo qué significa esta palabra sola: mira la frase.</p>'}
      ${p.grupo ? `<p class="small muted">Va con las de al lado: <span class="t">${esc(p.grupo)}</span></p>` : ''}
      ${pz && (pz.p || pz.t) ? `<p class="wp-pz">${pz.p ? `<span class="t">${esc(piezasLinea(p.w, pz))}</span> ${pzs}` : ''}${pz.t ? ` <span class="pz-t">${esc(pz.t)}</span>` : ''}</p>` : ''}${pz && pz.n ? `<p class="small wp-n">${fmt(pz.n)}</p>` : ''}
      ${p.frase && K.words(p.frase).length > 1 ? `<p class="wp-f"><span class="t">${esc(p.frase)}</span>${p.es ? `<span class="muted"> «${esc(p.es)}»</span>` : ''}</p>` : ''}
      <p class="small muted wp-ap">Apuntada: te la volveré a preguntar en Consolidar hasta que te salga. <button class="btn tiny ghost" data-act="wpop-sabida">Ya me la sé</button></p>
    </div></div>`;
  }
  // Lo que significa una frase del curso o de su plan (sus tarjetas y ejemplos), para enseñarlo con la respuesta.
  const SENT = {};
  function sentidoDe(c, t) {
    if (!SENT[c]) {
      const m = new Map(), co = CONTENT[c] || {}, add = (x, es) => { const k = K.normSentence(x); if (k && es && !m.has(k)) m.set(k, es); };
      for (const s of (co.semanas || []).concat((co.express && co.express.semanas) || [])) {
        for (const l of s.lecciones || []) {
          (l.vocab || []).forEach(v => add(v[0], v[1]));
          (l.bloques || []).forEach(b => { if (b.t === 'ej') (b.items || []).forEach(it => add(it[0], it[1])); });
        }
      }
      SENT[c] = m;
    }
    return (t && SENT[c].get(K.normSentence(t))) || '';
  }
  const silent = () => !!P().ajustes.silencio;
  const silentBtn = () => `<button class="icon-btn silent${silent() ? ' lit' : ''}" data-act="silencio" aria-pressed="${silent()}" aria-label="Modo silencio" title="Modo silencio">${I.moon}</button>`;
  const silentToast = () => toast('Modo silencio: no suena nada. Quítalo con la luna de arriba.');
  const canHear = c => VO.STT.ok && !!courseOf(c).oido && !silent();
  // Si el micrófono falla sin remedio (sin permiso, sin soporte), los «decir» pasan a «Ver respuesta» hasta recargar.
  const micOk = c => canHear(c) && !ui.noMic;
  // «Dilo» también se puede escribir (si el micrófono no te entiende o no puedes hablar): idiomas con alfabeto latino y voz.
  const canWrite = c => !!courseOf(c).oido;
  const writeMode = c => canWrite(c) && (silent() || !!P().ajustes.escribir || !micOk(c));
  // Entradas de diccionario explicadas: «κόσμος, -ου, ὁ» = nominativo, final del genitivo, artículo
  function dictHtml(c, t) {
    const d = K.dictForm(c, t);
    return d ? `<ul class="dict small">${d.map(x => `<li><span class="t" lang="${c}">${esc(x[0])}</span> <span class="muted">${esc(x[1])}</span></li>`).join('')}</ul>` : '';
  }
  function sttError(err) {
    if (err === 'not-allowed' || err === 'service-not-allowed') return 'Sin permiso para el micrófono. Actívalo en los ajustes del navegador para esta app.';
    if (err === 'no-speech') return 'No te he oído. Pulsa y habla cerca del móvil.';
    if (err === 'network') return 'El reconocimiento de voz necesita conexión a internet.';
    if (err === 'no-support') return 'Este navegador no reconoce la voz. Usa Chrome.';
    if (err === 'language-not-supported') return 'El móvil no reconoce este idioma.';
    return 'No he podido escucharte (' + err + ').';
  }
  const verdict = s => s >= 0.85 ? ['okmsg', '¡Bien dicho!'] : s >= 0.6 ? ['midmsg', 'Casi. Escucha el modelo y repite.'] : ['badmsg', 'Otra vez: escucha el modelo.'];
  // Lo que dijiste o escribiste, palabra a palabra frente a la frase (Core.alinear): en verde lo que está, en naranja lo
  // que casi (debajo, lo que pusiste) y en rojo lo que falla o falta. Al hablar, lo que oyó el micro.
  function correccionHtml(c, dicho, obj, como, alineacion) {
    if (dicho == null) return '';
    const r = alineacion || K.alinear(dicho, obj, c, como), esc2 = x => esc(x), notas = c === 'pl' ? K.notasPl(dicho, obj, como) : [];
    const ws = r.palabras.map(x => `<span class="cw ${x.est}" title="${x.est === 'ok' ? 'Bien' : x.est === 'casi' ? 'Casi' : x.est === 'falta' ? 'Falta' : 'No es esta'}"><span class="t" lang="${c}">${esc2(x.w)}</span>${x.est !== 'ok' ? `<span class="cwd">${x.dijo ? esc2(x.dijo) : x.est === 'falta' ? 'falta' : '—'}</span>` : ''}</span>`).join('');
    return `<div class="correccion"><p class="small muted">${como === 'escrito' ? 'Has escrito' : 'Te he oído'}: «<span class="t" lang="${c}">${esc2(dicho) || '…'}</span>»</p><p class="cws" aria-label="Palabra a palabra: verde, bien; naranja, casi; rojo, falla">${ws}</p>${r.sobran.length ? `<p class="small muted">Sobra: <span class="t" lang="${c}">${esc2(r.sobran.join(' '))}</span></p>` : ''}${r.repes && r.repes.length ? `<p class="small muted repes">No cuenta lo que repetiste o corregiste: «<span class="t" lang="${c}">${esc2(r.repes.join(' '))}</span>»</p>` : ''}${notas.map(t => `<p class="fb-nota nota-pl">${esc2(t)}</p>`).join('')}</div>`;
  }

  // ---------------- Estado de la interfaz y rutas ----------------
  const ui = {
    view: 'hoy', param: null, course: 'pl', ex: {}, word: null, wpop: null, sheet: null, update: null, installEvt: null, flow: false, ply: null,
    gen: { busy: false, err: '' }, texto: { busy: false, err: '', progress: '' }, rec: {}, showDrill: false, showTr: {}, iaTest: '',
    nivel: {}, open: {}, persist: ''
  };
  // rit: Hablar a tu ritmo (y el ensayo de la cena); res: Responder a la familia (por la noche, como hablar)
  const ACT_OF = { repasar: 'rep', practicar: 'rep', ejercicios: 'rep', errores: 'rep', leccion: 'lec', lectura: 'lee', drill: 'aud', grabar: 'hab', chat: 'con', texto: 'lee', ritmo: 'rit', responder: 'res', ensayo: 'rit', piezas: 'rep', piezasej: 'rep', consolidar: 'rit', sabes: 'rep' };
  const VIEWS = ['hoy', 'aprender', 'leccion', 'lectura', 'texto', 'repasar', 'practicar', 'ejercicios', 'errores', 'hablar', 'drill', 'grabar', 'chat', 'escucha', 'pareja', 'ritmo', 'responder', 'ensayo', 'piezas', 'piezasej', 'consolidar', 'sabes', 'progreso', 'ajustes'];
  const splitParam = p => { const s = String(p || ''), i = s.indexOf('/'); return i < 0 ? [s, ''] : [s.slice(0, i), s.slice(i + 1)]; };

  const esOral = () => ui.view === 'consolidar' && ui.param === 'oido' && ui.course === 'pl';
  function setCourse(c) {
    if (!CONTENT[c] || c === ui.course) return;
    commitAct(); drillStop(); stopRec(); vocStop(); hfStop();
    ui.course = c; P().cursoActivo = c; ST.mark('perfil');
    ses = null; DR.items = [];
    const a = esOral() ? 'aud' : ACT_OF[ui.view]; if (a) { ACT.kind = null; setAct(a); }
  }
  function parseHash() {
    const h = decodeURIComponent((location.hash || '#hoy').slice(1));
    const i = h.indexOf('/');
    return i < 0 ? { view: h || 'hoy', param: null } : { view: h.slice(0, i), param: h.slice(i + 1) };
  }
  // Historial: cada entrada guarda su profundidad (d), la ruta anterior (prev) y el scroll (y),
  // para que «Volver» y el gesto atrás de Android hagan lo mismo y la página vuelva a su sitio.
  let lastHash = '';
  const navState = () => history.state || {};
  const scrollY = () => Math.max(window.scrollY || 0, document.body.scrollTop || 0);
  function saveScroll() { try { history.replaceState(Object.assign({}, navState(), { y: Math.round(scrollY()) }), ''); } catch (e) { /* nada */ } }
  function setHashQuiet(h) { try { history.replaceState(navState(), '', h); } catch (e) { /* nada */ } lastHash = location.hash; }
  function go(view, param, o) {
    const h = '#' + view + (param ? '/' + encodeURIComponent(param) : '');
    if (location.hash === h) { route(); return; }
    saveScroll();
    const s = navState();
    if (o && o.replace) history.replaceState({ d: s.d || 0, prev: s.prev || '' }, '', h);
    else history.pushState({ d: (s.d || 0) + 1, prev: location.hash }, '', h);
    route();
  }
  const viewOf = h => decodeURIComponent(String(h || '').replace(/^#/, '')).split('/')[0];
  function back(to, param) {
    const s = navState();
    if (s.d > 0 && s.prev && viewOf(s.prev) === to) history.back();
    else go(to, param || null, { replace: true });
  }
  function closeFlow(to) { if (navState().d > 0) history.back(); else go(to, null, { replace: true }); }
  function route(pop) {
    lastHash = location.hash;
    cancelarMicroOral(); cerrarCharla(); avisoOral = '';
    const r = parseHash();
    VO.TTS.stop(); drillStop(); DR.paso = -1; VO.STT.stop(); stopRec(); vocStop(); hfStop();
    ui.view = VIEWS.indexOf(r.view) >= 0 ? r.view : 'hoy';
    ui.param = r.param; ui.word = null; ui.sheet = null; ui.wpop = null;
    if ((ui.view === 'leccion' || ui.view === 'lectura') && ui.param) { const c = courseOfItem(splitParam(ui.param)[0]); if (c) setCourse(c); }
    if (ui.view === 'consolidar' && ui.param === 'oido') setCourse('pl');
    if (ui.view === 'pareja' && ui.course !== 'pl') setCourse('pl');
    if (ui.view === 'chat' && ui.param) { const st = chatState(ui.course); if (!st.turns.length && !st.busy && (ESCENAS[ui.course] || []).some(e => e[0] === ui.param)) { st.esc = ui.param; st.review = null; st.err = ''; } }
    const a = esOral() ? 'aud' : ACT_OF[ui.view];
    if (a) setAct(a); else { commitAct(); ACT.kind = null; }
    const y = pop === true ? navState().y : 0;
    render({ top: true });
    if (y > 0) { window.scrollTo(0, y); document.body.scrollTop = y; }
    // al entrar en un ejercicio o una tarjeta, que suene sin tener que tocar el altavoz
    if (esOral() && !pop) reproducirTurnoOral();
    else if (ui.ply) autoPlay(ui.ply);
    else if (ui.view === 'repasar' && ses && ses.pos < ses.queue.length && !ses.flip && P().ajustes.autoAudio) { const d = ses.defs.get(ses.queue[ses.pos]); if (d) say(ui.course, d.t); }
  }
  function toast(msg) {
    const el = $('#toast');
    if (el) { el.textContent = msg; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { el.hidden = true; }, 3400); }
  }

  // ---------------- Pintar sin reconstruir ----------------
  // Empareja los nodos nuevos con los que ya hay (por posición, tipo y data-key/id) y solo cambia lo distinto.
  // data-keep: no tocar lo escrito en un campo · data-own: el contenido lo gestiona otro módulo (VozPro).
  const keyOf = n => (n.nodeType === 1 ? (n.getAttribute('data-key') || n.id || '') : '');
  const same = (a, b) => a.nodeType === b.nodeType && a.nodeName === b.nodeName && keyOf(a) === keyOf(b) && (a.nodeName !== 'INPUT' || a.type === b.type);
  function morphKids(from, to) {
    let f = from.firstChild, t = to.firstChild;
    while (t) {
      const tn = t.nextSibling;
      if (!f) { from.appendChild(t); t = tn; continue; }
      if (same(f, t)) { patchNode(f, t); f = f.nextSibling; t = tn; continue; }
      const fn = f.nextSibling;
      if (fn && same(fn, t) && !(tn && same(f, tn))) { from.removeChild(f); f = fn; continue; }
      from.insertBefore(t, f); t = tn;
    }
    while (f) { const n = f.nextSibling; from.removeChild(f); f = n; }
  }
  function patchNode(f, t) {
    if (f.nodeType !== 1) { if (f.nodeValue !== t.nodeValue) f.nodeValue = t.nodeValue; return; }
    if (f.hasAttribute('data-own') && t.hasAttribute('data-own')) return;
    const keep = f.hasAttribute('data-keep');
    const fa = f.attributes;
    for (let i = fa.length - 1; i >= 0; i--) { const n = fa[i].name; if (!t.hasAttribute(n) && !(keep && n === 'open')) f.removeAttribute(n); }
    for (const a of Array.from(t.attributes)) { if (keep && a.name === 'open') continue; if (f.getAttribute(a.name) !== a.value) f.setAttribute(a.name, a.value); }
    const tag = f.nodeName, focused = document.activeElement === f;
    if (tag === 'INPUT') {
      if (f.type === 'checkbox' || f.type === 'radio') f.checked = t.hasAttribute('checked');
      else if (f.type !== 'file' && !keep && !focused) { const v = t.getAttribute('value') || ''; if (f.value !== v) f.value = v; }
      return;
    }
    if (tag === 'TEXTAREA') { if (!keep && !focused && f.value !== t.value) f.value = t.value; return; }
    morphKids(f, t);
    if (tag === 'SELECT' && !focused) { const o = f.querySelector('option[selected]'); f.selectedIndex = o ? o.index : 0; }
  }
  function patchHtml(el, html) { const tpl = document.createElement('div'); tpl.innerHTML = html; morphKids(el, tpl); }
  function render(o) {
    o = o || {};
    const wy = window.scrollY, by = document.body.scrollTop;
    ui.flow = false; ui.ply = null;
    const main = viewHtml();
    document.body.dataset.course = ui.course;
    document.body.classList.toggle('flow', ui.flow);
    document.body.classList.toggle('sheet-open', !!(ui.word && ui.view === 'lectura' && !WIDE_Q.matches));
    patchHtml($('#app'), `<div class="shell">${rail()}<div class="content">${ui.flow ? '' : topbar()}<div id="status" role="status">${statusHtml()}</div><main id="main" class="v-${ui.view}">${main}</main></div>${ui.flow ? '' : tabs()}</div>${sheetHtml()}`);
    if (o.top) { window.scrollTo(0, 0); document.body.scrollTop = 0; $$('.col-side').forEach(e => { e.scrollTop = 0; }); }
    else {
      if (Math.abs(window.scrollY - wy) > 1) window.scrollTo(window.scrollX, wy);
      if (Math.abs(document.body.scrollTop - by) > 1) document.body.scrollTop = by;
    }
    afterRender();
  }
  function afterRender() {
    VO.TTS.muted = silent();
    if (ui.update && UPD_SAFE.has(ui.view)) updateNow(ui.update);
    if (ui.view === 'ajustes') mountVozPro();
    if (ui.view === 'chat') chatScroll();
  }
  function mountVozPro() {
    const el = document.getElementById('vozpro');
    if (!el || !window.VozPro || el.__vp) return;
    el.__vp = true;
    try { window.VozPro.renderSettings(el, P().ajustes, () => ST.mark('perfil')); } catch (e) { el.hidden = true; }
  }
  function renderStatus() { const el = $('#status'); if (el) el.innerHTML = statusHtml(); }

  // ---------------- Marco ----------------
  const NAV = [['hoy', I.home, 'Hoy'], ['aprender', I.book, 'Aprender'], ['practicar', I.cards, 'Practicar'], ['hablar', I.talk, 'Hablar'], ['progreso', I.chart, 'Progreso']];
  const TAB_OF = { leccion: 'aprender', lectura: 'aprender', texto: 'aprender', repasar: 'practicar', ejercicios: 'practicar', errores: 'practicar', drill: 'hablar', grabar: 'hablar', chat: 'hablar', escucha: 'hablar', pareja: 'hablar', ritmo: 'hablar', responder: 'hablar', ensayo: 'hablar', ajustes: 'progreso' };
  function navItem(n, rail) {
    const on = ui.view === n[0] || ((!rail || n[0] !== 'progreso') && TAB_OF[ui.view] === n[0]);
    let extra = '';
    if (n[0] === 'practicar') { const cc = cardCounts(ui.course), x = cc.due + cc.fresh; if (x) extra = `<b class="badge" aria-label="${x} tarjetas para hoy">${x}</b>`; }
    return `<button class="${on ? 'on' : ''}" data-go="${n[0]}"${on ? ' aria-current="page"' : ''}>${n[1]}<span>${n[2]}</span>${extra}</button>`;
  }
  function rail() {
    return `<aside class="rail" aria-label="Navegación"><div class="rail-brand"><img src="icons/icon-192.png" alt="" class="logo" width="38" height="38"><span>Glossa</span></div>
      <div class="rail-courses" role="group" aria-label="Idioma">${ACTIVE.map(co => `<button class="rc ${co.id === ui.course ? 'on' : ''}${enCurso(co.id) ? '' : ' paused'}" data-course="${co.id}" data-course-set="${co.id}" aria-pressed="${co.id === ui.course}" title="${esc(co.nombre)}${enCurso(co.id) ? '' : ' (en pausa)'}"><i class="dot${enCurso(co.id) ? '' : ' hollow'}"></i>${esc(corto(co.id))}</button>`).join('')}<button class="rc more" data-act="courses">Idiomas</button></div>
      <nav class="rail-nav">${NAV.concat([['ajustes', I.gear, 'Ajustes']]).map(n => navItem(n, true)).join('')}<button class="${silent() ? 'on' : ''}" data-act="silencio" aria-pressed="${silent()}">${I.moon}<span>Silencio</span></button></nav></aside>`;
  }
  function topbar() {
    const co = courseOf(ui.course);
    return `<header class="top"><div class="brand"><img src="icons/icon-192.png" alt="" class="logo" width="30" height="30">Glossa</div>
      <button class="course-btn" data-act="courses" aria-haspopup="dialog"><i class="dot${enCurso(co.id) ? '' : ' hollow'}"></i>${esc(co.nombre)}<span class="chev" aria-hidden="true">▾</span></button>
      ${silentBtn()}<button class="icon-btn" data-go="ajustes" aria-label="Ajustes">${I.gear}</button></header>`;
  }
  function tabs() { return `<nav class="tabs" aria-label="Secciones">${NAV.map(n => navItem(n, false)).join('')}</nav>`; }
  function statusHtml() {
    let h = '';
    if (ST.error) h += `<p class="banner warn">${esc(ST.error)}</p>`;
    if (silent() && ['hablar', 'grabar', 'escucha', 'pareja'].indexOf(ui.view) >= 0) h += `<div class="banner row-between"><span>Modo silencio: aquí casi todo usa sonido o tu voz. La conversación con Claude se puede hacer por escrito.</span><button class="btn small" data-act="silencio">Quitarlo</button></div>`;
    if (ui.update) h += `<div class="banner row-between"><span>Hay una versión nueva: se instalará sola al terminar lo que estás haciendo.</span><button class="btn small primary" data-act="update">Actualizar</button></div>`;
    return h;
  }
  function viewHtml() {
    switch (ui.view) {
      case 'aprender': return vAprender();
      case 'leccion': return vLeccion();
      case 'lectura': return vLectura();
      case 'texto': return vTexto();
      case 'repasar': return vRepasar();
      case 'practicar': return vPracticar();
      case 'ejercicios': return vSesion('mezcla');
      case 'errores': return vSesion('errores');
      case 'ritmo': return vSesion('hablar');
      case 'piezas': return vPiezas();
      case 'piezasej': return vSesion('piezas');
      case 'consolidar': return ui.course === 'pl' && ui.param === 'oido' ? vOral() : vSesion('consolidar');
      case 'sabes': return vSabes();
      case 'responder': return vSesion('contesta');
      case 'ensayo': return vSesion('ensayo');
      case 'hablar': return vHablar();
      case 'drill': return vDrill();
      case 'grabar': return vGrabar();
      case 'chat': return vChat();
      case 'escucha': return vEscucha();
      case 'pareja': return vPareja();
      case 'progreso': return vProgreso();
      case 'ajustes': return vAjustes();
      default: return vHoy();
    }
  }
  function sheetHtml() {
    if (ui.sheet === 'courses') {
      return `<div class="overlay" data-act="sheet-close"></div><div class="sheet" role="dialog" aria-modal="true" aria-label="Tus idiomas"><div class="sheet-in"><div class="sheet-top"><strong>Tus idiomas</strong><button class="x" data-act="sheet-close" aria-label="Cerrar">${I.close}</button></div>
        <ul class="course-list">${ACTIVE.map(co => courseRow(co)).join('')}</ul><p class="hint">Los idiomas en pausa no aparecen en Hoy. Al empezar uno, su semana 1 cuenta desde ese día.</p></div></div>`;
    }
    if (ui.word && ui.view === 'lectura' && !WIDE_Q.matches) return `<div class="sheet word-sheet" role="dialog" aria-label="Traducción"><div class="sheet-in">${wordPanel()}</div></div>`;
    if (ui.wpop && ui.wpop.c === ui.course) return wpopHtml();
    return '';
  }
  function courseRow(co) {
    const c = co.id, on = c === ui.course, run = enCurso(c);
    const info = run ? (allLessons(c).length ? `En curso · semana ${curWeek(c)} de 8` : 'En curso · lecciones en preparación') : 'En pausa';
    return `<li class="course-li" data-course="${c}"><button class="course-row ${on ? 'on' : ''}" data-course-set="${c}" aria-pressed="${on}"><i class="dot${run ? '' : ' hollow'}"></i><span><strong>${esc(co.nombre)}</strong><span class="muted small">${esc(co.meta)} · ${info}</span></span></button>${run ? '' : startBtn(c)}</li>`;
  }
  const backBtn = (to, label, param) => `<button class="back" data-act="back" data-to="${to}"${param ? ` data-param="${esc(param)}"` : ''}>${I.back}<span>${esc(label)}</span></button>`;
  const flowBar = (title, to, right) => `<header class="flowhead"><button class="icon-btn close" data-act="close" data-to="${to}" aria-label="Cerrar">${I.close}</button><div class="fh-main"><h1 class="fh-title">${title}</h1></div>${right || ''}${silentBtn()}</header>`;
  const actbar = (inner, tone) => `<div class="actbar${tone ? ' ' + tone : ''}" data-key="actbar"><div class="actbar-in">${inner}</div></div>`;
  const pausedBanner = c => `<div class="banner row-between"><span>${esc(courseOf(c).nombre)} está en pausa: no sale en Hoy.</span>${startBtn(c)}</div>`;

  // ---------------- Hoy ----------------
  // Plan diario por idioma: [clave de tiempo, nombre, minutos, vista, (claves que cuentan)]
  const TAREAS = {
    pl: [['rep', 'Tarjetas', 20, 'repasar'], ['aud', 'Audio para hablar', 30, 'drill'], ['lec', 'Lección del día', 60, 'leccion'], ['esc', 'Escucha nativa', 60, 'escucha'], ['lee', 'Lectura', 30, 'lectura'], ['con', 'Conversación', 45, 'chat']],
    la: [['rep', 'Tarjetas', 20, 'repasar'], ['lee', 'Lectura', 75, 'lectura'], ['lec', 'Lección y ejercicios', 30, 'leccion'], ['con', 'Escribir y hablar', 30, 'chat'], ['aud', 'Escucha', 25, 'drill']],
    it: [['rep', 'Tarjetas', 10, 'repasar'], ['lec', 'Lección del día', 20, 'leccion'], ['aud', 'Audio y escucha', 15, 'drill', ['aud', 'esc']]],
    grc: [['rep', 'Tarjetas', 15, 'repasar'], ['lec', 'Lección del día', 25, 'leccion'], ['lee', 'Lectura', 20, 'lectura']]
  };
  const EXTRA = { pl: 15 };   // sesión con ella
  const baseTasks = c => TAREAS[c] || TAREAS.la;
  const baseMin = c => baseTasks(c).reduce((a, t) => a + t[2], 0) + (EXTRA[c] || 0);
  function tasksFor(c) {
    const base = baseTasks(c), want = Number(P().ajustes.minutos[c]), b = baseMin(c), ex = EXTRA[c] || 0;
    if (!(want > 0) || want === b) return base;
    const target = Math.max(5 * base.length, want - ex), f = target / (b - ex);
    const out = base.map(t => [t[0], t[1], Math.max(5, Math.round(t[2] * f / 5) * 5), t[3], t[4]]);
    // el redondeo a 5 minutos no debe cambiar el total que has elegido
    const big = out.reduce((m, t, i) => (t[2] > out[m][2] ? i : m), 0);
    out[big][2] = Math.max(5, out[big][2] + target - out.reduce((a, t) => a + t[2], 0));
    return out;
  }
  const dayGoal = c => (planOn(c) ? XP(c).minutos : tasksFor(c).reduce((a, t) => a + t[2], 0) + (EXTRA[c] || 0));
  function parEstado() {
    const p = L('pl').par, td = today();
    if (!p.ultima) return { due: true, hoy: false, next: td };
    const last = K.dayNum(p.ultima);
    return { due: td - last >= 2, hoy: last === td, next: last + 2 };
  }
  // Hoy con el plan express: el día N y sus ratos (en el polaco, por la mañana, durante el día y por la noche), cada
  // uno con sus tareas y sus minutos (`bloques` en courses/<curso>-express.js). Sin clave de Claude, los minutos de
  // la conversación son de lo que diga el rato (`sinClave`: en el polaco, «Responder a la familia») o, si no dice nada,
  // de «Repite y grábate» (tareasDe); en el polaco, la sesión con ella, cuando podáis, cuenta como hablar.
  function tareasDe(b, ia) {
    const con = b.tareas.find(t => t[0] === 'con');
    if (!con || ia) return b.tareas;
    if (b.sinClave) return b.tareas.map(t => (t === con ? [b.sinClave[0], b.sinClave[1], con[2], b.sinClave[2]] : t));
    const resto = b.tareas.filter(t => t !== con), hab = resto.find(t => t[0] === 'hab');
    return hab ? resto.map(t => (t === hab ? [t[0], t[1], t[2] + con[2], t[3]] : t)) : resto.concat([['hab', 'Repite y grábate', con[2], 'grabar']]);
  }
  const xTareas = b => tareasDe(b, aiReady());
  const escenaDe = (c, id) => ((ESCENAS[c] || []).find(e => e[0] === id) || [id, ''])[1];
  function hoyExpress(c) {
    const x = XP(c), pe = planEstado(c), dd = K.dayNum(x.hasta) - today(), wk = xWeekOf(c, pe.dia), cc = cardCounts(c), goal = x.minutos, done = minutes(c);
    const hoyT = planTexto(c, 'hoy');
    let h = `<section class="hoy-col xp" data-course="${c}"><div class="hero"><p class="eyebrow">${esc(courseOf(c).nombre)} · ${esc(x.titulo)} · día ${pe.dia} de ${x.dias}</p><h2 class="hero-title">${esc(wk.titulo)}</h2>`;
    h += `<p class="sub">${dd > 0 ? `${dd === 1 ? 'Falta' : 'Faltan'} <strong>${dd} ${dd === 1 ? 'día' : 'días'}</strong> ${esc(planTexto(c, 'faltan'))}.` : dd === 0 ? `<strong>${esc(hoyT[0])}</strong> ${esc(hoyT[1] || '')}` : esc(planTexto(c, 'despues'))}</p>`;
    h += `<div class="meter"><div class="meter-top"><span>Hoy</span><span class="num">${done} / ${goal} min</span></div><div class="bar" role="progressbar" aria-label="Minutos de hoy" aria-valuemin="0" aria-valuemax="${goal}" aria-valuenow="${Math.min(done, goal)}"><i style="width:${Math.min(100, pct(done, goal))}%"></i></div></div>`;
    h += `<div class="xp-steps" aria-label="Lecciones del plan: ${pe.done} de ${pe.total}">${allLessons(c).filter(l => l.nv === 0).map(l => `<i class="${L(c).lec[l.id] ? 'ok' : l.dia === pe.dia ? 'now' : l.dia < pe.dia ? 'late' : ''}" title="Día ${l.dia}"></i>`).join('')}</div></div>`;
    if (!planPrefs(x).visto) {
      const it = planTexto(c, 'intro');
      h += `<div class="card xp-intro"><p><strong>${esc(it[0])}</strong> ${esc(it[1] || '')}</p>${it[2] ? `<p class="muted small">${esc(it[2])}</p>` : ''}<div class="row-btns"><button class="btn primary" data-act="plan-ok" data-c="${c}"${pe.sig ? ` data-id="${esc(pe.sig.id)}"` : ''}>Empezar el día ${pe.sig ? pe.sig.dia : pe.dia}${I.next}</button><button class="btn ghost" data-act="plan-ok" data-c="${c}" data-quedar="1">Entendido</button></div></div>`;
    }
    const conso = canWrite(c) ? `<div class="xp-mas"><p class="hint">Lo que más te ayuda ahora: <strong>Consolidar</strong>. Rondas de 10, del español al ${esc(lower(c))}, con lo que fallas y lo que buscas, hasta que te salga.</p><div class="row-btns"><button class="btn small primary" data-act="ses-new" data-kind="consolidar" data-course-go="${c}">${I.mic}Consolidar</button><button class="btn small" data-go="sabes" data-course-go="${c}">Lo que sabes</button></div></div>` : '';
    // Los últimos días (o con las lecciones hechas): decirlo en voz alta, con el ensayo de la noche y lo que te dicen
    const en = ensayoAhora(c) ? ensayoDe(c) : null, rpT = x.responder && x.responder.titulo;
    const ens = en ? `<div class="xp-mas ensayo-hoy"><p class="hint">${esc(en.hoy || 'Estos días, lo que más te ayuda es decirlo en voz alta.')}${pe.done >= pe.total ? ' Las lecciones del plan ya están hechas: lecciones nuevas, ya no te hacen falta.' : ''}</p><div class="row-btns"><button class="btn small" data-go="ensayo" data-course-go="${c}">${I.mic}${esc(en.titulo)}</button>${rpT ? `<button class="btn small" data-go="responder" data-course-go="${c}">${esc(rpT)}</button>` : ''}<button class="btn small" data-act="ses-new" data-kind="consolidar" data-course-go="${c}">Consolidar</button></div></div>` : '';
    if (pe.done >= pe.total) h += en ? ens : `<p class="banner">${esc(planTexto(c, 'terminado'))}</p>` + conso;
    else if (pe.atraso >= 2) h += `<p class="banner">Vas ${pe.atraso} lecciones por detrás. ${esc(planTexto(c, 'atraso'))}</p>` + ens;
    else if (pe.atraso === 1) h += `<p class="hint">Te quedó una lección pendiente: hoy haz dos si puedes.</p>` + ens;
    else if (en) h += ens;
    else if (pe.adelanto > 0) {
      // el tiempo de más, a usar lo que ya has visto: hablar a tu ritmo y la lectura que toca
      const nr = nextReading(c);
      h += `<div class="xp-mas"><p class="hint">Vas ${pe.adelanto} ${pe.adelanto === 1 ? 'lección' : 'lecciones'} por delante: el tiempo de más, mejor en consolidar, en hablar y en leer que en adelantar.</p><div class="row-btns">${canWrite(c) ? `<button class="btn small" data-act="ses-new" data-kind="consolidar" data-course-go="${c}">${I.mic}Consolidar</button><button class="btn small" data-go="ritmo" data-course-go="${c}">Hablar a tu ritmo</button>` : ''}${nr ? `<button class="btn small" data-go="lectura" data-param="${esc(nr.id)}" data-course-go="${c}">${I.book}Leer: <span class="t" lang="${c}">${esc(clip(nr.titulo.replace(/\s*\(.*\)$/, ''), 28))}</span></button>` : ''}${pzFichas(c).length ? `<button class="btn small" data-go="piezas" data-course-go="${c}">${I.spark}Piezas</button>` : ''}</div></div>`;
    }
    const sig = pe.sig, lecHoy = pe.hoyHechas > 0, ia = aiReady(), finL = sig ? null : allLessons(c).filter(l => l.nv === 0).slice(-1)[0];
    // el reto de la semana es de la sesión con ella (el polaco); la conversación, de los minutos de su tarea
    const reto = wk.pareja && wk.pareja.reto ? ' y el reto de la semana' : '', conT = x.bloques.map(b => b.tareas.find(t => t[0] === 'con')).find(Boolean);
    const sub = {
      lec: !sig ? planTexto(c, 'lecFin') : lecHoy && !pe.atraso ? (pe.adelanto >= 2 ? `Hecha. Vas ${pe.adelanto} por delante: mejor repasar, hablar y leer que adelantar` : `Hecha. Si te sobra tiempo, adelanta el día ${sig.dia}: ${sig.titulo}`) : `Día ${sig.dia}: ${sig.titulo} · ${sig.vocab.length ? sig.vocab.length + (sig.vocab.length === 1 ? ' frase' : ' frases') : 'repaso'}`,
      rep: cc.due + cc.fresh ? `${cc.due + cc.fresh} para hoy` : (cc.total ? 'Al día. Si te sobra tiempo, ejercicios variados' : 'Las frases de cada lección pasan aquí'),
      aud: silent() ? 'Necesita sonido: déjalo para cuando puedas' : en ? 'Primero, la noche en orden (la del ensayo): las oyes y las dices, sin mirar. Vale en el viaje' : 'Las frases del plan: las oyes y las dices, sin mirar. Vale andando o en el coche',
      esc: 'Vídeos o pódcast de nativos; al volver, apunta el tiempo',
      con: escenaDe(c, wk.escena) ? `${escenaDe(c, wk.escena)}, con Claude y por voz; al final te corrige` : 'Con Claude y por voz; al final te corrige',
      hab: ia || !conT ? `Las frases de estos días${reto}: dilas, grábate y compara` : `Las frases de estos días${reto}. Con tu clave de Claude (Ajustes), ${conT[2]} de estos minutos serán una conversación`,
      rit: writeMode(c) ? 'Lo que ya sabes, de una en una: ves el español y lo escribes. De lo corto a lo largo' : 'Lo que ya sabes, de una en una: ves el español y lo dices cuando estés listo. De lo corto a lo largo',
      res: escenaDe(c, wk.escena) ? `${escenaDe(c, wk.escena)}: te preguntan, contestas y oyes cómo se dice` : 'Te preguntan, contestas y oyes cómo se dice'
    };
    // la sesión con ella es del polaco (vPareja)
    const par = c === 'pl' ? parEstado() : { hoy: false, due: false }, gotP = c === 'pl' ? minutes('pl', 'par') : 0, ult = x.ultimo || {};
    for (const b of x.bloques) {
      if (dd === 0 && (ult.sin || []).indexOf(b.id) >= 0) { h += `<h3 class="xp-bh">${esc(b.titulo)}</h3>${ult.nota && ult.nota[b.id] ? `<p class="hint">${esc(ult.nota[b.id])}</p>` : ''}`; continue; }
      const gotB = minutes(c, b.act), okB = gotB >= b.listo;
      h += `<h3 class="xp-bh${okB ? ' done' : ''}"><span>${esc(b.titulo)} · ${esc(b.que)}</span><span class="num">${okB ? I.check : ''}${gotB}/${b.min} min</span></h3><ol class="tasks">`;
      for (const [k, name0, m, view0] of xTareas(b)) {
        const ensT = en && k === 'rit', name = ensT ? en.titulo : name0, view = ensT ? 'ensayo' : view0;
        const got = minutes(c, k), p = k === 'lec' && lecHoy && !pe.atraso ? 100 : Math.min(100, pct(got, m));
        const goView = view === 'leccion' && !sig && !finL ? 'aprender' : view, param = goView === 'leccion' ? (sig || finL).id : goView === 'chat' ? wk.escena : '';
        h += `<li class="task${p >= 100 ? ' done' : ''}"><button class="task-go" data-go="${goView}" data-param="${esc(param || '')}" data-course-go="${c}"${k === 'lec' ? ' id="main-act"' : ''}><span class="task-main"><strong>${esc(name)}</strong><span class="muted">${esc(ensT ? 'La noche en orden, momento a momento: te digo qué quieres decir y lo dices en voz alta' : sub[k])}</span></span><span class="task-min num">${p >= 100 ? I.check : ''}${got}/${m} min</span></button><div class="bar thin"><i style="width:${p}%"></i></div></li>`;
      }
      if (b.act.indexOf('par') >= 0 && (par.hoy || par.due)) h += `<li class="task par${par.hoy ? ' done' : ''}"><button class="task-go" data-go="pareja" data-course-go="pl"><span class="task-main"><strong>Con ${esc(ella())}</strong><span class="muted">${par.hoy ? 'Hecha hoy' : 'Si podéis: 15 minutos con ella cuentan como hablar'}</span></span><span class="task-min num">${par.hoy ? I.check : ''}${gotP}/15 min</span></button></li>`;
      h += '</ol>';
      if (ia && wk.hablar && b.tareas.some(t => t[0] === 'con')) h += `<p class="hint">${esc(wk.hablar)}</p>`;
    }
    if (wk.meta) h += `<p class="hint">Esta semana: ${esc(wk.meta)}</p>`;
    return h + '</section>';
  }
  function hoyCol(c) {
    if (planOn(c)) return hoyExpress(c);
    const co = courseOf(c), w = curWeek(c), tasks = tasksFor(c), goal = dayGoal(c), done = minutes(c);
    const nl = nextLesson(c), nr = nextReading(c), cc = cardCounts(c), any = allLessons(c).length > 0;
    const lv2 = nl && nl.nv > 1;
    const sub = {
      rep: cc.due + cc.fresh ? `${cc.due + cc.fresh} para hoy` : (cc.total ? 'Al día. Si te sobra tiempo, ejercicios variados' : 'Termina una lección para tener tarjetas'),
      aud: courseOf(c).oido ? 'Frases de tus lecciones, sin mirar la pantalla' : 'Escucha y entiende tus frases',
      lec: nl ? nl.titulo : any ? 'Prepara la siguiente unidad en tu ruta' : 'Se está preparando',
      esc: 'Vídeos y pódcast de nativos',
      lee: nr ? nr.titulo : 'Crea una lectura nueva',
      con: aiReady() ? 'Con Claude, sobre los temas de la semana' : 'Necesita tu clave de Claude (Ajustes)'
    };
    if (c === 'it') sub.aud = 'Audio para hablar o escucha nativa';
    if (silent()) { sub.aud = 'Necesita sonido: déjalo para cuando puedas'; sub.esc = 'Necesita sonido: déjalo para cuando puedas'; }
    const target = { leccion: nl ? nl.id : '', lectura: nr ? nr.id : '' };
    const eyebrow = lv2 ? `${esc(co.nombre)} · nivel ${nl.nv} · unidad ${nl.un}` : `${esc(co.nombre)} · semana ${w} de 8 · ${esc(K.weekRange(inicio(c), w))}`;
    let h = `<section class="hoy-col" data-course="${c}"><div class="hero"><p class="eyebrow">${eyebrow}</p><h2 class="hero-title">${esc(lv2 ? unitTitle(c, nl.uk) : semTitulo(c, w))}</h2>`;
    if (co.fechaMeta) {
      const dd = K.dayNum(co.fechaMeta) - today();
      h += `<p class="sub">${dd > 0 ? `Faltan <strong>${dd} días</strong> para ${esc(co.textoFecha)} con la familia de ${esc(ella())}.` : dd === 0 ? `<strong>Hoy es ${esc(co.textoFecha)}.</strong> Wesołych Świąt!` : 'Después de Navidad: a consolidar.'}</p>`;
    } else h += `<p class="sub">${esc(co.meta)}.</p>`;
    h += `<div class="meter"><div class="meter-top"><span>Hoy</span><span class="num">${done} / ${goal} min</span></div><div class="bar" role="progressbar" aria-label="Minutos de hoy" aria-valuemin="0" aria-valuemax="${goal}" aria-valuenow="${Math.min(done, goal)}"><i style="width:${Math.min(100, pct(done, goal))}%"></i></div></div></div>`;
    if (K.dayNum(todayStr()) < K.dayNum(inicio(c))) h += `<p class="hint">Empiezas el ${esc(K.dayLabel(K.dayNum(inicio(c)), today()))}. Puedes adelantar ya la semana 1.</p>`;
    if (!lv2 && !weekData(c, w)) h += `<p class="banner">${any ? `Las lecciones de la semana ${w} se están preparando.` : 'Las lecciones se están preparando.'} Mientras, repasa tus tarjetas o crea una lectura con Claude.</p>`;
    h += '<ol class="tasks">';
    for (const [k, name, m, view, kinds] of tasks) {
      const got = minutes(c, kinds || k), p = Math.min(100, pct(got, m));
      const goView = view === 'leccion' && !nl && any ? 'aprender' : view;
      h += `<li class="task${p >= 100 ? ' done' : ''}"><button class="task-go" data-go="${goView}" data-param="${esc(target[goView] || '')}" data-course-go="${c}"><span class="task-main"><strong>${esc(name)}</strong><span class="muted">${esc(sub[k])}</span></span><span class="task-min num">${p >= 100 ? I.check : ''}${got}/${m} min</span></button><div class="bar thin"><i style="width:${p}%"></i></div></li>`;
    }
    if (c === 'pl') {
      const pe = parEstado(), got = minutes('pl', 'par');
      if (pe.hoy || pe.due) h += `<li class="task par${pe.hoy ? ' done' : ''}"><button class="task-go" data-go="pareja" data-course-go="pl"><span class="task-main"><strong>Con ${esc(ella())}</strong><span class="muted">${pe.hoy ? 'Hecha hoy' : 'Toca hoy: 15 minutos'}</span></span><span class="task-min num">${pe.hoy ? I.check : ''}${got}/15 min</span></button></li>`;
    }
    h += '</ol>';
    if (c === 'pl') { const pe = parEstado(); if (!pe.hoy && !pe.due) h += `<p class="hint">Próxima sesión con ${esc(ella())}: ${esc(K.dayLabel(pe.next, today()))}.</p>`; }
    return h + '</section>';
  }
  function pausedCard(c) {
    const co = courseOf(c);
    return `<section class="card paused-card" data-course="${c}"><p class="eyebrow">${esc(co.nombre)} · en pausa</p><h2>${esc(co.meta)}</h2><p class="muted">Plan de unos ${dayGoal(c)} minutos al día. ${P().cursos[c] && P().cursos[c].estado ? 'Al reanudar, sigues donde lo dejaste.' : 'Al empezar, la semana 1 cuenta desde hoy.'}</p>${startBtn(c, 'primary')}</section>`;
  }
  function vHoy() {
    let h = '<h1 class="sr">Hoy</h1>';
    if (!isStandalone() && !P().ui.ocultarInstalar) {
      const how = ui.installEvt ? `<button class="btn small primary" data-act="install">Instalar</button>` : `<span class="muted small">${isIOS ? 'Safari: Compartir › Añadir a pantalla de inicio.' : 'Chrome: menú ⋮ › Instalar aplicación.'}</span>`;
      h += `<div class="banner install"><div><strong>Instala Glossa en tu móvil</strong><p class="muted small">Se abre como una app, a pantalla completa y sin conexión.</p></div><div class="row-btns">${how}<button class="btn small ghost" data-act="hide-install">Ahora no</button></div></div>`;
    }
    const xc = planCurso(), xp = !!xc && enCurso(xc), run = xp ? running().filter(co => co.id === xc) : running();
    if (!run.length) {
      h += `<div class="card center empty"><p class="big">No tienes ningún idioma en curso.</p><p class="muted">Elige uno para empezar hoy.</p></div><ul class="course-list">${ACTIVE.map(co => courseRow(co)).join('')}</ul>`;
      return h;
    }
    if ((xp ? xc : ui.course) === 'pl' && enCurso('pl')) h += inicioOral();
    const grid = WIDE_Q.matches && run.length > 1;
    if (grid) h += `<div class="hoy-grid">${run.map(co => hoyCol(co.id)).join('')}</div>`;
    else {
      const cur = xp ? xc : enCurso(ui.course) ? ui.course : null;
      h += cur ? hoyCol(cur) : pausedCard(ui.course);
      const others = run.filter(co => co.id !== cur);
      if (others.length) h += `<div class="others">${others.map(co => `<button class="other" data-course="${co.id}" data-course-set="${co.id}"><i class="dot"></i>${esc(co.nombre)}<span class="num">${minutes(co.id)} / ${dayGoal(co.id)} min</span><span class="chev" aria-hidden="true">›</span></button>`).join('')}</div>`;
    }
    const paused = ACTIVE.filter(co => (!enCurso(co.id) || (xp && co.id !== xc)) && (grid || co.id !== ui.course));
    if (xp && paused.length) h += `<p class="hint center">${esc(planTexto(xc, 'solo'))}: ${esc(yJunta(paused.map(co => co.nombre.toLowerCase())))} ${paused.length === 1 ? 'sigue donde lo dejaste' : 'siguen donde los dejaste'}.</p>`;
    else if (paused.length) h += `<button class="paused-row" data-act="courses"><span class="muted">En pausa:</span> ${paused.map(co => `<span class="pz" data-course="${co.id}"><i class="dot hollow"></i>${esc(co.nombre)}</span>`).join('')}<span class="chev" aria-hidden="true">›</span></button>`;
    h += `<p class="hint center">Racha: <strong>${streak()} días</strong> seguidos con al menos 20 minutos. El tiempo se cuenta solo mientras usas cada sección.</p>`;
    return h;
  }

  // ---------------- Aprender: tu ruta ----------------
  function lessonRow(c, l) {
    const done = L(c).lec[l.id], pr = L(c).prog[l.id], busy = GEN.busy === l.id;
    const when = l.nv === 0 ? `${K.dayLabel(planFecha(c, l.dia), today())} · ` : '';
    const sub = l.pend ? (busy ? 'Preparando…' : 'Por preparar' + (l.foco ? ' · ' + l.foco : ''))
      : `${when}${l.min} min · ${l.vocab.length ? l.vocab.length + (l.nv === 0 ? ' frases' : ' tarjetas') : 'repaso, sin frases nuevas'}${done ? ' · hecha' : pr && pr.p && pr.p !== 'aprende' ? ' · a medias' : ''}`;
    return `<li><button class="row${done ? ' done' : ''}${l.pend ? ' pend' : ''}" data-go="leccion" data-param="${esc(l.id)}"><span class="n num">${done ? I.check : l.pend ? I.spark : l.nv === 0 ? l.dia : l.num}</span><span class="row-main"><strong>${esc(l.titulo)}</strong><span class="muted">${esc(clip(sub, 120))}</span></span></button></li>`;
  }
  function readingRow(c, r) {
    const done = L(c).lee[r.id];
    const sub = r.pend ? (GEN.busy === r.id ? 'Preparando…' : 'Lectura por preparar') : `${r.express ? `Lectura · día ${r.dia} · ` : ''}${r.nivel || 'Hecha para ti'}${done ? ' · leída' : ''}`;
    return `<li><button class="row${done ? ' done' : ''}${r.pend ? ' pend' : ''}" data-go="lectura" data-param="${esc(r.id)}"><span class="n num">${done ? I.check : r.pend ? I.spark : (r.gen ? (r.origen === 'propio' ? 'TÚ' : 'IA') : 'L')}</span><span class="row-main"><strong class="t">${esc(r.titulo)}</strong><span class="muted">${esc(sub)}</span></span></button></li>`;
  }
  function vAprender() {
    const c = ui.course, lvs = niveles(c), cu = currentUnit(c);
    const sel = ui.nivel[c] != null ? ui.nivel[c] : (cu ? cu.nv : 1);
    const lv = lvs.find(x => x.n === sel) || lvs[0];
    let h = `<h1 class="page">Aprender ${esc(lower(c))}</h1>`;
    if (!enCurso(c)) h += pausedBanner(c);
    if (lvs.length > 1) h += `<div class="seg wide levels" role="tablist" aria-label="Niveles">${lvs.map(x => `<button role="tab" aria-selected="${x.n === lv.n}" aria-pressed="${x.n === lv.n}" data-act="nivel" data-n="${x.n}">${nivelAbierto(c, x.n) ? '' : I.lock}${esc(x.nombre || 'Nivel ' + x.n)}</button>`).join('')}</div>`;
    h += levelHtml(c, lv, cu);
    const gens = G(c).l;
    h += `<h2>Lecturas hechas para ti</h2>`;
    h += gens.length ? `<ol class="list">${gens.map(r => readingRow(c, Object.assign({ gen: true }, r))).join('')}</ol>` : `<p class="muted">Aún no tienes. Pide una a Claude o trae un texto tuyo.</p>`;
    h += `<div class="card-grid"><div class="card"><p><strong>Una lectura nueva</strong></p><p class="muted small">Claude escribe un texto de tu nivel con las palabras que ya sabes, con traducción palabra por palabra.</p>
      <button class="btn primary" data-act="gen-reading" ${ui.gen.busy ? 'disabled' : ''}>${ui.gen.busy ? 'Escribiendo… (hasta un minuto)' : 'Crear lectura'}</button>${ui.gen.err ? `<p class="err">${esc(ui.gen.err)}</p>` : ''}</div>
      <div class="card"><p><strong>Tu propio texto</strong></p><p class="muted small">Pega un párrafo o haz una foto a una página${c === 'la' ? ' (también impresos antiguos)' : ''}: se convierte en una lectura con cada palabra explicada.</p><button class="btn" data-go="texto">Añadir texto o foto</button></div></div>`;
    return h;
  }
  function levelHtml(c, lv, cu) {
    const s = levelStats(c, lv.n), open = nivelAbierto(c, lv.n), p = pct(s.done, s.total);
    let h = `<section class="level"><div class="level-head"><p class="eyebrow">${esc(lv.nombre || 'Nivel ' + lv.n)}</p><h2>${esc(lv.lema || '')}</h2>`;
    if (s.total) h += `<div class="meter"><div class="meter-top"><span>${s.done} de ${s.total} lecciones${s.rtotal ? ` · ${s.rdone} de ${s.rtotal} lecturas` : ''}</span><span class="num">${p} %</span></div><div class="bar"><i style="width:${p}%"></i></div></div>`;
    if (s.missing && lv.semanas) h += `<p class="hint">${s.missing === lv.semanas.length ? 'Las semanas de este nivel se están preparando.' : `Faltan ${s.missing} semanas por llegar; aparecerán aquí.`}</p>`;
    h += '</div>';
    if (!open) {
      const prev = levelStats(c, lv.n - 1);
      h += `<div class="card locked"><p>${I.lock}<strong>Se abre al completar el 80 % del nivel ${lv.n - 1}.</strong> Llevas el ${pct(prev.done, prev.total)} %.</p><p class="muted small">Si quieres adelantar, puedes abrirlo ya: Claude preparará cada unidad cuando la necesites.</p><button class="btn" data-act="abrir-nivel" data-n="${lv.n}">Abrir ya</button></div>`;
      h += `<ol class="units locked-list">${unitsOf(c, lv.n).map(u => `<li class="unit off"><div class="unit-head static"><span class="unit-n num">${u.un}</span><span class="unit-main"><span class="unit-k">Unidad ${u.un}</span><strong>${esc(u.titulo)}</strong></span></div></li>`).join('')}</ol>`;
      return h + '</section>';
    }
    if (cu && cu.nv === lv.n) {
      const nl = nextLesson(c);
      if (nl && nl.nv === lv.n) h += `<button class="btn primary big wide continuar" data-go="leccion" data-param="${esc(nl.id)}"><span>Continuar<small>${esc(lessonMeta(nl))} · ${esc(clip(nl.titulo, 60))}</small></span>${I.next}</button>`;
      else if (lv.temario) {
        const u = unitsOf(c, lv.n).find(x => x.key === cu.uk), pend = u && u.ready && unitOrder(u).find(x => x.pend && !x.r);
        if (pend) h += `<button class="btn primary big wide continuar" data-go="leccion" data-param="${esc(pend.id)}"><span>Continuar<small>Unidad ${u.un} · ${esc(clip(pend.titulo, 60))}</small></span>${I.next}</button>`;
      }
    }
    h += `<ol class="units">${unitsOf(c, lv.n).map(u => unitHtml(c, u, cu)).join('')}</ol>`;
    return h + '</section>';
  }
  function unitHtml(c, u, cu) {
    const st = unitStats(c, u), isCur = !!(cu && cu.uk === u.key), ok = c + ':' + u.key;
    const open = ui.open[ok] != null ? ui.open[ok] : isCur;
    const thisWeek = u.express ? planOn(c) && planDia(c) >= u.dias[0] && planDia(c) <= u.dias[1] : u.semana && u.nv === 1 && u.semana === curWeek(c) && enCurso(c);
    const label = (u.express ? `Semana ${u.un} · días ${u.dias[0]} a ${u.dias[1]}` : u.semana ? 'Semana ' + u.semana : 'Unidad ' + u.un) + (thisWeek ? ' · esta semana' : '');
    const info = u.ready ? `${st.ld}/${st.lt} lecciones${st.rt ? ` · ${st.rd}/${st.rt} lecturas` : ''}` : (u.gen ? 'Por preparar' : 'Se está preparando');
    let h = `<li class="unit${isCur ? ' cur' : ''}${st.done ? ' done' : ''}${u.ready ? '' : ' off'}" data-u="${u.key}">`;
    h += `<button class="unit-head" data-act="unit" data-u="${u.key}" aria-expanded="${open}"><span class="unit-n num">${st.done ? I.check : u.un}</span><span class="unit-main"><span class="unit-k">${esc(label)}</span><strong>${esc(u.titulo)}</strong><span class="muted small">${esc(info)}</span></span><span class="chev" aria-hidden="true">›</span></button>`;
    if (u.ready) h += `<div class="bar thin"><i style="width:${pct(st.ld + st.rd, st.lt + st.rt)}%"></i></div>`;
    if (open) h += unitBody(c, u);
    return h + '</li>';
  }
  function unitBody(c, u) {
    let h = `<div class="unit-body">`;
    if (u.resumen) h += `<p class="muted small">${esc(u.resumen)}</p>`;
    if (!u.ready) {
      h += u.gen ? genUnitCta(c, u) : `<p class="muted">Esta semana se está preparando. Aparecerá aquí en cuanto esté lista.</p>`;
      return h + '</div>';
    }
    const order = unitOrder(u);
    h += `<ol class="list">${order.map(x => (x.r ? readingRow(c, x) : lessonRow(c, x))).join('')}</ol>`;
    if (u.gen) {
      const pend = order.find(x => x.pend);
      if (pend) {
        const busy = GEN.busy === pend.id, err = GEN.err[pend.id];
        h += busy ? `<div class="genbox inline"><span class="spin" aria-hidden="true"></span><span>Preparando «${esc(clip(pend.titulo, 50))}»… <span class="muted" id="genprog">${esc(GEN.prog)}</span></span></div>`
          : `${err ? `<p class="err small">${esc(err)}</p>` : ''}<button class="btn small" data-act="gen-item" data-id="${esc(pend.id)}" ${GEN.busy || !aiReady() ? 'disabled' : ''}>${I.spark}${err ? 'Reintentar' : 'Preparar la siguiente'}</button>${aiReady() ? '' : ' <span class="muted small">Necesita tu clave de Claude.</span>'}`;
      }
    }
    return h + '</div>';
  }
  function genUnitCta(c, u) {
    const k = 'plan:' + c + ':' + u.key, busy = GEN.busy === k, err = GEN.err[k];
    if (busy) return `<div class="genbox"><span class="spin" aria-hidden="true"></span><p><strong>Preparando el plan de la unidad…</strong></p><p class="muted small">Suele tardar entre 20 y 40 s. <span id="genprog">${esc(GEN.prog)}</span></p></div>`;
    if (!aiReady()) return `<p class="muted">Claude prepara cada unidad de este nivel a tu medida. Necesita tu clave de la API.</p><button class="btn" data-go="ajustes">Añadir clave en Ajustes</button>`;
    return `${err ? `<p class="err small">${esc(err)}</p>` : ''}<p class="muted small">Claude prepara la unidad a tu medida: 6 lecciones y 2 lecturas sobre «${esc(u.tema)}», a partir de lo que ya sabes.</p><button class="btn primary" data-act="gen-plan" data-u="${u.key}" ${GEN.busy ? 'disabled' : ''}>${I.spark}${err ? 'Reintentar' : 'Preparar unidad'}</button>`;
  }

  // ---------------- Lección: Aprende › Vocabulario › Practica › Resumen ----------------
  const PASOS = [['aprende', 'Aprende'], ['vocab', 'Vocabulario'], ['practica', 'Practica'], ['resumen', 'Resumen']];
  const progOf = (c, id) => L(c).prog[id] || null;
  function progSet(c, id, o) {
    const p = L(c).prog;
    p[id] = Object.assign(p[id] || {}, o, { t: Date.now() });
    const keys = Object.keys(p);
    if (keys.length > 60) keys.sort((a, b) => p[a].t - p[b].t).slice(0, keys.length - 60).forEach(k => { delete p[k]; });
    ST.mark(c);
    return p[id];
  }
  const lessonMeta = l => (l.nv === 0 ? `Plan Nochebuena · día ${l.dia}` : l.nv > 1 ? `Nivel ${l.nv} · unidad ${l.un} · lección ${l.num}` : `Semana ${l.semana} · lección ${l.num}`);
  function blockHtml(c, b) {
    if (b.t === 'p') return `<p>${fmt(b.x)}</p>`;
    if (b.t === 'nota') return `<aside class="note">${fmt(b.x)}</aside>`;
    if (b.t === 'ej') return `<ul class="examples">${b.items.map(it => `<li>${sayBtn(c, it[0])}<span><span class="t" lang="${c}">${esc(it[0])}</span>${pronHtml(c, it[0])}<span class="muted">${esc(it[1])}</span>${glosasHtml(c, it[0])}</span></li>`).join('')}</ul>`;
    if (b.t === 'tabla') {
      const aud = b.audio || [];
      return `<div class="tablewrap"><table><thead><tr>${b.cab.map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${b.filas.map(f => `<tr>${f.map((cell, j) => `<td>${aud.indexOf(j) >= 0 ? `<span class="cellsay">${sayBtn(c, cell)}<span class="t" lang="${c}">${esc(cell)}</span></span>${pronHtml(c, cell)}${glosasHtml(c, cell)}` : esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    }
    return '';
  }
  function noLessons(c) {
    const any = allLessons(c).length > 0;
    return backBtn('aprender', 'Aprender') + `<h1 class="page">Lecciones de ${esc(lower(c))}</h1><div class="card center empty"><p class="big">${any ? 'Has hecho todas las lecciones disponibles.' : 'Las lecciones se están preparando.'}</p><p class="muted">${any ? 'Sigue en tu ruta: el nivel siguiente se prepara a tu medida.' : 'Aparecerán aquí en cuanto estén listas. Mientras, puedes crear una lectura con Claude.'}</p><button class="btn primary" data-go="aprender">Ir a tu ruta</button></div>`;
  }
  function vLeccion() {
    const c = ui.course, [id, sub] = splitParam(ui.param);
    let l = id ? lessonById(c, id) : null;
    if (!l && id && GEN_RE.test(id)) return vPreparar(c, id);
    if (!l) { l = nextLesson(c); if (l) ui.param = l.id; }
    if (!l) return noLessons(c);
    if (sub === 'todo') return vLeccionTodo(c, l);
    ui.flow = true;
    const rs = sub === 'repaso' ? PLY['R:' + l.id] : null;
    if (rs && !rs.done) {
      ui.ply = rs;
      const p = playerParts(rs);
      return lessonHead(c, l) + stepper(c, l, 'practica') + `<section class="paso" data-key="p-repaso-${esc(l.id)}"><p class="muted small">Lo que te costó, otra vez.</p>${p.body}</section>` + p.bar;
    }
    const pr = progOf(c, l.id) || {}, done = !!L(c).lec[l.id];
    let paso = PASOS.some(p => p[0] === sub) ? sub : (pr.p || 'aprende');
    if (paso === 'resumen' && !pr.res && !done) paso = 'practica';
    if (pr.p !== paso) progSet(c, l.id, { p: paso });
    let body = '', bar = '';
    if (paso === 'aprende') {
      body = `<section class="paso" data-key="p-aprende-${esc(l.id)}"><p class="lead">${fmt(l.intro)}</p>${(l.bloques || []).map(b => blockHtml(c, b)).join('')}</section>`;
      bar = actbar(`<div class="actbar-btns"><button class="btn primary big" id="main-act" data-act="paso" data-p="vocab">Seguir: vocabulario${I.next}</button></div>`);
    } else if (paso === 'vocab') {
      const on = VOC.on && VOC.id === l.id;
      body = !l.vocab.length ? `<section class="paso" data-key="p-vocab-${esc(l.id)}"><div class="card center empty"><p>Esta lección no añade palabras nuevas: trabaja con las que ya conoces.</p></div></section>`
        : `<section class="paso" data-key="p-vocab-${esc(l.id)}"><p class="muted">${l.vocab.length} palabras y frases. Toca cada una para oírla y repítela en voz alta${pronOn(c) ? ' (debajo, cómo suena: la sílaba en MAYÚSCULAS es la fuerte)' : ''}.${l.vocab.some(v => v[2] === 'entender') ? ' Las marcadas «para entender» te las dirán a ti: basta con reconocerlas.' : ''}</p><ul class="vgrid">${l.vocab.map((v, i) => `<li><button class="vcard${on && VOC.i === i ? ' playing' : ''}" data-act="voc-say" data-i="${i}"><span class="vt t" lang="${c}">${esc(v[0])}</span>${pronHtml(c, v[0], 'vp')}<span class="ve">${esc(v[1])}${v[2] === 'entender' ? ' <span class="tag-rec">para entender</span>' : ''}</span>${glosasHtml(c, v[0])}<span class="vi" aria-hidden="true">${I.play}</span></button></li>`).join('')}</ul></section>`;
      bar = actbar(`<div class="actbar-btns">${l.vocab.length ? `<button class="btn${on ? ' danger' : ''}" data-act="${on ? 'voc-stop' : 'voc-all'}">${on ? I.stop + 'Parar' : I.play + 'Escuchar todo'}</button>` : ''}<button class="btn primary big" id="main-act" data-act="paso" data-p="practica">Seguir: practicar${I.next}</button></div>`);
    } else if (paso === 'practica') {
      const s = lessonSession(c, l);
      if (!s.items.length) {
        body = `<section class="paso" data-key="p-practica-${esc(l.id)}"><div class="card center empty"><p>Esta lección no tiene ejercicios.</p></div></section>`;
        bar = actbar(`<div class="actbar-btns"><button class="btn primary big" id="main-act" data-act="lesson-finish">Terminar la lección${I.next}</button></div>`);
      } else {
        ui.ply = s;
        const p = playerParts(s);
        body = `<section class="paso" data-key="p-practica-${esc(l.id)}">${p.body}</section>`; bar = p.bar;
      }
    } else {
      body = resumenHtml(c, l); bar = resumenBar(c, l);
    }
    return lessonHead(c, l) + stepper(c, l, paso) + body + bar;
  }
  function lessonHead(c, l) {
    const done = !!L(c).lec[l.id];
    return `<header class="flowhead"><button class="icon-btn close" data-act="close" data-to="aprender" aria-label="Cerrar la lección">${I.close}</button><div class="fh-main"><p class="eyebrow">${esc(lessonMeta(l))}${done ? ' · hecha' : ''}</p><h1 class="fh-title">${esc(l.titulo)}</h1></div><button class="btn small ghost" data-go="leccion" data-param="${esc(l.id)}/todo">Ver todo</button>${silentBtn()}</header>`;
  }
  function stepper(c, l, paso) {
    const pr = progOf(c, l.id) || {}, done = !!L(c).lec[l.id], idx = PASOS.findIndex(p => p[0] === paso);
    return `<nav class="stepper" aria-label="Pasos de la lección">${PASOS.map((p, i) => {
      const can = p[0] !== 'resumen' || !!pr.res || done;
      const cls = i === idx ? 'on' : (i < idx ? 'past' : '');
      return `<button class="step ${cls}" data-act="paso" data-p="${p[0]}" ${can ? '' : 'disabled'}${i === idx ? ' aria-current="step"' : ''}><span class="step-n num">${i < idx ? I.check : i + 1}</span><span class="step-l">${p[1]}</span></button>`;
    }).join('')}</nav>`;
  }
  // Lo que no salió a la primera en la lección (fallos y «No lo sé»), como ejercicios: para enseñarlo y repasarlo.
  function costoDe(c, l) {
    const res = (progOf(c, l.id) || {}).res;
    return res && Array.isArray(res.mal) ? res.mal.map(i => (l.ejercicios || [])[i] && lessonItem(l, l.ejercicios[i], i, c)).filter(Boolean) : [];
  }
  // Lo que te ha costado: la pregunta y la respuesta; la frase en el idioma, con su audio, cómo suena, qué significa (si
  // la pregunta no lo dice) y palabra a palabra.
  function costoHtml(c, items) {
    return `<ul class="corr costo">${items.map(it => {
      const ans = answerOf(it), tgt = answerIsTarget(it), t = tgt ? ans : audioOf(it), visto = it.t === 'decir' || it.t === 'orden';
      const es = !t ? '' : visto ? '' : (it.es || sentidoDe(c, t));
      return `<li><span class="muted small">${esc(it.t === 'oir' ? 'De oído' : clip(questionText(it), 110))}</span>${tgt ? '' : `<span class="ok">${esc(ans)}</span>`}`
        + (t ? `<span class="costo-t">${sayBtn(c, t)}<span class="ok t" lang="${c}">${esc(t)}</span></span>${pronHtml(c, t)}${es && (tgt || K.normSentence(es) !== K.normSentence(ans)) ? `<span class="muted small">«${esc(es)}»</span>` : ''}${glosasHtml(c, t)}` : '') + '</li>';
    }).join('')}</ul>`;
  }
  function resumenHtml(c, l) {
    const pr = progOf(c, l.id) || {}, res = pr.res, nl = nextLesson(c), mal = costoDe(c, l);
    let h = `<section class="paso resumen" data-key="p-resumen-${esc(l.id)}"><div class="card center done-card"><span class="done-badge">${I.check}</span><h2>Lección terminada</h2>`;
    if (res && res.n) h += `<p class="score num">${res.ok} de ${res.n}</p><p class="muted">ejercicios bien a la primera${res.ok === res.n ? '. ¡Perfecto!' : mal.length ? '' : '. Los fallos han vuelto hasta salir bien.'}</p>`;
    h += '</div>';
    if (mal.length) {
      const rep = res.rep;
      h += `<h2>Lo que te ha costado</h2><p class="muted small">${rep ? `Ya lo has repasado: ${rep.ok} de ${rep.n} bien a la primera.${rep.ok < rep.n ? ' Lo que no, sigue en Tus errores.' : ''}` : 'Míralo con calma: cómo suena y qué es cada palabra. Después, repásalo antes de pasar a la siguiente.'}</p>` + costoHtml(c, mal);
    }
    if (l.vocab.length) h += `<h2>${l.vocab.length} tarjetas a tu repaso</h2><p class="muted small">Salen en Tarjetas desde hoy, con un máximo de ${nuevasDia(c)} nuevas al día.</p><ul class="mini-cards">${l.vocab.map(v => `<li><span class="t" lang="${c}">${esc(v[0])}</span><span class="muted">${esc(v[1])}</span></li>`).join('')}</ul>`;
    if (nl) h += `<p class="next-up"><span class="muted small">A continuación</span><strong>${esc(nl.titulo)}</strong><span class="muted small">${esc(lessonMeta(nl))}</span></p>`;
    h += `<div class="row-btns">${mal.length && (pr.res || {}).rep ? `<button class="btn ghost" data-act="lesson-rep">Repasarlo otra vez</button>` : ''}<button class="btn ghost" data-act="ply-reset">Repetir los ejercicios</button><button class="btn ghost" data-go="leccion" data-param="${esc(l.id)}/todo">Ver la lección entera</button></div></section>`;
    return h;
  }
  // Con algo que no salió a la primera, lo primero es repasarlo; la siguiente lección queda al lado.
  function resumenBar(c, l) {
    const nl = nextLesson(c), res = (progOf(c, l.id) || {}).res || {}, n = costoDe(c, l).length;
    if (n && !res.rep) return actbar(`<div class="actbar-btns">${nl ? `<button class="btn" data-go="leccion" data-param="${esc(nl.id)}" data-replace="1">Siguiente lección</button>` : `<button class="btn" data-go="aprender" data-replace="1">Volver a la ruta</button>`}<button class="btn primary big" id="main-act" data-act="lesson-rep">Repasar ${n === 1 ? 'lo que te costó' : `esas ${n}`}${I.next}</button></div>`);
    return actbar(`<div class="actbar-btns"><button class="btn" data-go="aprender" data-replace="1">Volver a la ruta</button>${nl ? `<button class="btn primary big" id="main-act" data-go="leccion" data-param="${esc(nl.id)}" data-replace="1">Siguiente lección${I.next}</button>` : ''}</div>`);
  }
  function vLeccionTodo(c, l) {
    const done = L(c).lec[l.id];
    const left = `<p class="lead">${fmt(l.intro)}</p>${(l.bloques || []).map(b => blockHtml(c, b)).join('')}`;
    const right = `<h2>Vocabulario</h2><ul class="vocab">${l.vocab.map(v => `<li>${sayBtn(c, v[0])}<span class="vt2"><span class="t" lang="${c}">${esc(v[0])}</span>${pronHtml(c, v[0])}${glosasHtml(c, v[0])}</span><span class="muted">${esc(v[1])}</span></li>`).join('')}</ul>
      <h2>Ejercicios</h2>${(l.ejercicios || []).map((e, i) => inlineEx(c, l.id + '#' + i, lessonItem(l, e, i, c))).join('')}
      <div class="endbar">${done ? `<p class="hint">Lección terminada el ${esc(done)}. Sus tarjetas ya están en tu repaso.</p>` : `<button class="btn primary wide" data-act="lesson-done" data-id="${esc(l.id)}">Marcar como hecha y añadir ${l.vocab.length} tarjetas</button>`}</div>`;
    return `${backBtn('leccion', 'Lección paso a paso', l.id)}<p class="eyebrow">${esc(lessonMeta(l))} · ${l.min} min</p><h1 class="page">${esc(l.titulo)}</h1><div class="two lesson"><div class="col-main">${left}</div><div class="col-side">${right}</div></div>`;
  }
  // Vocabulario: escuchar todo, con pausa para repetir
  const VOC = { on: false, id: null, i: 0, timer: null };
  function vocPlay(c, l) {
    vocStop();
    VOC.on = true; VOC.id = l.id; VOC.i = 0;
    const step = () => {
      if (!VOC.on) return;
      if (VOC.i >= l.vocab.length) { VOC.on = false; render(); return; }
      vocMark();
      say(c, l.vocab[VOC.i][0], { onend: () => { if (!VOC.on) return; VOC.timer = setTimeout(() => { VOC.i++; step(); }, Math.max(1400, (P().ajustes.pausa || 4) * 550)); } });
    };
    render(); step();
  }
  function vocMark() { $$('.vcard').forEach(b => b.classList.toggle('playing', VOC.on && Number(b.dataset.i) === VOC.i)); }
  function vocStop() { if (!VOC.on) return; VOC.on = false; clearTimeout(VOC.timer); VO.TTS.stop(); vocMark(); }

  // ---------------- Reproductor de ejercicios ----------------
  // Un ejercicio cada vez; los fallos vuelven al final hasta que salen bien. Sesiones: lección (se guarda
  // en <c>.prog), mezcla (ejercicios variados) y errores. Los ejercicios sueltos (Ver todo, lecturas) usan las mismas piezas.
  const PLY = {};
  // t0: cuándo salió el ejercicio, para saber cuánto tardas en contestarlo (0 = no se cuenta: la app se fue al fondo).
  const freshSt = () => ({ pick: null, built: [], res: null, heard: null, score: null, err: '', listening: false, reveal: false, typed: '', wrote: false, exact: false, dudoso: false, auto: false, yo: false, t0: Date.now() });
  // Ejercicio de una lección como pieza del reproductor. Si la respuesta de un «mc» está en el idioma
  // (sale en las tarjetas o los ejemplos de la lección), sus opciones se muestran en serif y se pueden oír.
  // En un idioma con palabra a palabra (el polaco), también si sale en otra lección o en el plan; y si la respuesta es
  // en español pero la pregunta cita una frase en el idioma («Jak się masz?» significa:), esa frase es la que suena
  // y se enseña con la respuesta.
  function lessonItem(l, e, i, c) {
    const it = Object.assign({ k: 'ex:' + l.id + '#' + i, seed: K.hash(l.id).length + i * 7 + 3 }, e);
    if (e.t === 'mc' && Array.isArray(e.ops) && e.ops[e.ok]) {
      const forms = new Set(), amplio = !!(c && CONTENT[c] && CONTENT[c].palabras);
      (l.vocab || []).forEach(v => forms.add(K.normSentence(v[0])));
      (l.bloques || []).forEach(b => { if (b.t === 'ej') b.items.forEach(x => forms.add(K.normSentence(x[0]))); if (b.t === 'tabla') b.filas.forEach(f => (b.audio || []).forEach(j => forms.add(K.normSentence(f[j] || '')))); });
      const enIdioma = t => { const k = K.normSentence(t); return !!k && (forms.has(k) || (amplio && (!!sentidoDe(c, t) || !!glosasDe(c, t)))); };
      if (enIdioma(e.ops[e.ok])) { it.opsT = true; it.say = e.ops[e.ok]; }
      else if (amplio) { const cita = (String(e.q || '').match(/«[^»]+»/g) || []).map(x => x.slice(1, -1)).find(enIdioma); if (cita) it.say = cita; }
    }
    return it;
  }
  const curItem = s => s.items[s.q[s.i]];
  function plyNew(key, c, items, o) {
    const s = { key, c, items, q: items.map((_, i) => i), i: 0, r: {}, fin: {}, sk: {}, pv: {}, done: false, mode: o.mode, lid: o.lid || '', t0: Date.now(), st: freshSt() };
    const sv = o.saved;
    if (sv && Array.isArray(sv.q)) {
      s.q = sv.q.filter(i => i >= 0 && i < items.length);
      if (!s.q.length) s.q = items.map((_, i) => i);
      s.i = clamp(sv.i || 0, 0, s.q.length);
      s.r = sv.r || {}; s.fin = sv.fin || {}; s.sk = sv.sk || {}; s.pv = sv.pv || {};
    }
    return s;
  }
  function lessonSession(c, l) {
    const key = 'L:' + l.id;
    if (!PLY[key]) {
      const items = (l.ejercicios || []).map((e, i) => lessonItem(l, e, i, c));
      const pr = progOf(c, l.id);
      PLY[key] = plyNew(key, c, items, { mode: 'leccion', lid: l.id, saved: pr && pr.pl });
      if (PLY[key].i >= PLY[key].q.length) PLY[key] = plyNew(key, c, items, { mode: 'leccion', lid: l.id });
    }
    return PLY[key];
  }
  function plySave(s) { if (s.mode === 'leccion') progSet(s.c, s.lid, { p: 'practica', pl: { q: s.q, i: s.i, r: s.r, fin: s.fin, sk: s.sk, pv: s.pv } }); }
  // Cuántos bien a la primera, de cuántos; mal: los que no salieron a la primera (fallos y «no lo sé»), para repasarlos.
  function plyScore(s) {
    let n = 0, ok = 0; const mal = [];
    for (const k of Object.keys(s.r)) { if (s.items[k] && s.items[k].escalon) continue; if (s.r[k] >= 0) n++; if (s.r[k] === 1) ok++; else if (s.r[k] === 0) mal.push(Number(k)); }
    return { n, ok, mal: mal.sort((a, b) => a - b) };
  }
  // En Consolidar y en el ensayo, lo que no sale vuelve a los pocos ejercicios; en lo demás, al final.
  const vuelvePronto = s => !!s && (s.mode === 'consolidar' || s.mode === 'ensayo');
  function plyAnswered(s, ok, pista) {
    const idx = s.q[s.i], first = s.r[idx] == null;
    if (first) s.r[idx] = ok ? 1 : 0;
    // Si solo faltan palabras, ya tienen su propio hueco. Evita repetir la frase entera.
    if (s.st.soloPalabras) { s.fin[idx] = 1; return first; }
    if (ok && pista) s.st.vuelvePista = plyVuelvePista(s, idx);
    if (ok && !s.st.vuelvePista) s.fin[idx] = 1; else if (!ok) plyVuelve(s, idx);
    plySave(s);
    return first;
  }
  // Te ha salido, pero con pista: aún no te sale solo. Vuelve una vez, sin pista: a los pocos ejercicios en Consolidar y
  // al final en lo demás. Si esa vez también pides pista, ya no vuelve más (queda en Tus errores).
  function plyVuelvePista(s, idx) {
    const pv = s.pv || (s.pv = {});
    if (pv[idx]) return false;
    pv[idx] = 1;
    if (vuelvePronto(s)) s.q.splice(Math.min(s.i + 4, s.q.length), 0, idx); else s.q.push(idx);
    return true;
  }
  // Lo que no sale vuelve: al final de la sesión; en Consolidar, a los pocos ejercicios. Si era una frase de tres
  // palabras o más que no te salía, primero la ordenas con sus palabras y después la vuelves a decir.
  function plyVuelve(s, idx) {
    if (!vuelvePronto(s)) { s.q.push(idx); return; }
    const it = s.items[idx];
    if (it && it.t === 'decir' && !it.ctx && K.words(it.x).length >= 3) {
      s.items.push({ t: 'orden', k: '', es: it.es, x: String(it.x).replace(/\s+/g, ' ').trim(), escalon: true, seed: (it.seed || 7) + 3 });
      s.q.splice(Math.min(s.i + 2, s.q.length), 0, s.items.length - 1);
      s.q.splice(Math.min(s.i + 5, s.q.length), 0, idx);
    } else s.q.splice(Math.min(s.i + 4, s.q.length), 0, idx);
  }
  function plySkipMark(s) { const idx = s.q[s.i]; s.fin[idx] = 1; if (s.r[idx] == null) s.r[idx] = -1; plySave(s); }
  // «No lo sé» (en «Dilo»): enseña cómo se dice y lo vuelve a poner una vez al final. Cuenta como no sabido: no sale bien
  // a la primera, va al resumen con lo que te costó y queda en Tus errores. Si vuelve y tampoco, ya no vuelve más.
  function plyNoLoSe(s) {
    const st = s.st, it = curItem(s);
    if (!it || st.res) return;
    const idx = s.q[s.i], first = s.r[idx] == null, sk = s.sk || (s.sk = {});
    if (first) s.r[idx] = 0;
    sk[idx] = (sk[idx] || 0) + 1;
    st.res = 'skip'; st.nolose = true; st.vuelve = sk[idx] === 1;
    if (st.vuelve) plyVuelve(s, idx); else s.fin[idx] = 1;
    if (it.tipo === 'bus') notaBuscada(s.c, it, false);
    if (it.tipo === 'ref') notaRefuerzo(it, false);
    plySave(s);
    const c = s.c, tipo = tipoOf(it);
    logEx(c, false, tipo);
    noteFallo(c, it, false, s.mode, first, '', true);
    logHist(c, Object.assign({ k: it.k || '', ty: tipo, ok: 0, s: s.mode, q: clip(questionText(it), 80), a: clip(answerOf(it), 80), ns: 1 }, st.pista ? { pi: 1 } : {}, tardaste(st.t0)));
    render();
    const au = audioOf(it);
    if (au && P().ajustes.autoAudio) say(c, au);
    focusMain();
  }
  function plyNext(s) {
    VO.STT.stop();
    s.i++; s.st = freshSt();
    if (s.i >= s.q.length) { plyFinish(s); render({ top: true }); return; }
    plySave(s);
    render();
    const pl = $('.player');
    if (pl && pl.getBoundingClientRect().top < 0) pl.scrollIntoView({ block: 'start' });
    autoPlay(s); focusMain();
  }
  function plyFinish(s) {
    s.done = true;
    if (s.vuelta) {
      const sc = plyScore(s), pr = progOf(s.c, s.vuelta) || {};
      progSet(s.c, s.vuelta, { p: 'resumen', res: Object.assign({}, pr.res, { rep: { n: sc.n, ok: sc.ok } }) });
      delete PLY[s.key];
      setHashQuiet('#leccion/' + encodeURIComponent(s.vuelta) + '/resumen');
      ui.param = s.vuelta + '/resumen';
      return;
    }
    if (s.mode !== 'leccion') return;
    const c = s.c, l = lessonById(c, s.lid);
    progSet(c, s.lid, { p: 'resumen', res: plyScore(s), pl: null });
    delete PLY[s.key];
    if (l && !L(c).lec[l.id]) { L(c).lec[l.id] = todayStr(); ST.mark(c); commitAct(); ses = null; }
    setHashQuiet('#leccion/' + encodeURIComponent(s.lid) + '/resumen');
    ui.param = s.lid + '/resumen';
    if (l) prefetch(c, l);
  }
  function autoPlay(s) {
    const it = s && !s.done && curItem(s);
    if (!it) return;
    if (it.t === 'oir') say(s.c, it.x);
    else if ((it.tipo === 'sig' || it.tipo === 'entender') && it.say && P().ajustes.autoAudio) say(s.c, it.say);
    else if (it.tipo === 'contesta' && it.cq && P().ajustes.autoAudio) say(s.c, it.cq[0]);
  }
  function focusMain() { const b = $('#main-act'); if (b && document.activeElement !== b) { try { b.focus({ preventScroll: true }); } catch (e) { /* nada */ } } }
  function answerOf(it) { if (it.t === 'mc' || it.t === 'oir') return it.ops[it.ok]; return it.x || ''; }
  const answerIsTarget = it => it.t !== 'mc' || !!it.opsT;
  function audioOf(it) { if (it.t === 'mc') return it.say || (it.opsT ? it.ops[it.ok] : ''); return it.x || ''; }
  function questionText(it) {
    if (it.tipo === 'ref') return it.ctx;
    if (it.tipo === 'contesta') return it.cq ? it.cq[0] : '';
    if (it.t === 'mc') return it.show != null ? (it.showEs ? '«' + it.show + '»' : it.show) : String(it.q || '').replace(/\*/g, '');
    if (it.t === 'oir') return 'Escucha: ' + it.x;
    if (it.t === 'hueco') return it.x.split(' ').map((tk, i) => (i === it.w ? tk.replace(WORD_RE, '___') : tk)).join(' ');
    return it.es || it.x || '';
  }
  function playerParts(s) {
    const total = s.items.length, fin = Object.keys(s.fin).length, it = curItem(s);
    const body = `<div class="player"><div class="ply-top"><div class="bar ply-bar" role="progressbar" aria-label="Ejercicios hechos" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${fin}"><i style="width:${pct(fin, total)}%"></i></div><span class="num small muted">${fin}/${total}</span></div><div class="item" data-key="it-${esc(s.key)}-${s.i}">${itemHtml(s.c, it, s.st, 'P', s.i)}</div></div>`;
    return { body, bar: plyBar(s) };
  }
  function blankTok(tk, it, st) {
    const m = /^([^\p{L}]*)([\p{L}\p{M}'’-]+)(.*)$/u.exec(tk) || [tk, '', tk, ''];
    const fill = st.res ? `<span class="blank ${st.res === 'ok' ? 'ok' : 'bad'}">${esc(it.ops[st.pick])}</span>${st.res === 'bad' ? ` <span class="blank ok">${esc(it.ops[it.ok])}</span>` : ''}` : '<span class="blank" aria-label="hueco">&nbsp;</span>';
    return esc(m[1]) + fill + esc(m[3]);
  }
  // El texto de la lectura de una pregunta de comprensión, cuando la pregunta sale fuera de ella (Ejercicios variados,
  // Tus errores): sin él no se puede contestar. Abierto; la traducción, plegada.
  function lectCtx(c, r) {
    const br = x => esc(x).replace(/\n/g, '<br>');
    return `<details class="lect-ctx" open><summary>Del texto «${esc(r.titulo)}»</summary><div class="reading t" lang="${c}">${br(r.texto)}</div>${r.traduccion ? `<details class="lect-tr"><summary>Ver la traducción</summary><p>${br(r.traduccion)}</p></details>` : ''}</details>`;
  }
  function itemHtml(c, it, st, k, salt) {
    const lg = `lang="${c}"`, ans = !!st.res, ke = esc(k), seed = (it.seed || 7) + (salt || 0) * 31;
    const opts = (ops, target) => {
      const order = K.shuffle(ops.map((_, j) => j), seed);
      return `<div class="opts${target ? ' t' : ''}">${order.map((j, n) => {
        let cls = 'opt', mark = `<span class="key" aria-hidden="true">${n + 1}</span>`;
        if (ans) {
          if (j === it.ok) { cls += ' ok'; mark = `<span class="key">${I.check}</span>`; }
          else if (j === st.pick) { cls += ' bad'; mark = `<span class="key">${I.cross}</span>`; }
          else cls += ' dim';
        }
        return `<button class="${cls}" data-act="ex-pick" data-k="${ke}" data-j="${j}" data-n="${n + 1}"${target ? ' ' + lg : ''} aria-disabled="${ans}">${mark}<span class="ol">${esc(ops[j])}</span></button>`;
      }).join('')}</div>`;
    };
    if (it.t === 'mc') {
      const lect = it.lect ? readingById(c, it.lect) : null;
      let h = `<p class="itype">${lect ? 'Lectura' : it.tipo === 'entender' ? esc(it.de) + ' te ' + (it.preg ? 'pregunta' : 'dice') : it.tipo === 'sig' ? 'Significado' : it.tipo === 'inv' ? 'Al revés' : it.tipo === 'corr' ? 'Corrige' : it.tipo === 'piezas' ? 'Piezas' : 'Elige'}</p>`;
      if (lect) h += lectCtx(c, lect);
      if (it.tipo === 'entender') h += oidoHtml(c, it.show, '', `vt-${it.k}-${salt || 0}-${ans ? 1 : 0}`, ans, 'Ver el texto');
      else if (it.show != null) h += `<div class="show">${it.showEs ? `<span class="show-es">«${esc(it.show)}»</span>` : `<span class="show-t t" ${lg}>${esc(it.show)}</span>${it.say ? sayBtn(c, it.say, 'Escuchar') : ''}`}</div>`;
      return h + `<p class="q">${fmt(it.q)}</p>` + opts(it.ops, !!it.opsT);
    }
    if (it.t === 'oir' && silent() && !ans) return `<p class="itype">Escucha</p><p class="q">Ejercicio de oído</p><p class="muted">En modo silencio se salta sin contar como fallo. Volverá en los ejercicios variados cuando tengas sonido.</p>`;
    if (it.t === 'oir') return `<p class="itype">Escucha</p><div class="listen">${sayBtn(c, it.x, 'Escuchar', false, 'big')}<button class="btn small ghost" data-act="slow" data-text="${esc(it.x)}">Más despacio</button></div><p class="q">¿Qué has oído?</p>${opts(it.ops, true)}`;
    if (it.t === 'hueco') {
      const shown = it.x.split(' ').map((tk, i) => (i === it.w ? blankTok(tk, it, st) : esc(tk))).join(' ');
      return `<p class="itype">Completa</p><p class="cloze t" ${lg}>${shown}</p>${it.es ? `<p class="muted cloze-es">«${esc(it.es)}»</p>` : ''}${opts(it.ops, true)}`;
    }
    if (it.t === 'orden') {
      const toks = it.x.split(' '), pool = K.shuffle(toks.map((_, j) => j), K.hash(it.x).length + 7 + (salt || 0)), used = new Set(st.built);
      const tone = ans ? (st.res === 'ok' ? ' ok' : ' bad') : '';
      return `<p class="itype">Ordena</p>${it.escalon ? '<p class="small muted escalon">No te ha salido: primero ordénala, y enseguida la vuelves a decir.</p>' : ''}<p class="q">«${esc(it.es)}»</p>${c === 'la' || c === 'grc' ? '<p class="small muted">Como en el original.</p>' : ''}<div class="built t${tone}" ${lg} aria-live="polite">${st.built.map((j, n) => `<button class="chip on" data-act="ex-unbuild" data-k="${ke}" data-n="${n}" aria-disabled="${ans}">${esc(toks[j])}</button>`).join('') || '<span class="muted ph">Toca las palabras en orden</span>'}</div>
        <div class="pool t" ${lg}>${pool.map(j => `<button class="chip" data-act="ex-build" data-k="${ke}" data-j="${j}" ${used.has(j) || ans ? 'disabled' : ''}>${esc(toks[j])}</button>`).join('')}</div>`;
    }
    if (it.t === 'decir') {
      const w = !ans && writeMode(c) ? `<form class="write" data-write="${ke}"><input type="text" class="t" lang="${c}" data-typed="${ke}" value="${esc(st.typed || '')}" placeholder="Escríbelo en ${esc(lower(c))}" aria-label="Tu respuesta en ${esc(lower(c))}" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" enterkeyhint="done"></form>` : '';
      // la pista: la primera letra de cada palabra y una raya por cada letra que falta (no cuenta como a la primera)
      const pista = ans || st.reveal ? '' : st.pista ? `<p class="pista t" lang="${c}" aria-label="Pista: ${esc(K.words(it.x).length)} palabras">${esc(pistaDe(it.x))}</p>` : `<button class="btn small ghost pista-btn" data-act="ex-pista" data-k="${ke}">${I.spark}Una pista</button>`;
      if (it.tipo === 'contesta') {
        // lo que te dicen, y qué le contestas: primero lo eliges en español; luego lo dices en el idioma
        const cq = it.cq, ctx = `<div class="resp-q ct-q"><p class="small muted">${esc(it.de)} te ${it.preg ? 'pregunta' : 'dice'}:</p>${oidoHtml(c, cq[0], cq[1], `vt-${it.k}-${salt || 0}-${ans ? 1 : 0}`, ans, 'Ver lo que te ha dicho')}</div>`;
        if (!it.x) return `<p class="itype">Contesta</p>${ctx}<p class="q">¿Qué le contestas?</p><div class="opts">${it.r.map((r, j) => `<button class="opt" data-act="ct-elige" data-k="${ke}" data-j="${j}" data-n="${j + 1}"><span class="key" aria-hidden="true">${j + 1}</span><span class="ol">${esc(r.es)}</span></button>`).join('')}</div>`;
        return `<p class="itype">Contesta</p>${ctx}<p class="q">${writeMode(c) ? 'Escríbelo' : 'Dilo'} en ${esc(lower(c))}:</p><p class="show-es big-es">«${esc(it.es)}»</p>` + pista + w;
      }
      if (it.tipo === 'bus' || it.tipo === 'ref') {
        const hueco = it.ctx ? `<p class="cloze t" ${lg}>${esc(it.ctx).replace(/___/g, '<span class="blank" aria-label="hueco">&nbsp;</span>')}</p>${it.ctxEs ? `<p class="muted cloze-es">«${esc(it.ctxEs)}»</p>` : ''}` : '';
        return `<p class="itype">${it.tipo === 'ref' ? 'Solo una palabra' : 'Palabra que buscaste'}</p><p class="q">${it.ctx ? `¿Qué palabra falta?${it.es ? ` Significa «${esc(it.es)}».` : ''}` : `${writeMode(c) ? 'Escríbela' : 'Dila'} en ${esc(lower(c))}: «${esc(it.es)}»`}</p>${hueco}` + pista + w;
      }
      // del ensayo de la cena: el momento de la noche y lo que quieres decir
      if (it.ensayo) return `<p class="itype">${esc(it.ensayo)}</p>${it.momento ? `<p class="momento">${esc(it.momento)}</p>` : ''}<p class="q">${writeMode(c) ? 'Escríbelo' : 'Dilo'} en ${esc(lower(c))}:</p><p class="show-es big-es">«${esc(it.es)}»</p>` + pista + w;
      return `<p class="itype">Dilo</p><p class="q">${writeMode(c) ? 'Escríbelo' : 'Dilo'} en ${esc(lower(c))}:</p><p class="show-es big-es">«${esc(it.es)}»</p>` + pista + w;
    }
    return '';
  }
  // Lo que te dicen, de oído, como allí: el audio y, plegado, el texto (y lo que significa). Al contestar, se abre. En
  // modo silencio no se puede oír: el texto, a la vista.
  function oidoHtml(c, t, es, key, abierto, ver) {
    const txt = `<p class="ver-t"><span class="t" lang="${c}">${esc(t)}</span></p>${pronHtml(c, t)}${es ? `<p class="muted small">«${esc(es)}»</p>` : ''}${glosasHtml(c, t)}`;
    if (silent()) return `<div class="ver-texto silencio">${txt}</div>`;
    return `<div class="listen">${sayBtn(c, t, 'Escuchar', false, 'big')}<button class="btn small ghost" data-act="slow" data-text="${esc(t)}">Más despacio</button></div><details class="ver-texto" data-keep data-key="${esc(key)}"${abierto ? ' open' : ''}><summary>${esc(ver)}</summary>${txt}</details>`;
  }
  // «Nie wiem, jak to powiedzieć.» → «N__ w___, j__ t_ p_________.»
  const pistaDe = t => String(t).split(' ').map(tk => tk.replace(/([\p{L}])([\p{L}\p{M}'’-]*)/u, (m, a, b) => a + '_'.repeat(Array.from(b).length))).join(' ');
  // Lo que sale al contestar. La frase en el idioma va siempre entera: con su audio, cómo suena, lo que significa (si la
  // pregunta no lo dice ya) y palabra a palabra; también al acertar, para que se quede. Si la respuesta es en español,
  // debajo va la frase en el idioma de la que se pregunta.
  function feedbackHtml(c, it, st, salt, inPlayer) {
    const h = feedbackBase(c, it, st, salt, inPlayer);
    return it.tipo === 'contesta' && it.x ? h + respExtra(c, it) : h;
  }
  function feedbackBase(c, it, st, salt, inPlayer) {
    const au = audioOf(it), ans = answerOf(it), tgt = answerIsTarget(it);
    const frase = txt => {
      const es = it.es ? '' : sentidoDe(c, txt);
      return `<p class="fb-ans"><span class="t" lang="${c}">${esc(txt)}</span>${sayBtn(c, txt, 'Escuchar')}</p>` + pronHtml(c, txt, 'fb-pron') + dictHtml(c, txt) + (es && K.normSentence(es) !== K.normSentence(ans) ? `<p class="fb-es">«${esc(es)}»</p>` : '') + glosasHtml(c, txt) + porqueHtml(c, txt);
    };
    const pzNota = it.tipo === 'piezas' && it.nota ? `<p class="fb-nota">${fmt(it.nota)}</p>` : '';
    const enFrase = (it.tipo === 'bus' || it.tipo === 'ref') && it.ff ? `<div class="fb-frase">${it.tipo === 'ref' ? '<p class="small muted">Ahora di la frase entera en voz alta.</p>' : ''}<p class="fb-ans"><span class="t" lang="${c}">${esc(it.ff)}</span>${sayBtn(c, it.ff, 'Escuchar la frase')}</p>${it.ctxEs ? `<p class="fb-es">«${esc(it.ctxEs)}»</p>` : ''}${glosasHtml(c, it.ff)}</div>` : '';
    const line = (txt, isT) => (isT ? frase(txt) + (enFrase && txt === it.x ? enFrase : '') : `<p class="fb-ans"><span>${esc(txt)}</span></p>` + (au && K.normSentence(au) !== K.normSentence(txt) ? frase(au) : ''));
    const otraVez = st.soloPalabras ? '' : it.tipo === 'ref' && inPlayer ? '<p class="small muted">Volverás a practicar esta palabra.</p>' : inPlayer ? `<p class="small muted">${vuelvePronto(ui.ply) ? 'Te lo vuelvo a poner enseguida.' : 'Te lo vuelvo a poner al final.'}</p>` : '';
    // bien, pero con pista: no cuenta como sabido; vuelve sin pista (una vez) y queda en Tus errores
    const conPista = st.res === 'ok' && st.pista ? `<p class="small pista-nota">Con pista no cuenta como sabido: ${inPlayer && st.vuelvePista ? (vuelvePronto(ui.ply) ? 'te lo vuelvo a poner enseguida, sin pista.' : 'te lo vuelvo a poner al final, sin pista.') : it.tipo === 'ref' ? 'queda pendiente para otra ronda.' : 'queda en Tus errores hasta que te salga sin ella.'}</p>` : '';
    // «Dilo» sin decidir aún: el micro no lo ha pillado bien (dudoso) o has mirado la respuesta (auto); decides tú
    if (it.t === 'decir' && !st.res && st.dudoso) return `<p class="fb-msg midmsg">No te he entendido del todo. ¿Lo has dicho bien?</p>` + correccionHtml(c, st.heard, it.x, 'voz') + line(it.x, true);
    if (it.t === 'decir' && !st.res && st.auto) return `<p class="fb-msg">Así se dice. ¿Te ha salido?</p>` + line(it.x, true);
    if (st.res === 'skip' || (!st.res && st.reveal)) return `<p class="fb-msg">Así se dice:</p>` + line(ans, tgt) + (st.nolose && st.vuelve ? otraVez : '');
    if (it.t === 'decir' && st.yo) {
      return `<p class="fb-msg ${st.res === 'ok' ? 'okmsg' : 'badmsg'}">${st.res === 'ok' ? I.check + '¡Bien!' : I.cross + 'La próxima saldrá.'}</p>` + conPista + (st.heard != null ? correccionHtml(c, st.heard, it.x, 'voz') : '') + line(it.x, true) + (st.res === 'bad' ? otraVez : '');
    }
    if (it.t === 'decir' && st.wrote) {
      if (c === 'pl') {
        const ps = st.alineacion.palabras, n = ps.filter(p => p.est === 'ok').length;
        const bien = st.res === 'ok', faltas = ps.length === 1 ? 'Revisa la palabra' : n + ' de ' + ps.length + ' palabras correctas';
        const titulo = st.exact ? '¡Perfecto!' : bien ? '¡Bien! Puedes escribir sin diacríticos.' : faltas;
        const aviso = st.refuerzos ? `<p class="small">Para practicar en Consolidar · <strong lang="pl">${esc(st.refuerzos.join(' · '))}</strong></p>` : '';
        return `<p class="fb-msg ${bien ? 'okmsg' : n ? 'midmsg' : 'badmsg'}">${bien ? I.check : ''}${esc(titulo)}</p>` + conPista
          + correccionHtml(c, st.heard, it.x, 'escrito', st.alineacion) + aviso + line(it.x, true) + (bien ? '' : otraVez);
      }
      const v = st.exact ? ['okmsg', '¡Perfecto!'] : st.res === 'ok' ? (st.score >= 1 ? ['midmsg', 'Bien, pero ojo con las tildes y letras especiales.'] : ['midmsg', 'Casi: mira lo que cambia.']) : ['badmsg', 'No es eso: mira palabra a palabra.'];
      return `<p class="fb-msg ${v[0]}">${st.res === 'ok' ? I.check : I.cross}${esc(v[1])}</p>` + conPista + (st.exact ? '' : correccionHtml(c, st.heard || '', it.x, 'escrito')) + line(it.x, true) + (st.res === 'bad' ? otraVez : '');
    }
    if (it.t === 'decir') {
      const v = verdict(st.score || 0);
      return `<p class="fb-msg ${v[0]}">${st.res === 'ok' ? I.check : I.cross}${esc(v[1])}</p>` + conPista + correccionHtml(c, st.heard || '', it.x, 'voz') + line(it.x, true) + (st.res === 'bad' ? otraVez : '');
    }
    if (st.res === 'ok') return `<p class="fb-msg okmsg">${I.check}${['¡Bien!', '¡Correcto!', '¡Eso es!'][(salt || 0) % 3]}</p>` + pzNota + (au ? frase(au) : '');
    if (it.t === 'orden' && (c === 'la' || c === 'grc')) return `<p class="fb-msg midmsg">${I.cross}En ${c === 'la' ? 'latín' : 'griego'} el orden es libre, pero el original lo dice así:</p>` + line(ans, tgt) + otraVez;
    return `<p class="fb-msg badmsg">${I.cross}No es eso</p>` + pzNota + line(ans, tgt) + (it.nota && !pzNota ? `<p class="small muted">${esc(it.nota)}</p>` : '') + otraVez;
  }
  function plyBar(s) {
    const c = s.c, it = curItem(s), st = s.st;
    let fb = '', btns = '';
    if (st.res) {
      fb = feedbackHtml(c, it, st, s.i, true);
      // en Hablar a tu ritmo, decirla otra vez, ya oída, hasta que salga
      const rp = st.rp, rep = (s.mode === 'hablar' || s.mode === 'contesta' || s.mode === 'consolidar' || s.mode === 'ensayo') && it.t === 'decir' && micOk(c) && !writeMode(c);
      if (rp && rp.listening) fb += oyendoHtml(rp);
      if (rp && rp.err) fb += `<p class="fb-msg err">${esc(rp.err)}</p>`;
      else if (rp && rp.heard != null) { const v = verdict(rp.score); fb += `<p class="small heard rp">Al repetirla: «<span class="t">${esc(rp.heard)}</span>» · <span class="${v[0]}">${esc(v[1])}</span></p>`; }
      btns = (rep ? (rp && rp.listening ? `<button class="btn mic on" data-act="ex-listo">${I.mic}Listo</button>` : `<button class="btn mic" data-act="ex-rep">${I.mic}Repetirla</button>`) : '') + `<button class="btn primary big" id="main-act" data-act="ex-next">Continuar${I.next}</button>`;
    } else if (it.t === 'orden') {
      btns = `${st.built.length ? `<button class="btn" data-act="ex-clear" data-k="P">Borrar</button>` : ''}<button class="btn primary big" id="main-act" data-act="ex-check" data-k="P" aria-disabled="${!st.built.length}">Comprobar</button>`;
    } else if (it.t === 'oir' && silent()) {
      btns = `<button class="btn primary big" id="main-act" data-act="ex-skip">Saltar sin sonido${I.next}</button>`;
    } else if (it.t === 'decir' && it.tipo === 'contesta' && !it.x) {
      btns = `<button class="btn primary big" id="main-act" aria-disabled="true">Elige qué contestar</button>`;
    } else if (it.t === 'decir' && (st.dudoso || st.auto)) {
      // el micro no lo ha pillado bien, o has mirado la respuesta: decides tú
      fb = feedbackHtml(c, it, st, s.i, true);
      btns = `<button class="btn" data-act="ex-yo" data-k="P" data-ok="0">${st.auto ? 'No me ha salido' : 'No me salía'}</button>${st.dudoso && micOk(c) ? `<button class="btn" data-act="ex-say" data-k="P">${I.mic}Otra vez</button>` : ''}<button class="btn primary big" id="main-act" data-act="ex-yo" data-k="P" data-ok="1">${st.auto ? 'Me ha salido' : 'Lo he dicho bien'}</button>`;
    } else if (it.t === 'decir') {
      if (st.err) fb = `<p class="fb-msg err">${esc(st.err)}</p>`;
      if (st.listening) fb = oyendoHtml(st);
      const sw = micOk(c) && !silent() ? `<button class="btn" data-act="ex-mode">${writeMode(c) ? 'Hablar' : 'Escribir'}</button>` : '';
      btns = writeMode(c)
        ? `<button class="btn" data-act="ex-skip">No lo sé</button>${sw}<button class="btn primary big" id="main-act" data-act="ex-write" data-k="P">Comprobar</button>`
        : micOk(c)
          ? st.listening
            ? `<button class="btn primary big mic on" id="main-act" data-act="ex-listo">${I.mic}Listo</button>`
            : `<button class="btn" data-act="ex-skip">No lo sé</button>${sw}<button class="btn primary big mic" id="main-act" data-act="ex-say" data-k="P">${I.mic}Hablar</button>`
          : `<button class="btn" data-act="ex-skip">No lo sé</button><button class="btn primary big" id="main-act" data-act="ex-reveal" data-k="P">Ver respuesta</button>`;
    } else {
      btns = `<button class="btn primary big" id="main-act" aria-disabled="true">Elige una respuesta</button>`;
    }
    return actbar(`<div class="fb" aria-live="polite">${fb}</div><div class="actbar-btns">${btns}</div>`, st.res || '');
  }
  // Ejercicios sueltos, con su resultado debajo
  function inlineEx(c, key, it) {
    const e = ui.ex[key] || (ui.ex[key] = { st: freshSt() });
    e.c = c; e.it = it; e.mode = 'I';
    const st = e.st, ke = esc(key);
    let foot = '';
    if (it.t === 'orden' && !st.res) foot = `<div class="exfoot"><button class="btn small" data-act="ex-check" data-k="${ke}" aria-disabled="${!st.built.length}">Comprobar</button>${st.built.length ? `<button class="btn small ghost" data-act="ex-clear" data-k="${ke}">Borrar</button>` : ''}</div>`;
    if (it.t === 'decir' && !st.res) {
      const wm = writeMode(c), sw = micOk(c) && !silent() ? `<button class="btn small ghost" data-act="ex-mode">${wm ? 'Hablar' : 'Escribir'}</button>` : '';
      foot = `<div class="exfoot">${wm ? `<button class="btn" data-act="ex-write" data-k="${ke}">Comprobar</button>` : micOk(c) ? (st.listening ? `<button class="btn mic on" data-act="ex-listo">${I.mic}Listo</button>` : `<button class="btn mic" data-act="ex-say" data-k="${ke}">${I.mic}Hablar</button>`) : ''}${sw}${st.reveal ? '' : `<button class="btn small ghost" data-act="ex-reveal" data-k="${ke}">Ver respuesta</button>`}</div>`;
      if (st.err) foot += `<p class="err small">${esc(st.err)}</p>`;
      if (st.listening) foot += oyendoHtml(st);
      if (st.dudoso) foot = `<div class="exfoot"><button class="btn small" data-act="ex-yo" data-k="${ke}" data-ok="1">Lo he dicho bien</button><button class="btn small ghost" data-act="ex-yo" data-k="${ke}" data-ok="0">No me salía</button>${micOk(c) ? `<button class="btn small ghost" data-act="ex-say" data-k="${ke}">Otra vez</button>` : ''}</div>`;
    }
    const res = st.res || st.reveal || st.dudoso ? `<div class="exres ${st.res || 'skip'}">${feedbackHtml(c, it, st, 0, false)}${st.res ? `<button class="btn tiny ghost" data-act="ex-reset" data-k="${ke}">Otra vez</button>` : ''}</div>` : '';
    return `<div class="ex" data-key="ex-${ke}">${itemHtml(c, it, st, key, 0)}${foot}${res}</div>`;
  }
  function exRef(k) {
    if (k === 'P') { const s = ui.ply; return s && !s.done ? { c: s.c, it: curItem(s), st: s.st, mode: 'P', s } : null; }
    const e = ui.ex[k]; return e && e.it ? e : null;
  }
  function resolve(e, ok) {
    const st = e.st;
    if (st.res) return;
    st.res = ok ? 'ok' : 'bad';
    const first = e.mode === 'P' ? plyAnswered(e.s, ok, st.pista) : true, donde = e.mode === 'P' ? e.s.mode : 'suelto', tipo = tipoOf(e.it), given = givenOf(e.it, st);
    // Dicho en voz alta: cuánto se parece lo que oyó el micro (0-100), y qué oyó si no fue «¡Bien dicho!».
    const voz = e.it.t === 'decir' && !st.wrote && st.heard != null && st.score != null, p = voz ? Math.round(clamp(st.score, 0, 1) * 100) : null;
    // con pista no cuenta como acierto (aún no te sale solo): va a tus aciertos como fallo y queda en Tus errores
    logEx(e.c, ok && !st.pista, tipo);
    if (!st.soloPalabras) noteFallo(e.c, e.it, ok, donde, first, given, false, ok && st.pista);
    if (e.it.tipo === 'ref') notaRefuerzo(e.it, ok && first && !st.pista);
    if (e.it.tipo === 'bus') notaBuscada(e.c, e.it, ok && first && !st.pista);
    // La pregunta siempre (para saber qué te cuesta aunque lo aciertes, p. ej. lo que más tardas); el tiempo, solo en las
    // sesiones de uno en uno (en una lección abierta, el ejercicio está ahí desde que la abres).
    logHist(e.c, Object.assign({ k: e.it.k || '', ty: tipo, ok: ok ? 1 : 0, s: donde, q: clip(questionText(e.it), 80) }, e.it.t === 'decir' ? { m: st.wrote ? 'escrito' : 'voz' } : {}, st.pista ? { pi: 1 } : {}, st.yo ? { yo: 1 } : {},
      e.mode === 'P' ? tardaste(st.t0) : {}, voz ? { p } : {},
      ok ? (voz && p < 85 ? { x: clip(given, 80), a: clip(answerOf(e.it), 80) } : {}) : { x: clip(given, 80), a: clip(answerOf(e.it), 80) }));
    if (voz) logPron(e.c, e.it.x, st.score, st.heard);
    render();
    const au = audioOf(e.it);
    if (au && P().ajustes.autoAudio) say(e.c, au);
    if (e.mode === 'P') focusMain();
  }
  // Escuchar sin prisa: te espera a que empieces y, si te paras a pensar a medias, sigue escuchando hasta que llegas al
  // final de la frase (o la dices bien); «Listo» acaba antes. objetivos(): las frases que valen. Lo que va oyendo sale en
  // .oyendo (sin volver a pintar todo).
  function sinPrisa(c, objetivos, st, o) {
    return Object.assign({
      maxMs: 25000, pausaMs: 3000,
      basta: alts => objetivos().some(t => { const b = K.bestMatch(alts, t, c); return b.score >= 0.85 || K.llegaAlFinal(b.text, t, c); }),
      onparcial: t => { st.oyendo = t; const el = $('.oyendo'); if (el) el.textContent = '«' + t + '»'; }
    }, o);
  }
  const oyendoHtml = st => `<p class="small muted escucho">Te escucho sin prisa: si te paras a pensar, te espero, y si te corriges, vale lo último. Al acabar, «Listo».</p><p class="small heard oyendo t" aria-live="polite">${st.oyendo ? '«' + esc(st.oyendo) + '»' : ''}</p>`;
  function listenFor(e) {
    const st = e.st, target = e.it.x;
    st.listening = true; st.err = ''; st.heard = null; st.score = null; st.dudoso = false; st.oyendo = '';
    render(); VO.TTS.stop();
    VO.STT.listen(courseOf(e.c).oido, sinPrisa(e.c, () => (e.it.tipo === 'contesta' ? (e.it.r || []).map(r => r.t) : [e.it.x]), st, {
      onresult: alts => {
        let b = K.bestMatch(alts, target, e.c);
        if (e.it.tipo === 'contesta') (e.it.r || []).forEach((r, j) => { if (j === e.it.j) return; const o = K.bestMatch(alts, r.t, e.c); if (o.score >= 0.85 && o.score > b.score) { b = o; respOtra(e.it, j); } });
        st.heard = b.text; st.score = b.score;
      },
      onerror: err => { st.err = sttError(err); if (/^(not-allowed|service-not-allowed|no-support|audio-capture|language-not-supported)$/.test(err)) ui.noMic = true; },
      onend: () => {
        st.listening = false;
        if (st.heard == null || st.res) { render(); return; }
        st.err = '';
        if (st.score >= (e.it.tipo === 'ref' ? 1 : 0.6)) { resolve(e, true); return; }
        // el micro no lo ha pillado bien: no decide él. Ves lo que ha oído, palabra a palabra, y la respuesta; tú dices
        // si te ha salido («Lo he dicho bien») o no, o lo intentas otra vez.
        st.dudoso = true; render();
        if (P().ajustes.autoAudio) say(e.c, e.it.x);
        if (e.mode === 'P') focusMain();
      }
    }));
  }
  // Has dicho otra de las respuestas que valen: esa pasa a ser la tuya.
  function respOtra(it, j) { const r = it.r[j]; if (r) { it.j = j; it.x = r.t; it.es = r.es; } }
  // Te calificas tú (después de ver la respuesta): «Lo he dicho bien» / «No me salía».
  function yoCalifico(e, ok) {
    if (!e || e.st.res || e.st.listening) return;
    e.st.yo = true; resolve(e, ok);
  }

  // Una pista en «Dilo»: lo que salga ya no cuenta como bien a la primera (va a lo que te costó), no cuenta como acierto,
  // vuelve una vez sin pista y queda en Tus errores (plyVuelvePista, noteFallo).
  function darPista(e) {
    const st = e.st;
    if (!e || st.res || st.pista || st.listening) return;
    st.pista = true;
    if (e.mode === 'P') { const idx = e.s.q[e.s.i]; if (e.s.r[idx] == null) { e.s.r[idx] = 0; plySave(e.s); } }
    render(); focusMain();
  }
  // Repetirla después de contestar (Hablar a tu ritmo): lo que oye el micro, con su nota, sin cambiar el resultado.
  function repetir(s) {
    const st = s.st, it = curItem(s), c = s.c;
    if (!it || !st.res || (st.rp && st.rp.listening)) return;
    const rp = st.rp = { listening: true, heard: null, score: null, err: '' };
    let oido = null;
    render(); VO.TTS.stop();
    VO.STT.listen(courseOf(c).oido, sinPrisa(c, () => [it.x], rp, {
      onresult: alts => { oido = K.bestMatch(alts, it.x, c); rp.heard = oido.text; rp.score = oido.score; },
      onerror: err => { rp.err = sttError(err); },
      onend: () => { rp.listening = false; if (oido) { rp.err = ''; logOido(c, 'pron', s.mode, it.x, it.es, oido.text, oido.score); } if (s.st === st) render(); }
    }));
  }

  function checkTyped(e) {
    const st = e.st;
    if (!e || st.res || st.listening) return;
    const txt = String(st.typed || '').trim();
    if (!txt) { st.err = 'Escribe la frase y pulsa Comprobar.'; render(); return; }
    let m = K.typedMatch(txt, e.it.x);
    if (e.it.tipo === 'contesta' && !m.folded) (e.it.r || []).forEach((r, j) => { if (j === e.it.j) return; const o = K.typedMatch(txt, r.t); if ((o.folded || o.score >= 0.85) && o.score > m.score) { m = o; respOtra(e.it, j); } });
    st.err = ''; st.wrote = true; st.heard = txt; st.score = m.score; st.exact = m.exact;
    const a = document.activeElement; if (a && a.blur && a.matches && a.matches('input[data-typed]')) a.blur();
    if (e.c === 'pl') {
      const r = st.alineacion = K.alinear(txt, e.it.x, 'pl', 'escrito');
      if (!m.folded && !st.pista && !e.it.ctx && e.it.tipo !== 'bus' && e.it.tipo !== 'ref') {
        apuntarRefuerzos(e, r);
        st.soloPalabras = !!(st.refuerzos && e.s && e.s.mode === 'consolidar' && !r.sobran.length);
      }
      // Un error en una palabra corta puede pasar inadvertido en la puntuación de toda la frase.
      const cifras = /\d/.test(txt) && !r.sobran.length && r.palabras.length && r.palabras.every(p => p.est === 'ok');
      resolve(e, m.folded || !!cifras);
      return;
    }
    resolve(e, m.folded || m.score >= 0.85);
  }

  // ---------------- Practicar: tarjetas, ejercicios variados y errores ----------------
  // Banco de lo aprendido: tarjetas de lecciones hechas y propias, frases de ejemplo, ejercicios originales.
  function practiceBank(c) {
    const cards = [], sents = [], exs = [], seenS = new Set(), words = new Map();
    const addWords = t => String(t).split(' ').forEach(tk => { const m = WORD_RE.exec(tk); if (m && m[0].length >= 2 && m[0] === m[0].toLowerCase()) words.set(K.foldKey(m[0]), m[0]); });
    const tidy = x => String(x || '').replace(/\s+/g, ' ').trim();
    for (const d of cardDefs(c).values()) {
      const t = tidy(d.t), es = tidy(d.es);
      if (!t || !es) continue;
      // Las entradas de diccionario («ζωή, -ῆς, ἡ», «puer, puerī (m.)») no son frases: cuentan como su palabra principal.
      // plain: lo que se puede decir, escribir u ordenar tal cual ('' si hay alternativas «/», plantillas «…» o notas «+ …»).
      const head = dictHead(c, t) || dictHead(c, plainOf(d.t)), plain = head ? '' : plainOf(d.t);
      const x = { id: d.id, t, es, head, plain, wc: (head || plain || t).split(' ').length, rec: !!d.rec };
      cards.push(x); addWords(head || plain || t);
      const ns = K.normSentence(plain);
      if (plain && x.wc >= 3 && !seenS.has(ns)) { seenS.add(ns); sents.push({ key: 'card:' + d.id, t: plain, es, card: x }); }
    }
    for (const l of allLessons(c)) {
      if (!L(c).lec[l.id]) continue;
      (l.ejercicios || []).forEach((e, i) => exs.push(lessonItem(l, e, i, c)));
      (l.bloques || []).forEach((b, bi) => {
        if (b.t !== 'ej') return;
        b.items.forEach((it, ii) => {
          const t = plainOf(it[0]), ns = K.normSentence(t);
          if (!t || !it[1] || t.split(' ').length < 3 || seenS.has(ns) || dictHead(c, t)) return;
          seenS.add(ns); sents.push({ key: 'ej:' + l.id + '#' + bi + '#' + ii, t, es: tidy(it[1]) }); addWords(t);
        });
      });
    }
    return { cards, sents, exs, words: Array.from(words.values()) };
  }
  function distract(pool, d, get, n, R, score, skip) {
    const seen = new Set([K.normSentence(get(d))]), out = [];
    const cands = pool.filter(x => x !== d && !(skip && skip(x))).map(x => ({ x, s: (score ? score(x) : 0) + R() })).sort((a, b) => b.s - a.s);
    for (const o of cands) {
      const v = get(o.x), k = K.normSentence(v);
      if (!v || !k || seen.has(k)) continue;
      seen.add(k); out.push(v);
      if (out.length >= n) break;
    }
    return out;
  }
  const sameMeaning = (a, b) => K.normSentence(a.es) === K.normSentence(b.es);
  const sameText = (a, b) => K.normSentence(a.t) === K.normSentence(b.t);
  // «Ordena»: las piezas son palabras (la raya de un diálogo no es una pieza); de 3 a 9.
  function mkOrden(k, es, x) {
    const t = String(x || '').split(' ').filter(tk => /[\p{L}\p{N}]/u.test(tk)).join(' '), n = t ? t.split(' ').length : 0;
    return n >= 3 && n <= 9 ? { t: 'orden', k, es, x: t } : null;
  }
  // Texto que se puede decir tal cual: sin paréntesis; '' si lleva alternativas, plantillas o notas.
  function plainOf(raw) {
    if (/[\/…+=]|\.\.\./.test(String(raw || ''))) return '';
    const t = cleanT(String(raw).replace(/\s*\([^)]*\)/g, ''));
    return /[()]/.test(t) || !/\p{L}/u.test(t) ? '' : t;
  }
  // La traducción ya contiene la palabra («barszcz (sopa de remolacha)», «amor»): «Significado» y «Al revés» no sirven.
  function giveaway(d) {
    const hw = K.foldKey(d.head || d.plain || d.t).replace(/[^\p{L}\s]+/gu, ' ').trim();
    if (hw.length < 3) return false;
    return (' ' + K.foldKey(d.es).replace(/[^\p{L}]+/gu, ' ') + ' ').indexOf(' ' + hw + ' ') >= 0;
  }
  const sameHead = (a, b) => K.normSentence(a.head || a.t) === K.normSentence(b.head || b.t);
  function dictHead(c, t) {
    const list = (c === 'grc' || c === 'la') && /,/.test(t) && !/[«»“”".!?;·]/.test(t) && t.split(/,\s*/).every(x => x && !/\s/.test(x.trim()));
    if (!K.dictForm(c, t) && !list && !/\((m|f|n)\.[^)]*\)/.test(t)) return '';
    return t.split(/[,(]/)[0].trim();
  }
  function sentFor(bank, d) {
    if (d.wc >= 3) return d.plain ? bank.sents.find(s => s.card === d) || { key: 'card:' + d.id, t: d.plain, es: d.es } : null;
    const fk = K.foldKey(d.head || d.t);
    return bank.sents.find(s => s.t.split(' ').some(tk => { const m = WORD_RE.exec(tk); return m && K.foldKey(m[0]) === fk; })) || null;
  }
  function mkHueco(c, s, k, bank, R, word) {
    const toks = s.t.split(' ');
    if (toks.length < 3 || toks.length > 16) return null;
    let cands = [];
    toks.forEach((tk, i) => { const m = WORD_RE.exec(tk); if (m && m[0].length >= 3) cands.push(i); });
    if (word) { const fk = K.foldKey(word); cands = cands.filter(i => K.foldKey(WORD_RE.exec(toks[i])[0]) === fk); }
    if (!cands.length) return null;
    const w = cands[Math.floor(R() * cands.length)], ans = WORD_RE.exec(toks[w])[0];
    const inSent = new Set(toks.map(tk => { const m = WORD_RE.exec(tk); return m ? K.foldKey(m[0]) : ''; }));
    const cap = ans[0] !== ans[0].toLowerCase();
    const ds = bank.words.filter(x => !inSent.has(K.foldKey(x)))
      .map(x => ({ x, s: K.similarity(x, ans.toLowerCase()) + R() * 0.2 })).sort((a, b) => b.s - a.s).slice(0, 3)
      .map(o => (cap ? o.x[0].toUpperCase() + o.x.slice(1) : o.x));
    if (ds.length < 2) return null;
    return { t: 'hueco', k, x: s.t, w, es: s.es, ops: [ans].concat(ds), ok: 0, seed: Math.floor(R() * 9000) + 1 };
  }
  function makeItem(c, ty, d, bank, R) {
    const k = 'card:' + d.id + ':' + ty, seed = Math.floor(R() * 9000) + 1;
    // Lo que basta con entender (lo que te dirán) no se pide decirlo ni ordenarlo.
    if (d.rec && (ty === 'decir' || ty === 'orden')) return null;
    // Fuera las opciones que también serían correctas: misma palabra, mismo significado o (al oído) mismo sonido.
    if (ty === 'sig') {
      if (giveaway(d)) return null;
      const ds = distract(bank.cards, d, x => x.es, 3, R, x => -Math.abs(x.wc - d.wc) * 0.4, x => sameText(x, d) || sameHead(x, d) || !!K.shareSense(x.es, d.es));
      return ds.length >= 2 ? { t: 'mc', tipo: 'sig', k, show: d.t, say: d.t, q: '¿Qué significa?', ops: [d.es].concat(ds), ok: 0, seed } : null;
    }
    if (ty === 'inv') {
      if (giveaway(d)) return null;
      const ds = distract(bank.cards, d, x => x.t, 3, R, x => -Math.abs(x.wc - d.wc) * 0.4, x => sameMeaning(x, d) || sameHead(x, d) || !!K.shareSense(x.es, d.es));
      return ds.length >= 2 ? { t: 'mc', tipo: 'inv', k, show: d.es, showEs: true, say: d.t, q: `¿Cómo se dice en ${lower(c)}?`, ops: [d.t].concat(ds), ok: 0, opsT: true, seed } : null;
    }
    if (ty === 'oir') {
      if (!VO.TTS.ok || silent() || d.t.length > 70) return null;
      const ds = distract(bank.cards, d, x => x.t, 3, R, x => K.similarity(x.t, d.t) * 3 - Math.abs(x.wc - d.wc) * 0.3, x => sameMeaning(x, d) || sameHead(x, d) || K.sameSound(c, x.t, d.t));
      if (ds.length < 2) return null;
      return { t: 'oir', k, x: d.t, ops: [d.t].concat(ds), ok: 0, seed };
    }
    if (ty === 'decir') return canWrite(c) && d.plain && d.plain.length <= 80 ? { t: 'decir', k, es: d.es, x: d.plain } : null;
    if (ty === 'orden') return d.plain ? mkOrden(k, d.es, d.plain) : null;
    if (ty === 'hueco') { const s = sentFor(bank, d); return s ? mkHueco(c, s, k, bank, R, d.wc === 1 ? (d.head || d.t) : null) : null; }
    return null;
  }
  // Rehace un ejercicio a partir de su clave. null: ahora no se puede (p. ej. «decir» sin micrófono);
  // false: su origen ya no existe (el contenido ha cambiado) y el fallo se puede olvidar.
  function rebuildItem(c, k, bank, R) {
    let m;
    if ((m = /^ex:(.+)#(\d+)$/.exec(k))) { const l = lessonById(c, m[1]), e = l && (l.ejercicios || [])[+m[2]]; if (!e) return false; const it = lessonItem(l, e, +m[2], c); it.seed += Math.floor(R() * 50); return it; }
    // una pregunta de comprensión fuera de su lectura lleva la lectura (lect), para enseñar el texto con ella
    if ((m = /^rq:(.+)#(\d+)$/.exec(k))) { const r = readingById(c, m[1]), q = r && (r.preguntas || [])[+m[2]]; return q ? { t: 'mc', k, q: q.q, ops: q.ops, ok: q.ok, lect: r.id, seed: Math.floor(R() * 9000) + 1 } : false; }
    if ((m = /^ens:(.+)$/.exec(k))) { const f = ensayoFrases(c).find(x => K.normSentence(x.x) === m[1]); return !f ? false : canWrite(c) ? { t: 'decir', k, es: f.es, x: f.x } : null; }
    if ((m = /^card:(.+):(\w+)$/.exec(k))) {
      const d = bank.cards.find(x => x.id === m[1]); if (!d) return false;
      // Si ya no se puede construir (p. ej. era un ejercicio mal hecho que se ha retirado), se olvida; si solo falta la voz, espera.
      return makeItem(c, m[2], d, bank, R) || (m[2] === 'oir' && (!VO.TTS.ok || silent()) ? null : false);
    }
    if ((m = /^ej:(.+)#(\d+)#(\d+):(\w+)$/.exec(k))) {
      const s = bank.sents.find(x => x.key === 'ej:' + m[1] + '#' + m[2] + '#' + m[3]);
      if (!s) return false;
      return m[4] === 'orden' ? mkOrden(k, s.es, s.t) : mkHueco(c, s, k, bank, R);
    }
    if (/^err:/.test(k)) { const e = errItems(c).find(x => errOf(x) === k); return e ? errItem(e, R) : null; }
    if ((m = /^pz:(.+)#(\d+)$/.exec(k))) { const f = pzFichas(c).find(x => x.id === m[1]); return f && f.ej[+m[2]] ? pzItem(f, +m[2], R) : false; }
    if ((m = /^bus:(.+)$/.exec(k))) { const b = buscadas(c)[m[1]]; return b ? buscadaItem(c, b, R) || false : false; }
    if ((m = /^rsp:(.+):(e|d)$/.exec(k))) { const ps = respTodas(c), p = ps.find(x => respKey(x) === m[1]); return p ? respItems(c, p, R, ps).find(x => x.k === k) || null : false; }
    return null;
  }
  function errItem(e, R) {
    return { t: 'mc', tipo: 'corr', k: errOf(e), q: '¿Cuál es la forma correcta?', ops: [e.mejor, e.dijiste], ok: 0, opsT: true, say: e.mejor, nota: e.exp || '', seed: Math.floor(R() * 9000) + 1 };
  }
  function cardWeight(c, d) {
    const s = T(c).c[d.id], f = L(c).fallos;
    let w = s ? 1 : 0.7;
    if (s) { w += Math.min(3, s[4]) * 2; if (s[2] < 230) w += 2; if (s[1] < 7) w += 1; if (s[1] >= 21) w *= 0.5; }
    for (const ty of ['sig', 'inv', 'oir', 'hueco', 'orden', 'decir']) if (f['card:' + d.id + ':' + ty]) w += 4;
    return w;
  }
  function spread(items) {
    const out = [], rest = items.slice(), tipo = it => it.tipo || it.t;
    while (rest.length) {
      const last = out[out.length - 1];
      let i = rest.findIndex(x => !last || tipo(x) !== tipo(last));
      if (i < 0) i = 0;
      out.push(rest.splice(i, 1)[0]);
    }
    return out;
  }
  function buildMix(c, n) {
    const R = rng(Date.now() % 2147483647), bank = practiceBank(c), f = L(c).fallos, out = [], used = new Set();
    if (bank.cards.length < 3 && !bank.exs.length) return [];
    const add = it => { if (it && !(it.t === 'oir' && silent()) && !used.has(it.k) && out.length < n) { out.push(it); used.add(it.k); return true; } return false; };
    // 1) lo último que has fallado
    const fk = Object.keys(f).sort((a, b) => (f[a].d < f[b].d ? 1 : -1)).slice(0, 12);
    let nf = 0;
    for (const k of shuf(fk, R)) { if (nf >= 4) break; if (add(rebuildItem(c, k, bank, R))) nf++; }
    // 2) ejercicios originales de tus lecciones
    let no = 0;
    for (const e of shuf(bank.exs, R)) { if (no >= 3) break; if (e.t === 'decir' && !canWrite(c)) continue; if (add(e)) no++; }
    // 3) tarjetas, con más peso las difíciles y las falladas
    const types = shuf(['sig', 'inv', 'oir', 'hueco', 'orden', 'decir'], R);
    const order = bank.cards.map(d => ({ d, key: Math.pow(R(), 1 / cardWeight(c, d)) })).sort((a, b) => b.key - a.key).map(x => x.d);
    let ti = 0;
    for (const d of order) {
      if (out.length >= n) break;
      for (let a = 0; a < types.length; a++) {
        const ty = types[(ti + a) % types.length];
        if (add(makeItem(c, ty, d, bank, R))) { ti = (ti + a + 1) % types.length; break; }
      }
    }
    // 4) frases de ejemplo, si aún faltan
    for (const s of shuf(bank.sents, R)) {
      if (out.length >= n) break;
      if (s.key.indexOf('ej:') === 0) add((R() < 0.5 && mkOrden(s.key + ':orden', s.es, s.t)) || mkHueco(c, s, s.key + ':hueco', bank, R));
    }
    return spread(shuf(out, R));
  }
  function buildErrores(c) {
    const R = rng(Date.now() % 2147483647), bank = practiceBank(c), f = L(c).fallos, out = [], used = new Set();
    for (const k of Object.keys(f).sort((a, b) => (f[a].d < f[b].d ? 1 : -1))) {
      if (out.length >= 20) break;
      const it = rebuildItem(c, k, bank, R);
      if (it === false) { delete f[k]; ST.mark(c); continue; }
      if (it && !(it.t === 'oir' && silent()) && !used.has(it.k)) { out.push(it); used.add(it.k); }
    }
    for (const e of errItems(c)) {
      if (out.length >= 26) break;
      const it = errItem(e, R);
      if (!used.has(it.k)) { out.push(it); used.add(it.k); }
    }
    return out;
  }
  // Hablar a tu ritmo: «Dilo» de uno en uno, solo con lo que ya has aprendido (tus tarjetas y los «Dilo» de tus
  // lecciones). Primero lo que te cuesta (lo que has fallado al decirlo, lo que el micro no te entiende, las tarjetas
  // difíciles) y, dentro de la sesión, de lo corto a lo largo. Nada va solo: hablas cuando quieres, con una pista si
  // la necesitas o «No lo sé», y después la repites.
  function buildHablar(c, n) {
    if (!canWrite(c)) return [];
    const R = rng(Date.now() % 2147483647), bank = practiceBank(c), f = L(c).fallos, pr = L(c).pron || {}, out = [], seen = new Set();
    const add = it => {
      if (!it || it.t !== 'decir' || !it.x || out.length >= n) return false;
      const k = K.normSentence(it.x);
      if (seen.has(k)) return false;
      seen.add(k); out.push(it); return true;
    };
    // 1) lo que has fallado al decirlo (hasta 4)
    let nf = 0;
    for (const k of shuf(Object.keys(f).filter(k => f[k].t === 'decir'), R)) { if (nf >= 4) break; if (add(rebuildItem(c, k, bank, R))) nf++; }
    // 2) tus tarjetas, con más peso las difíciles, las falladas y las que el micro no te entiende
    const peso = d => { const p = pr[K.normSentence(d.plain)]; return cardWeight(c, d) + (p && p.n && p.s / p.n < 60 ? 3 : 0); };
    const order = bank.cards.filter(d => d.plain && !d.rec).map(d => ({ d, key: Math.pow(R(), 1 / peso(d)) })).sort((a, b) => b.key - a.key).map(x => x.d);
    for (const d of order) { if (out.length >= n) break; add(makeItem(c, 'decir', d, bank, R)); }
    // 3) los «Dilo» de tus lecciones, si aún faltan
    for (const e of shuf(bank.exs.filter(e => e.t === 'decir'), R)) { if (out.length >= n) break; add(e); }
    const largo = it => K.words(it.x).length * 1000 + it.x.length;
    return out.sort((a, b) => largo(a) - largo(b));
  }
  // ---------- Ensayo de la cena ----------
  // La noche en orden (CONTENT.<c>.express.ensayo): lo que dices tú en cada momento. Te digo el momento y lo que quieres
  // decir en español, y lo dices (o lo escribes); lo que no sale vuelve a las pocas frases, como en Consolidar (una frase
  // larga, antes ordenándola). Si la frase es una de tus tarjetas, va con su clave: lo que digas aquí cuenta en Lo que
  // sabes y en Tus errores. Si no, con «ens:<la frase>».
  const ensayoDe = c => { const x = XP(c), e = x && x.ensayo; return e && (e.momentos || []).length ? e : null; };
  function ensayoFrases(c) {
    const e = ensayoDe(c), out = [];
    for (const m of (e && e.momentos) || []) for (const f of m.frases || []) out.push({ x: f[0], es: f[1], que: m.que, cuando: f[2] || '' });
    return out;
  }
  // Los últimos días del plan (los `dias` del ensayo, contando el último) o con sus lecciones ya hechas, hasta el último
  // día: el ensayo va primero en Hoy, y Audio para hablar empieza por sus frases.
  function ensayoAhora(c) {
    const e = ensayoDe(c);
    if (!e || !planOn(c) || !canWrite(c)) return false;
    const dd = K.dayNum(XP(c).hasta) - today();
    if (dd < 0) return false;
    if (dd < (e.dias || 4)) return true;
    const pe = planEstado(c);
    return pe.done >= pe.total;
  }
  function buildEnsayo(c) {
    if (!canWrite(c)) return [];
    const R = rng(Date.now() % 2147483647), bank = practiceBank(c), porTexto = new Map();
    bank.cards.forEach(d => { if (d.plain && !d.rec) porTexto.set(K.normSentence(d.plain), d); });
    return ensayoFrases(c).map(f => {
      const k = K.normSentence(f.x), d = porTexto.get(k), it = d ? makeItem(c, 'decir', d, bank, R) : null;
      return Object.assign(it || { t: 'decir', k: 'ens:' + k, x: f.x }, { es: f.es, ensayo: f.que, momento: f.cuando, seed: Math.floor(R() * 9000) + 1 });
    });
  }
  // Al acabar: cuántas a la primera y, como chuleta, lo que aún no sale (con cómo suena y palabra a palabra).
  function ensayoResumen(s, sc, mins) {
    const c = s.c, mal = s.items.filter((it, i) => s.r[i] === 0 && !it.escalon);
    let h = `<section class="paso resumen" data-key="ses-fin-${esc(s.key)}-${s.t0}"><div class="card center done-card"><span class="done-badge">${I.check}</span><h2>Ensayo terminado</h2><p class="score num">${sc.ok} de ${sc.n}</p><p class="muted">a la primera · ${mins} min de hablar</p></div>`;
    h += mal.length ? `<h2>Aún no te sale</h2><p class="muted small">Tu chuleta: dilas en voz alta un par de veces más. Vuelven en Consolidar y quedan en Tus errores hasta que te salgan.</p>${costoHtml(c, mal)}` : `<p class="hint center">Te ha salido toda la noche a la primera. Así, en la cena.</p>`;
    h += '</section>';
    return h + actbar(`<div class="actbar-btns"><button class="btn" data-act="close" data-to="hablar">Terminar</button><button class="btn primary big" id="main-act" data-act="ses-new" data-kind="ensayo">Otra vez${I.next}</button></div>`);
  }
  // Piezas: las preguntas de sus fichas (CONTENT.<c>.piezas.fichas). Con el plan, las de lo que ya has visto; primero lo
  // que fallaste. Con una ficha (Practicar esta), todas las suyas.
  const pzFichas = c => (pzDe(c) && pzDe(c).fichas) || [];
  function pzItem(f, n, R) {
    const e = f.ej[n];
    return { t: 'mc', tipo: 'piezas', k: 'pz:' + f.id + '#' + n, q: e.q, ops: e.ops, ok: e.ok || 0, opsT: !!e.pl, show: e.show, say: e.show, nota: e.nota || '', seed: Math.floor(R() * 9000) + 1 };
  }
  function buildPiezas(c, n, fid) {
    const R = rng(Date.now() % 2147483647), f = L(c).fallos, hasta = planHasta(c), todas = pzFichas(c);
    let fichas = fid ? todas.filter(x => x.id === fid) : todas.filter(x => !hasta || (x.dia || 0) <= hasta);
    if (!fichas.length) fichas = todas;
    const its = [];
    fichas.forEach(x => x.ej.forEach((_, i) => its.push(pzItem(x, i, R))));
    const mal = its.filter(it => f[it.k]), resto = shuf(its.filter(it => !f[it.k]), R);
    return shuf(mal, R).concat(resto).slice(0, fid ? its.length : n);
  }
  const SES_KEY = { errores: 'E:', hablar: 'H:', piezas: 'Z:', consolidar: 'C:', contesta: 'R:', ensayo: 'N:' };
  const SES_VISTA = { errores: 'errores', hablar: 'ritmo', mezcla: 'ejercicios', piezas: 'piezasej', consolidar: 'consolidar', contesta: 'responder', ensayo: 'ensayo' };
  function sessionFor(kind, c, fresh, fid) {
    const key = (SES_KEY[kind] || 'M:') + c;
    if (fresh || !PLY[key]) {
      const prev = PLY[key];
      const items = kind === 'errores' ? buildErrores(c) : kind === 'hablar' ? buildHablar(c, 12) : kind === 'piezas' ? buildPiezas(c, 10, fid) : kind === 'consolidar' ? buildConsolidar(c, 10, fid) : kind === 'contesta' ? buildContesta(c, 6) : kind === 'ensayo' ? buildEnsayo(c) : buildMix(c, 15);
      PLY[key] = items.length ? plyNew(key, c, items, { mode: kind }) : null;
      if (!PLY[key]) delete PLY[key];
      else if (kind === 'consolidar') { const s = PLY[key]; s.foco = fid || ''; s.ronda = prev && prev.ronda && prev.dia === todayStr() ? prev.ronda + 1 : 1; s.dia = todayStr(); }
    }
    return PLY[key] || null;
  }
  // ---------- Consolidar ----------
  // Rondas de 10, del español al idioma (lo dices o lo escribes), con todo lo que ya has visto. Primero lo que te cuesta:
  // las palabras que has buscado (tocándolas) y aún no te salen, lo que has fallado y lo que tardas en decir o en recordar;
  // después tus tarjetas, con más peso las difíciles, pero también las que ya te salen, para que no se vayan. Lo que no
  // sale vuelve a los pocos ejercicios (una frase larga, antes ordenándola: plyVuelve) y, como queda en Tus errores, sale
  // primero en la ronda siguiente. Una palabra buscada deja de salir cuando la aciertas a la primera dos veces.
  // Repasos de polaco. Solo guardamos la palabra y su ejemplo, separados de las consultas
  // voluntarias. Un acierto sin pista hoy y otro en un día posterior la retiran.
  const refuerzos = () => L('pl').refuerzos || (L('pl').refuerzos = {});
  function pendientesPl() {
    return Object.values(refuerzos()).filter(b => !b.dia || b.dia < todayStr())
      .sort((a, b) => (a.ultimo || 0) - (b.ultimo || 0));
  }
  function notaRefuerzo(it, ok) {
    const B = refuerzos(), b = B[it.x];
    if (!b) return;
    b.ultima = it.ff; b.ultimo = Date.now();
    if (!ok) b.dia = '';
    else if (b.dia && b.dia < todayStr()) delete B[it.x];
    else b.dia = todayStr();
    ST.mark('pl');
  }
  // Ejemplos traducidos del curso. No se intercambian terminaciones ni se inventan
  // concordancias. Se oculta la forma exacta, también si aparece varias veces.
  let ejemplosPl;
  function refuerzoItem(b) {
    if (!ejemplosPl) {
      ejemplosPl = new Map();
      const add = (t, es) => {
        const f = plainOf(t), ws = K.words(f.toLowerCase());
        if (!es || ws.length < 2 || ws.length > 10 || !K.glosas(CONTENT.pl.palabras, f)) return;
        for (const w of new Set(ws)) {
          if (!ejemplosPl.has(w)) ejemplosPl.set(w, new Map());
          ejemplosPl.get(w).set(K.normSentence(f), { f, es });
        }
      };
      const plan = XP('pl') || {};
      for (const p of (plan.responder || {}).preguntas || []) {
        add(p.q[0], p.q[1]);
        for (const [t, es] of p.r) add(t, es);
      }
      for (const m of (plan.ensayo || {}).momentos || []) {
        for (const [t, es] of m.frases) add(t, es);
      }
      for (const s of (CONTENT.pl.semanas || []).concat(plan.semanas || [])) {
        for (const l of s.lecciones || []) {
          (l.vocab || []).forEach(v => add(v[0], v[1]));
          for (const x of l.bloques || []) {
            if (x.t === 'ej') x.items.forEach(v => add(v[0], v[1]));
            if (x.t === 'tabla' && x.cab) {
              const pl = x.cab.indexOf('Polaco'), es = x.cab.indexOf('Español');
              if (pl >= 0 && es >= 0) x.filas.forEach(v => add(v[pl], v[es]));
            }
          }
          for (const e of l.ejercicios || []) if (e.t === 'decir' || e.t === 'orden') add(e.x, e.es);
        }
      }
    }
    const otras = Array.from((ejemplosPl.get(b.w) || new Map()).values())
      .filter(x => K.normSentence(x.f) !== K.normSentence(b.f))
      .sort((a, z) => a.f.length - z.f.length);
    const x = otras.find(o => o.f !== b.ultima) || b;
    const ctx = x.f.replace(/\p{L}+/gu, w => w.toLowerCase() === b.w ? '___' : w);
    const i = K.words(x.f.toLowerCase()).indexOf(b.w), g = sentidoPalabra('pl', x.f, i, b.w);
    return { t: 'decir', tipo: 'ref', k: 'ref:' + b.w, x: b.w, es: g && !g.grupo ? g.m : '',
      ctx, ctxEs: x.es, ff: x.f };
  }
  function apuntarRefuerzos(e, r) {
    const faltan = K.porPracticar(r);
    if (!faltan.length) return;
    const B = refuerzos(), s = e.s, ahora = Date.now();
    for (const w of faltan) {
      B[w] = { w, f: sinParen(e.it.x).normalize('NFC'), es: e.it.es || '', ultimo: ahora };
    }
    const todas = Object.values(B).sort((a, b) => b.ultimo - a.ultimo || Number(faltan.includes(b.w)) - Number(faltan.includes(a.w)));
    for (const b of todas.slice(BUSCADAS_MAX)) delete B[b.w];
    ST.mark('pl');
    e.st.refuerzos = faltan;
    if (!s || s.mode !== 'consolidar') return;
    // Un máximo de tres huecos extra por ronda. El resto queda para la siguiente.
    let huecos = 3 - s.items.filter(it => it.tipo === 'ref' && it.escalon).length, posicion = s.i + 3;
    for (const w of faltan) {
      if (!huecos || !B[w]) break;
      if (s.q.slice(s.i + 1).some(j => s.items[j].k === 'ref:' + w)) continue;
      const it = refuerzoItem(B[w]);
      it.escalon = true;
      s.items.push(it);
      s.q.splice(posicion++, 0, s.items.length - 1);
      huecos--;
    }
  }

  function buscadaItem(c, b, R) {
    const w = String(b.w || ''), f = String(b.f || ''), fk = K.foldKey(w);
    let ctx = '';
    if (w && K.words(f).length > 1) {
      let hit = false;
      const out = f.split(' ').map(tk => {
        if (hit) return tk;
        const m = /^([^\p{L}]*)([\p{L}\p{M}'’-]+)(.*)$/u.exec(tk);
        if (m && K.foldKey(m[2]) === fk) { hit = true; return m[1] + '___' + m[3]; }
        return tk;
      });
      if (hit) ctx = out.join(' ');
    }
    if (!w || (!b.m && !ctx)) return null;
    return { t: 'decir', tipo: 'bus', k: 'bus:' + w.toLowerCase(), x: w, es: b.m || '', ctx, ctxEs: ctx ? b.es || '' : '', ff: ctx ? f : '', seed: Math.floor((R ? R() : Math.random()) * 9000) + 1 };
  }
  function notaBuscada(c, it, ok) {
    const b = buscadas(c)[String(it.x || '').toLowerCase()];
    if (!b) return;
    b.ok = ok ? (b.ok || 0) + 1 : 0; b.p = todayStr();
    ST.mark(c);
  }
  // Lo que más tardas en decir (Dilo) o en recordar (tarjetas) en 14 días: la última vez, más del doble de lo normal.
  function lentos(c) {
    const desde = Date.now() - 14 * 864e5, ult = new Map(), ms = { decir: [], tarjeta: [] };
    for (const x of L(c).hist || []) {
      if (!x || !x.k || x.t < desde || !ms[x.ty]) continue;
      if (x.ms) ms[x.ty].push(x.ms);
      ult.set(x.ty === 'tarjeta' ? x.k + ':decir' : x.k, x);
    }
    const med = v => { const a = v.slice().sort((p, q) => p - q); return a.length ? a[Math.floor(a.length / 2)] : 0; }, m = { decir: med(ms.decir), tarjeta: med(ms.tarjeta) };
    return Array.from(ult.entries()).filter(([, x]) => x.ms && m[x.ty] && x.ms > Math.max(2 * m[x.ty], x.ty === 'decir' ? 12000 : 8000)).map(([k]) => k);
  }
  function buildConsolidar(c, n, foco) {
    if (!canWrite(c)) return [];
    const R = rng(Date.now() % 2147483647), bank = practiceBank(c), f = L(c).fallos, pr = L(c).pron || {}, out = [], seen = new Set();
    const add = it => {
      if (!it || out.length >= n || (it.t === 'oir' && silent())) return false;
      const kx = it.x && (it.t === 'decir' || it.t === 'orden') && it.tipo !== 'bus' ? 'x:' + K.normSentence(it.x) : '';
      if (seen.has('k:' + it.k) || (kx && seen.has(kx))) return false;
      seen.add('k:' + it.k); if (kx) seen.add(kx);
      out.push(it); return true;
    };
    // Lo que te cuesta o lo que casi (Lo que sabes › Practicar estas): solo eso, del español al idioma (lo que basta con
    // entender, al revés); de lo que casi, primero lo que nunca has dicho
    if (foco === 'cuestan' || foco === 'casi') {
      const gs = sabesGrupos(c)[foco], ids = new Set(gs.map(x => x.id)), nunca = new Set(gs.filter(x => x.dicha == null).map(x => x.id));
      for (const d of shuf(bank.cards.filter(d => ids.has(d.id)), R).sort((a, b) => nunca.has(b.id) - nunca.has(a.id))) { if (out.length >= n) break; add(makeItem(c, 'decir', d, bank, R) || makeItem(c, d.rec ? 'sig' : 'inv', d, bank, R)); }
      return out;
    }
    // Las palabras que faltaron al escribir, en otra frase y sin repetir las acertadas.
    if (c === 'pl') {
      for (const b of pendientesPl().slice(0, foco === 'palabras' ? n : 3)) {
        if (add(refuerzoItem(b))) seen.add('k:bus:' + b.w);
      }
      if (foco === 'palabras') return out;
    }
    // 1) las palabras que has buscado y aún no te salen (hasta 3), primero las últimas
    const B = buscadas(c);
    let nb = 0;
    for (const k of Object.keys(B).filter(k => (B[k].ok || 0) < 2).sort((a, z) => ((B[z].u || '') > (B[a].u || '') ? 1 : (B[z].u || '') < (B[a].u || '') ? -1 : 0))) { if (nb >= 3) break; if (add(buscadaItem(c, B[k], R))) nb++; }
    // 2) lo que has fallado (hasta 4): primero lo de decirlo y lo último
    let nf = 0;
    const fk = Object.keys(f).filter(k => !/^bus:/.test(k)).sort((a, z) => ((f[z].t === 'decir') - (f[a].t === 'decir')) || (f[a].d < f[z].d ? 1 : f[a].d > f[z].d ? -1 : 0));
    for (const k of fk.slice(0, 14)) { if (nf >= 4) break; if (add(rebuildItem(c, k, bank, R))) nf++; }
    // 3) lo que tardas en decir o en recordar (hasta 2)
    let nl = 0;
    for (const k of shuf(lentos(c), R)) { if (nl >= 2) break; if (add(rebuildItem(c, k, bank, R))) nl++; }
    const primero = out.length;
    // 4) algo que te dirán y basta con entender (1), de oído si hay sonido
    const rec = shuf(bank.cards.filter(d => d.rec && T(c).c[d.id]), R);
    for (const d of rec) { if (add(makeItem(c, VO.TTS.ok && !silent() ? 'oir' : 'sig', d, bank, R) || makeItem(c, 'sig', d, bank, R))) break; }
    // 5) tus tarjetas, del español al idioma: más peso las que te cuestan y las que el micro no te entiende
    const peso = d => { const p = pr[K.normSentence(d.plain)]; return cardWeight(c, d) + (p && p.n && p.s / p.n < 60 ? 3 : 0); };
    const order = bank.cards.filter(d => d.plain && !d.rec).map(d => ({ d, key: Math.pow(R(), 1 / peso(d)) })).sort((a, b) => b.key - a.key).map(x => x.d);
    for (const d of order) { if (out.length >= n) break; add(makeItem(c, 'decir', d, bank, R)); }
    // 6) los «Dilo» de tus lecciones, si aún faltan
    for (const e of shuf(bank.exs.filter(e => e.t === 'decir'), R)) { if (out.length >= n) break; add(e); }
    return shuf(out.slice(0, primero), R).concat(shuf(out.slice(primero), R));
  }
  // Lo que has dicho del español al idioma, por tarjeta: en Consolidar (card:<id>:decir) y en los «Dilo» de tus
  // lecciones con la misma frase. {n, ok, ult}: ult es cómo fue la última vez (1 bien a la primera, ½ bien con pista, 0 no).
  function dichas(c) {
    const bank = practiceBank(c), porFrase = new Map(), porK = new Map(), out = {};
    for (const d of bank.cards) if (d.plain && !d.rec) porFrase.set(K.normSentence(d.plain), d.id);
    for (const e of bank.exs) if (e.t === 'decir' && e.x && e.k) { const id = porFrase.get(K.normSentence(e.x)); if (id) porK.set(e.k, id); }
    for (const h of L(c).hist || []) {
      if (!h || h.ty !== 'decir') continue;
      const m = /^card:(.+):decir$/.exec(h.k || ''), id = m ? m[1] : porK.get(h.k);
      if (!id) continue;
      const o = out[id] || (out[id] = { n: 0, ok: 0, ult: 0 });
      o.n++; o.ult = h.ok ? (h.pi ? 0.5 : 1) : 0; if (o.ult === 1) o.ok++;
    }
    return out;
  }
  // Lo que sabes: tus tarjetas vistas en tres grupos, según te van al repasarlas, al decirlas y con el micro. En las
  // tarjetas reconoces (ves el idioma y te acuerdas de qué es); decirlo, del español, es otra cosa, y es lo que hará falta.
  // Te cuestan: las que has fallado y aún no has acertado (también al decirlas, la última vez), las que acabas de olvidar,
  // las que marcas difíciles (facilidad por debajo de 2) y las que el micro no te entiende. Te salen: dos repasos o más
  // seguidos bien y, la última vez que la dijiste, bien a la primera (lo que basta con entender, con reconocerlo). Casi:
  // lo demás; sinDecir cuenta las que reconoces y nunca has dicho.
  function sabesGrupos(c) {
    const st = T(c).c, f = L(c).fallos, pr = L(c).pron || {}, dx = dichas(c), g = { cuestan: [], casi: [], salen: [], nuevas: 0, sinDecir: 0, dx }, mal = new Set();
    Object.keys(f).forEach(k => { const m = /^card:(.+):\w+$/.exec(k); if (m && !f[k].pi) mal.add(m[1]); });
    for (const [id, d] of cardDefs(c)) {
      const s = st[id];
      if (!s) { g.nuevas++; continue; }
      const pl = plainOf(d.t), p = pl ? pr[K.normSentence(pl)] : null, mic = !!(p && p.n >= 2 && p.s / p.n < 60), o = dx[id];
      const x = { id, t: d.t, es: d.es, rec: !!d.rec, ivl: s[1], dicha: o ? o.ult : null };
      if (mal.has(id) || (s[3] === 0 && s[4] > 0) || s[2] < 200 || mic || (o && o.ult === 0)) g.cuestan.push(x);
      else if (s[3] >= 2 && s[1] >= 3 && s[2] >= 220 && (d.rec || (o && o.ult === 1))) g.salen.push(x);
      else { g.casi.push(x); if (!d.rec && !o) g.sinDecir++; }
    }
    g.salen.sort((a, b) => b.ivl - a.ivl);
    return g;
  }
  // Ronda de polaco con escritura opcional. Las tarjetas anteriores no acreditan comprensión oral.
  const oral = window.OidoPl;
  let microOral = null, avisoOral = '';
  function memoriaOral() {
    const l = L('pl');
    return l.oral || (l.oral = { datos: {}, sesion: null });
  }
  // La fuente son las lecciones terminadas (incluido el plan), las tarjetas propias
  // y el vocabulario consultado o fallado. El progreso de lectura nunca se copia al de oído.
  function cursoOral(dia) {
    const l = L('pl'), tarjetas = T('pl').c, dic = CONTENT.pl.palabras;
    const objetivos = new Map(), ejemplos = new Map(), vistos = new Set();
    const clave = t => K.normSentence(t).normalize('NFC');
    const propias = PR('pl').c;
    function objetivo(t, es, tema, peso) {
      const pl = clave(t);
      if (pl.length < 2 || pl in Object.prototype || !es || /[=…]|\.\.\./.test(es) ||
          K.words(pl).length > 7 || es.length > 95 || giveaway({ t: pl, es })) return;
      const previo = objetivos.get(pl);
      if (!previo || previo.peso < peso) objetivos.set(pl, { pl, texto: t, es, tema, peso, escenas: [] });
    }
    function ejemplo(raw, es, tema, peso = 0) {
      const t = plainOf(raw), k = clave(t), n = K.words(t).length;
      if (!t || !es || es.length > 130 || /…|\.\.\./.test(es) || n < 2 || n > 13) return;
      if (vistos.has(k)) return;
      vistos.add(k);
      const glosas = K.glosas(dic, t) || [];
      // Guardar únicamente unidades completas, en la forma exacta que se oye.
      for (const [forma, sentido] of glosas) {
        const pl = clave(forma);
        if (pl.length < 4 || /[()…/]/.test(sentido) || !(' ' + clave(es) + ' ').includes(' ' + clave(sentido) + ' ')) continue;
        if (typeof dic[pl] !== 'string' || dic[pl] !== sentido) continue;
        objetivo(pl, sentido, tema, peso);
      }
      const frase = { t, es, k, glosas };
      for (const token of new Set(k.split(' '))) {
        if (!ejemplos.has(token)) ejemplos.set(token, []);
        ejemplos.get(token).push(frase);
      }
    }
    const mal = new Set();
    for (const k of Object.keys(l.fallos)) {
      const m = /^card:(.+):\w+$/.exec(k);
      if (m) mal.add(m[1]);
    }
    for (const [id, d] of cardDefs('pl')) {
      const t = plainOf(d.t), st = tarjetas[id];
      if (!t || !d.es || /\d/.test(t)) continue;
      const micro = (l.pron || {})[clave(t)];
      const dificil = mal.has(id) || (st && (st[2] < 200 || (!st[3] && st[4]))) ||
        (micro && micro.n >= 2 && micro.s / micro.n < 60);
      const peso = dificil ? 8 : propias[id] ? 6 : st ? 4 : 3;
      if (!/[,;:]/.test(t) || /[.!?]$/.test(t)) objetivo(t, d.es, d.src, peso);
      ejemplo(t, d.es, d.src, dificil ? 5 : 1);
    }
    const dias = new Set();
    for (const lec of allLessons('pl')) {
      if (!l.lec[lec.id]) continue;
      if (lec.express) dias.add(lec.dia);
      for (const b of lec.bloques || []) {
        if (b.t === 'ej') for (const [t, es] of b.items) ejemplo(t, es, lec.titulo);
        if (b.t === 'tabla' && b.cab) {
          const p = b.cab.indexOf('Polaco'), e = b.cab.indexOf('Español');
          if (p >= 0 && e >= 0) for (const fila of b.filas) ejemplo(fila[p], fila[e], lec.titulo);
        }
      }
      (lec.ejercicios || []).forEach((e, i) => {
        if ((e.t !== 'decir' && e.t !== 'orden') || !e.x || !e.es) return;
        const fallo = l.fallos['ex:' + lec.id + '#' + i];
        if (fallo) objetivo(plainOf(e.x), e.es, lec.titulo, 8);
        ejemplo(e.x, e.es, lec.titulo, fallo ? 5 : 0);
      });
    }
    for (const p of XP('pl')?.responder?.preguntas || []) {
      if (!dias.has(p.dia)) continue;
      for (const [t, es] of p.r) ejemplo(p.q[0] + ' ' + t, p.q[1] + ' ' + es, 'Responder a la familia');
    }
    for (const r of allReadings('pl')) {
      if (!l.lee[r.id] || !r.texto || !r.traduccion) continue;
      const separar = s => s.trim().split(/(?<=[.!?])\s+/);
      const textos = separar(r.texto), traducciones = separar(r.traduccion);
      if (textos.length === traducciones.length) textos.forEach((t, i) => ejemplo(t, traducciones[i], r.titulo, 2));
    }
    for (const b of [...Object.values(l.buscadas || {}), ...Object.values(l.refuerzos || {})]) {
      if (!b.w) continue;
      const pl = clave(b.w), tema = objetivos.get(pl)?.tema || 'Tus palabras';
      const glosa = (K.glosas(dic, b.f) || []).find(x => clave(x[0]) === pl);
      const es = objetivos.get(pl)?.es || glosa?.[1] || b.m || (typeof dic[pl] === 'string' ? dic[pl] : '');
      objetivo(pl, es, tema, b.ok >= 2 ? 2 : b.ultimo ? 12 : 10);
      if (b.f && b.es && !/…$/.test(b.f)) ejemplo(b.f, b.es, tema);
    }
    for (const w of objetivos.values()) {
      const fija = oral.porPalabra.get(w.pl);
      if (fija && K.shareSense(w.es.toLowerCase(), fija.es)) { Object.assign(w, fija); continue; }
      for (const f of ejemplos.get(w.pl.split(' ')[0]) || []) {
        if ((K.wordCount(f.t) < 3 && !/[.!?]$/.test(f.t)) || w.pl === f.k || !(' ' + f.k + ' ').includes(' ' + w.pl + ' ')) continue;
        const g = f.glosas.find(x => clave(x[0]) === w.pl);
        const coincide = g && K.shareSense(w.es.toLowerCase(), g[1].toLowerCase());
        if (!coincide && !(' ' + clave(f.es) + ' ').includes(' ' + clave(w.es) + ' ')) continue;
        w.escenas.push([f.t, f.es]);
      }
      const dificultad = t => (/[.!?]$/.test(t) ? 0 : 80) + Math.abs(5 - K.wordCount(t)) * 5 + t.length / 10;
      w.escenas.sort((a, b) => dificultad(a[0]) - dificultad(b[0]));
    }
    return K.shuffle(Array.from(objetivos.values()), dia);
  }
  function nuevaRondaOral(datos, dia) {
    const curso = cursoOral(dia), s = oral.ronda(datos, dia, curso);
    // Opciones solo de la ronda actual. No guardar en el perfil el catálogo del curso.
    const palabras = curso.concat(oral.banco);
    const frases = [];
    for (const w of palabras) {
      for (const f of w.escenas) frases.push({ pl: f[0], es: f[f.length - 1] });
      if (K.words(w.pl).length >= 3) frases.push(w);
    }
    function opciones(pl, es, candidatas) {
      const r = [es], n = K.wordCount(es), pregunta = es.includes('?');
      const cerca = x => pregunta === x.es.includes('?') && Math.abs(K.wordCount(x.es) - n) <= Math.max(1, n / 2);
      const inicio = parseInt(K.hash(pl + dia), 36) % candidatas.length;
      for (const estricto of [true, false]) {
        for (let j = 0; j < candidatas.length; j++) {
          const x = candidatas[(inicio + j) % candidatas.length];
          if (estricto && !cerca(x)) continue;
          if (K.sameSound('pl', pl, x.pl) || r.some(v => K.normSentence(v) === K.normSentence(x.es) ||
              K.shareSense(v.toLowerCase(), x.es.toLowerCase()))) continue;
          r.push(x.es);
          if (r.length === 3) return r;
        }
      }
      return r;
    }
    for (const w of s.fichas) {
      if (w.opciones) continue;
      w.opciones = opciones(w.pl, w.es, palabras);
      const paso = s.q.find(it => it.pl === w.pl && it.tipo === 'contexto');
      const inicio = paso?.v || 0;
      w.escenas = w.escenas.slice(inicio).concat(w.escenas.slice(0, inicio)).slice(0, 2).map(([t, es]) =>
        [t, '¿Qué has entendido?', ...opciones(t, es, frases), es]);
      for (const it of s.q) if (it.pl === w.pl) it.v = 0;
    }
    return s;
  }
  const fichaOral = (s, pl) => s.fichas?.find(w => w.pl === pl) || oral.porPalabra.get(pl);
  const tareasOrales = d => d?.sinFrase ? ['oido', 'voz'] : oral.tipos;
  function botonOral(label) {
    return `<button class="btn primary wide" data-go="consolidar" data-param="oido" data-course-go="pl">${I.play}${label || 'Consolidar de oído'}</button>`;
  }
  function inicioOral() {
    const s = L('pl').oral?.sesion;
    const enCurso = s && s.dia === today() && s.i < s.q.length;
    const label = enCurso ? `Seguir escuchando · ${s.i + 1} de ${s.q.length}` : 'Empezar a escuchar';
    return `<section class="card oral-inicio"><div><h2>Polaco · Consolidar de oído</h2>
      <p class="muted">Escucha y repasa tus palabras o pulsa «Conversar» para responder a una situación.</p></div>
      <div>${botonOral(label)}<button class="btn ghost wide" data-go="sabes" data-course-go="pl">Mis palabras</button></div></section>`;
  }
  function progresoOral(grupo, abierto) {
    const { datos } = memoriaOral(), dia = today();
    const filas = (grupo || Object.keys(datos)).map(pl => ({
      pl, es: pl === 'już nie mogę się doczekać' && datos[pl]?.es === '¡Estoy deseando que llegue!' ?
        '¡Qué ganas tengo!' : datos[pl]?.es || oral.porPalabra.get(pl)?.es || ''
    }));
    const tipos = Object.keys(oral.etiquetas);
    const marca = x => {
      const texto = !x ? 'Sin comprobar' : x.estado !== 'bien' ? x.estado : x.dias + ' días sin ayuda';
      const simbolo = !x ? '—' : x.estado !== 'bien' ? '↻' : x.dias > 1 ? '✓✓' : '✓';
      return `<td class="${!x ? 'muted' : x.estado === 'bien' ? 'okc' : 'oral-pend'}" title="${texto}"><span aria-hidden="true">${simbolo}</span><span class="sr">${texto}</span></td>`;
    };
    const evaluadas = filas.filter(w => datos[w.pl]?.contexto);
    const retenidas = evaluadas.filter(w => datos[w.pl].contexto.dias >= 2).length;
    const cuerpo = filas.map(w => {
      const d = datos[w.pl] || {}, vence = Math.min(...tareasOrales(d).map(t => d[t]?.vence ?? dia));
      return `<tr><th scope="row"><span lang="pl">${esc(w.pl)}</span><small>${esc(w.es)}</small><small>Repaso · ${vence <= dia ? 'hoy' : K.dayLabel(vence, dia)}</small></th>${tipos.map(t => marca(d[t])).join('')}</tr>`;
    }).join('');
    return `<section class="card oral-res"><h2>${grupo ? 'Tus palabras' : 'Polaco de oído'}</h2>
      ${!filas.length ? '<p>Escucha sin leer, capta la idea en una conversación y prueba a decirlo. Tu progreso aparecerá aquí.</p>' : `
      ${evaluadas.length ? `<p><strong>${retenidas} de ${evaluadas.length}</strong> entendidas en frases sin ayuda en dos días distintos o más.</p>` : ''}
      ${grupo ? '' : '<details data-key="progreso-oido" data-keep' + (abierto ? ' open' : '') + '><summary>Ver mis palabras de oído (' + filas.length + ')</summary>'}
      <table><thead><tr><th>Palabra</th><th>Leer</th><th>Oído</th><th>Frase</th><th>Voz</th></tr></thead><tbody>${cuerpo}</tbody></table>
      <p class="small muted">— Sin comprobar · ↻ Volver a probar · ✓ Sin ayuda en un día · ✓✓ En varios días.</p>
      <p class="small muted">Leer solo cuenta si pides ver la palabra. Voz incluye tu propia valoración.</p>${grupo ? '' : '</details>'}`}
      ${grupo ? '' : botonOral()}</section>`;
  }
  function cancelarMicroOral() {
    if (!microOral) return;
    clearTimeout(microOral.timer);
    microOral = null;
    VO.STT.stop();
  }
  function reproducirTurnoOral() {
    if (charla || !esOral() || !P().ajustes.autoAudio || silent() || microOral) return;
    const s = memoriaOral().sesion, it = s?.q[s.i];
    if (!it || s.resultados[s.i] || it.comparar || (!VO.TTS.ok && !window.VozPro?.enabledFor?.('pl-PL'))) return;
    if (it.tipo === 'voz') sayEs(fichaOral(s, it.pl).es);
    else accionOral('oral-oir');
  }
  function opcionesOrales(it, w) {
    return it.tipo === 'contexto' ? w.escenas[it.v].slice(2, 5) : w.opciones;
  }
  function botonesOrales(it, w, res) {
    const ops = opcionesOrales(it, w);
    return `<div class="opts">${it.orden.map((j, i) => {
      const bien = res && j === 0, mal = res && j !== 0 && res.pick === j;
      const marca = bien ? I.check : mal ? I.cross : i + 1;
      const cls = bien ? ' ok' : mal ? ' bad' : res ? ' dim' : '';
      const nota = bien ? 'Correcta' : mal ? 'Tu elección' : '';
      return `<button type="button" class="opt${cls}" data-act="oral-elegir" data-op="${j}" data-n="${i + 1}"${res ? ' disabled aria-disabled="true"' : ''}>
        <span class="key" aria-hidden="true">${marca}</span><span class="ol">${esc(ops[j])}${nota ? `<small>${nota}</small>` : ''}</span></button>`;
    }).join('')}</div>`;
  }
  function modeloOral(w, texto, escena) {
    const linea = (t, es) => `<div class="oral-modelo"><p class="big"><span class="t" lang="pl">${esc(t)}</span> ${sayBtn('pl', t)}</p>
      <p>${esc(es)}</p>
      ${t === texto && w.pl === 'już nie mogę się doczekać' ? '<p class="oral-nota">También vale «¡Ya no puedo esperar más!». Expresa ilusión. En el diálogo, Pablo tiene ganas de que llegue el día del viaje.</p>' : ''}
      ${pronHtml('pl', t, 'fb-pron')}${glosasHtml('pl', t)}${porqueHtml('pl', t)}</div>`;
    return `<section class="card oral-modelos">${escena ? linea(escena[0], escena[5]) : ''}${linea(texto, w.es)}
      ${w.tema ? `<p class="muted small">De tu curso · ${esc(w.tema)}</p>` : ''}</section>`;
  }
  // Las rondas ya guardadas conservan el orden y las respuestas dadas.
  function actualizarFichaOral(w) {
    if (w.pl === 'już nie mogę się doczekać' && w.es === '¡Estoy deseando que llegue!') {
      w.es = w.opciones[0] = '¡Qué ganas tengo!';
    }
  }
  // La conversación vive solo durante esta visita. El historial de palabras y
  // el punto de la ronda no cambian aunque el alumno se quede sin respuesta.
  let charla = null;
  function cerrarCharla() {
    charla?.peticion?.abort();
    charla = null;
  }
  function hablarCharla(lento) {
    if (charla && !silent() && !microOral) say('pl', charla.turno.pl, { masDespacio: lento });
  }
  function abrirCharla(m) {
    const s = m.sesion, recientes = m.escenas || [];
    const e = window.DialogoPl.elegir(s.palabras.concat((s.fichas || []).map(w => w.tema || '')), recientes);
    m.escenas = recientes.concat(e.id).slice(-5);
    ST.mark('pl');
    charla = { sesion:s, historia:[], turno:e.inicio, fase:'decir' };
    render({top:true});
    if (P().ajustes.autoAudio) hablarCharla();
  }
  function vistaCharla(d) {
    const t = d.turno, r = d.revision, primero = !d.historia.length, mic = micOk('pl');
    setAct(d.fase === 'decir' && !microOral ? 'aud' : 'rit');
    const btn = (act, label, cls = '') => `<button type="button" class="btn ${cls}" data-act="oral-charla-${act}">${label}</button>`;
    const linea = (pl, es) => `<div class="oral-modelo"><p class="big"><span class="t" lang="pl">${esc(pl)}</span> ${sayBtn('pl', pl)}</p>${es ? `<p>${esc(es)}</p>` : ''}</div>`;
    const audio = `<div class="row-btns">${btn('oir', I.play + ' Escuchar', 'primary')}${btn('lento', 'Más despacio')}</div>`;
    let h = `<div class="player oral-turno charla" data-key="dialogo-${d.historia.length}-${d.fase}">
      <div class="itype">Conversación · turno ${primero ? 1 : 2} de 2</div>`;
    if (d.aviso) h += `<p class="oral-nota" role="status">${esc(d.aviso)}</p>`;
    if (d.peticion) {
      h += `<p role="status">Claude está revisando tu respuesta…</p>${btn('cancelar-ia','Cancelar')}</div>`;
      return h;
    }
    if (microOral) {
      h += `<div class="oral-grabando" role="status"><p>Te escucho en polaco…</p>
        <div class="row-btns">${btn('parar','Terminar','primary')}${btn('cancelar','Cancelar')}</div></div>`;
    } else if (d.fase === 'decir') {
      h += `<h2>${primero ? '¿Qué pasa y qué le dirías?' : '¿Qué te ha contestado?'}</h2>
        ${audio}<p>Piensa qué has entendido y contesta en voz alta en polaco. Con dos palabras vale.</p>
        <div class="card">${mic ? btn('micro', I.mic + ' Responder con micro', 'primary wide') +
          '<p class="small muted">Es opcional. El navegador puede enviar tu voz a su proveedor.</p>' : ''}
          ${btn('escribir', 'Ya lo he dicho · Escribir', mic ? 'wide' : 'primary wide')}</div>
        ${d.pista ? `<p class="oral-nota">${esc(t.pista)}</p>` : ''}
        ${d.leer ? linea(t.pl, d.traducir && t.es) : ''}
        <div class="row-btns">${d.pista ? '' : btn('pista','Dame una pista','ghost')}
        ${!d.leer ? btn('leer','Ver lo que dijo','ghost') : !d.traducir ? btn('traducir','Traducir','ghost') : ''}
        ${btn('ayuda','No me sale','ghost')}</div>`;
    } else if (d.fase === 'escribir') {
      h += `<h2>¿Qué le has dicho?</h2>
        <p>Escríbelo de memoria. Puedes usar el teclado español.${d.voz ? ' Después verás qué captó el micro.' : ''}</p>
        <label class="field"><span>Tu respuesta en polaco</span>
        <textarea id="dialogo-pl" lang="pl" maxlength="300" rows="2" data-keep autocomplete="off" spellcheck="false">${esc(d.borrador || '')}</textarea></label>
        <p class="muted small">Antes de revisar, piensa qué palabra te hizo responder así.</p>
        ${btn('revisar','Revisar juntos','primary wide')}
        ${d.voz ? btn('voz','Usar solo mi voz','wide') : ''}
        ${aiReady() ? `<div>${btn('ia','Revisar con Claude','wide')}<p class="small muted">Solo al pulsar aquí se envía el diálogo escrito a Claude con tu clave. Tiene coste de API.</p></div>` : ''}
        <div class="row-btns">${btn('reintentar','Volver a decirlo','ghost')}${btn('ayuda','No me sale','ghost')}</div>`;
    } else {
      h += `<h2>${r.repetir ? 'Vamos más despacio' : '¿Qué pista te ayudó?'}</h2>
        ${d.voz ? `<p>El micro captó «${esc(d.voz)}».</p>` : ''}
        ${d.escrito ? `<p>Escribiste «${esc(d.escrito)}».</p>` : ''}
        <p role="status">${r.ia ? 'Claude · ' : ''}${esc(r.nota)}</p>`;
      if (!r.repetir) {
        h += `<section class="card oral-modelos">${linea(t.pl, t.es)}<p class="oral-nota">${esc(t.clave)}</p></section>`;
        if (r.ejemplo && d.escrito && K.typedMatch(d.escrito, r.ejemplo).folded) {
          h += correccionHtml('pl', d.escrito, r.ejemplo, 'escrito');
        }
        if (r.ejemplo) h += `<section class="card"><p class="small muted">${r.ia ? 'Tu idea en polaco' : 'Una respuesta posible'}</p>${linea(r.ejemplo)}</section>`;
      }
      const repetir = r.repetir || r.aclarar;
      if (repetir) h += btn('reintentar', r.repetir ? 'Repetir más despacio' : 'Intentarlo otra vez', 'primary wide');
      if (r.sigue) h += btn('seguir', r.aclarar ? 'Seguir con el ejemplo' : 'Escuchar qué responde ' + I.next, repetir ? 'wide' : 'primary wide');
      else if (!primero) h += btn('otra','Otra conversación', repetir ? 'wide' : 'primary wide');
      if (!repetir) h += btn('reintentar','Volver a intentarlo','ghost wide');
    }
    return h + btn('volver', 'Volver a la ronda', 'ghost wide') + '</div>';
  }

  async function revisarCharlaIA(d) {
    const ctl = d.peticion = new AbortController();
    const reloj = setTimeout(() => ctl.abort(), 25000);
    render();
    try {
      const r = await window.DialogoPl.tutor(AI, P().ajustes.ia, d.historia, d.turno, d.escrito, ctl.signal);
      if (charla !== d || d.peticion !== ctl || ctl.signal.aborted) return;
      d.revision = r; d.fase = 'revisar';
    } catch (e) {
      if (charla !== d || d.peticion !== ctl) return;
      d.aviso = AI.message(e) || 'La revisión tardó demasiado. Puedes revisar sin Claude.';
    } finally {
      clearTimeout(reloj);
      if (charla === d && d.peticion === ctl) { d.peticion = null; render({top:true}); }
    }
  }

  function accionCharla(act, m) {
    if (act === 'abrir' && !charla && !microOral) {
      VO.TTS.stop(); avisoOral = ''; abrirCharla(m); return;
    }
    const d = charla;
    if (!d || d.sesion !== m.sesion) return;
    d.aviso = '';
    if (act === 'volver') {
      cancelarMicroOral(); VO.TTS.stop(); cerrarCharla(); render({top:true}); return;
    }
    if (d.peticion) {
      if (act === 'cancelar-ia') { d.peticion.abort(); d.peticion = null; render(); }
      return;
    }
    if (microOral) {
      if (act === 'parar') VO.STT.stop();
      if (act === 'cancelar') { cancelarMicroOral(); render(); }
      return;
    }
    if (act === 'oir' || act === 'lento') return hablarCharla(act === 'lento');
    VO.TTS.stop();
    if (act === 'otra' && d.historia.length && d.revision) return abrirCharla(m);
    if (act === 'reintentar' || (act === 'seguir' && d.revision?.sigue)) {
      const avanza = act === 'seguir', lento = !!d.revision?.repetir;
      // Nunca incorporar dictados al contexto que podría pedir el tutor.
      const historia = avanza ? [{ pregunta:d.turno.pl, respuesta:d.revision.aclarar ? d.revision.ejemplo : d.escrito || '' }] : d.historia;
      charla = { sesion:d.sesion, historia, turno:avanza ? d.revision.sigue : d.turno, fase:'decir' };
      render({top:true}); hablarCharla(lento); return;
    }
    if (act === 'micro' && micOk('pl') && d.fase === 'decir') {
      return escucharOral(courseOf('pl').oido, (oidas, error) => {
        if (charla !== d || d.sesion !== m.sesion || !esOral()) return;
        d.voz = oidas[0]?.trim().slice(0,300);
        if (d.voz) d.fase = 'escribir';
        else d.aviso = (error || 'No he podido oírte.') + ' Puedes decirlo sin micro y escribirlo.';
        render({top:true});
      });
    }
    if (['pista','leer','traducir'].includes(act)) d[act] = true;
    if (act === 'escribir') d.fase = 'escribir';
    if (act === 'ayuda') {
      d.revision = { nota:'Escucha de nuevo y prueba a decirlo con tus palabras.', aclarar:true,
        ejemplo:d.turno.opciones[0]?.ejemplo, sigue:d.turno.opciones[0]?.sigue };
      d.fase = 'revisar';
    }
    if (['revisar','voz','ia'].includes(act) && d.fase === 'escribir') {
      d.escrito = act === 'voz' ? '' : ($('#dialogo-pl')?.value || '').trim().slice(0,300);
      d.borrador = d.escrito;
      const texto = act === 'voz' ? d.voz : d.escrito;
      if (!texto) { d.aviso = 'Escribe al menos una palabra o pulsa «No me sale».'; render(); return; }
      if (act === 'ia' && aiReady()) return revisarCharlaIA(d);
      d.revision = window.DialogoPl.revisar(d.turno, texto);
      d.fase = 'revisar';
    }
    render({top:true});
  }

  function vOral() {
    ui.flow = true;
    const m = memoriaOral(), dia = today();
    const head = flowBar('Consolidar de oído · polaco', 'practicar');
    if (charla && charla.sesion === m.sesion && charla.sesion.dia === dia) return head + vistaCharla(charla);
    if (charla) { cancelarMicroOral(); cerrarCharla(); }
    if (!m.sesion || m.sesion.dia !== dia || !m.sesion.q.length || (!m.sesion.fichas && !m.sesion.resultados.length)) {
      m.sesion = nuevaRondaOral(m.datos, dia);
      ST.mark('pl');
    }
    const s = m.sesion, it = s.q[s.i], res = s.resultados[s.i];
    if (esOral() && it) setAct(it.tipo === 'voz' ? 'rit' : 'aud');
    const conversar = silent() || microOral ? '' :
      `<button type="button" class="btn ${it ? 'small' : 'primary wide'}" data-act="oral-charla-abrir">Conversar</button>`;
    if (!it) {
      const hayMas = s.i > 0 && oral.ronda(m.datos, dia, cursoOral(dia)).q.length > 0;
      return head + `<div class="player"><h2>${s.i ? 'Ronda terminada' : 'Al día'}</h2>
        <p>${hayMas ? 'Puedes dejarlo aquí. Al volver, lo pendiente va primero.' : 'Ya has hecho lo de hoy. Vuelve el día que indica cada palabra para probar sin pistas.'}</p>
        ${conversar}
        ${progresoOral(s.palabras.length ? s.palabras : Object.keys(m.datos))}
        ${hayMas ? '<button class="btn wide" data-act="oral-nueva">Otra ronda</button>' : ''}
        <button class="btn ghost wide" data-go="progreso">Ver todo mi progreso</button></div>`;
    }
    if (silent()) return head + '<div class="card"><p>Para practicar de oído necesitas sonido.</p><button class="btn primary" data-act="silencio">Quitar silencio</button></div>';
    if (!VO.TTS.ok && !window.VozPro?.enabledFor?.('pl-PL') && !res && it.tipo !== 'voz') {
      return head + '<div class="card"><p>No hay voz polaca disponible en este navegador. Puedes seguir practicando con tus frases.</p><div class="row-btns"><button class="btn" data-go="ajustes">Ajustes de voz</button><button class="btn primary" data-go="consolidar">Consolidar</button></div></div>';
    }
    const w = fichaOral(s, it.pl), frase = it.tipo === 'contexto', voz = it.tipo === 'voz';
    const pregunta = frase ? w.escenas[it.v][1] : '';
    const texto = w.texto || w.pl;
    actualizarFichaOral(w);
    const modelo = () => modeloOral(w, texto, frase ? w.escenas[it.v] : null);
    const n = s.i + (res ? 1 : 0), total = s.q.length;
    const fase = it.leer ? 'Lectura' : voz ? 'Habla en polaco' : frase ? 'Escucha una frase' : 'De oído';
    let h = head + `<div class="player oral-turno" data-key="oral-${s.i}">
      <div class="ply-top"><div class="bar" role="progressbar" aria-label="Ejercicios hechos" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${total}"><i style="width:${pct(n, total)}%"></i></div><span class="muted num">${s.i + 1} / ${total}</span></div>
      <div class="oral-fase"><div class="itype">${fase}${it.reintento ? ' · otra oportunidad' : ''}</div>${conversar}</div>`;
    const titulo = voz ? `¿Cómo dices «${esc(w.es)}» en polaco?` : frase ? esc(pregunta) : '¿Qué significa?';
    let barra = '';
    if (res) {
      const bien = res.ok ?? (res.estado !== 'repasar');
      const acierto = res.estado === 'con ayuda' ? '¡Correcto con ayuda!' : res.dias > 1 ? '¡Lo has recordado otro día!' : '¡Correcto!';
      const mensaje = bien ? acierto : res.omitida ? 'Vamos a repasarla' : 'Esta es la respuesta correcta';
      const nota = it.leer ? 'Cuenta como lectura. Volverás a escucharla sin texto.' :
        bien && res.estado === 'bien' ? '' : it.reintento ? 'La repasaremos otro día.' : 'Volverá a salir en esta ronda.';
      h += `<div role="status"><p class="fb-msg ${bien ? 'okmsg' : 'midmsg'}">${bien ? I.check : ''}${mensaje}</p>
        ${nota ? `<p class="muted small">${nota}</p>` : ''}</div>`;
      if (!voz && it.orden) h += `<p class="q">${titulo}</p>` + botonesOrales(it, w, res);
      h += modelo();
      barra = actbar(`<div class="actbar-btns"><button id="main-act" class="btn primary big" data-act="oral-sigue">${s.i + 1 < total ? 'Continuar' : 'Ver mis palabras'} ${I.next}</button></div>`, bien ? 'ok' : '');
    } else {
      h += `<h2>${titulo}</h2>`;
      const micro = micOk('pl');
      const aviso = avisoOral ? `<p role="status" class="oral-nota">${esc(avisoOral)}</p>` : '';
      const hablar = `<button type="button" class="btn ${voz ? 'primary wide' : ''}" data-act="oral-micro">${I.mic} ${voz ? 'Hablar en polaco' : 'Responder por voz'}</button>`;
      const privacidad = '<p class="small muted">El micro es opcional. El navegador puede enviar tu voz a su proveedor.</p>';
      if (microOral) {
        h += `<div class="oral-grabando" role="status"><p>${voz ? 'Te escucho en polaco…' : 'Di el número de la opción en español.'}</p>
          <div class="row-btns"><button class="btn primary" data-act="oral-parar">${I.mic} Terminar</button>
          <button class="btn" data-act="oral-cancelar">Cancelar</button></div></div>`;
      } else h += aviso;
      if (voz) {
        if (it.comparar) {
          h += '<p>¿Te salió antes de mirar?</p><div class="row-btns"><button class="btn primary" data-act="oral-si">Sí, la dije</button><button class="btn" data-act="oral-no">Me costó</button></div>' + modelo();
        } else {
          if (!microOral) h += micro ? hablar + privacidad : '<p>Dilo en voz alta. Después comprueba tu respuesta sin micro.</p>';
          h += `<button class="btn wide${micro ? '' : ' primary'}" data-act="oral-comparar">Comparar sin micro</button>
            <button class="btn ghost wide" data-act="oral-no">No me sale</button>`;
        }
      } else {
        if (!microOral) h += `<div class="row-btns"><button class="btn primary" data-act="oral-oir">${I.play}${it.played ? 'Repetir' : 'Escuchar'}</button>
          <button class="btn" data-act="oral-lento">Más despacio</button></div>`;
        if (it.played) {
          if (it.leer) h += `<p class="big" lang="pl">${esc(texto)}</p>`;
          if (!microOral) h += `<p class="muted">Toca una respuesta${micro ? ' o usa el micro para decir el número en español' : ''}.</p>`;
          h += botonesOrales(it, w, null);
          h += `<div class="row-btns">${micro && !microOral ? hablar : ''}
            ${!frase && !it.leer ? '<button class="btn ghost" data-act="oral-leer">Ver palabra</button>' : ''}
            <button class="btn ghost" data-act="oral-no">No lo sé</button></div>${micro && !microOral ? privacidad : ''}`;
        } else h += '<p class="muted">Pulsa Escuchar para oír el audio y ver las respuestas.</p>';
      }
    }
    if (!s.fichas && !microOral) h += '<button class="btn ghost wide" data-act="oral-mezclar">Pasar a mis lecciones</button>';
    return h + '</div>' + barra;
  }

  function accionOral(act, el) {
    if (!esOral() || silent()) return;
    const m = memoriaOral(), s = m.sesion;
    if (!s || s.dia !== today()) { cancelarMicroOral(); avisoOral = ''; render(); return; }
    const it = s.q[s.i], res = s.resultados[s.i];
    const guardar = () => { ST.mark('pl'); render({ top: true }); };
    if (act.startsWith('oral-charla-')) return accionCharla(act.slice('oral-charla-'.length), m);
    if (charla) return;
    if ((!it && act === 'oral-nueva') || (!s.fichas && act === 'oral-mezclar' && !microOral)) {
      VO.TTS.stop(); avisoOral = ''; m.sesion = null; guardar(); reproducirTurnoOral(); return;
    }
    if (!it) return;
    if (res) {
      if (act !== 'oral-sigue') return;
      VO.TTS.stop(); avisoOral = ''; s.i++; guardar(); reproducirTurnoOral(); return;
    }
    const voz = it.tipo === 'voz', contexto = it.tipo === 'contexto', w = fichaOral(s, it.pl);
    actualizarFichaOral(w);
    const sonido = contexto ? w.escenas[it.v][0] : (w.texto || w.pl);
    const completar = (ok, pick) => {
      cancelarMicroOral();
      avisoOral = '';
      const x = oral.terminarPaso(m.datos, s, ok, it.ayuda);
      if (!x) return;
      const resultado = s.resultados[s.i];
      resultado.ok = ok;
      if (pick != null) resultado.pick = pick;
      if (!ok && pick == null) resultado.omitida = true;
      Object.assign(m.datos[it.pl], { es: w.es, sinFrase: !w.escenas.length });
      logEx('pl', ok, 'oral-' + (it.leer ? 'leer' : it.tipo));
      guardar(); focusMain();
      if (P().ajustes.autoAudio) say('pl', sonido);
    };
    if (act === 'oral-parar') {
      if (microOral) VO.STT.stop();
      return;
    }
    if (act === 'oral-cancelar') { cancelarMicroOral(); avisoOral = ''; render(); return; }
    if (act === 'oral-no') return completar(false);
    if (!voz) {
      if (act === 'oral-oir' || act === 'oral-lento') {
        cancelarMicroOral();
        if (!it.played) it.orden = K.shuffle([0, 1, 2], Math.floor(Math.random() * 233279) + 1);
        it.played = true;
        if (act === 'oral-lento') it.ayuda = true;
        say('pl', sonido, { masDespacio: act === 'oral-lento' });
        guardar(); return;
      }
      if (!it.played) return;
      if (act === 'oral-elegir') {
        const j = Number(el.dataset.op);
        if (it.orden.includes(j)) completar(j === 0, j);
        return;
      }
      if (act === 'oral-leer' && !contexto && !it.leer) {
        cancelarMicroOral(); avisoOral = '';
        oral.anotar(m.datos, it.pl, 'oido', s.dia, false, false);
        m.datos[it.pl].es = w.es;
        it.leer = true; guardar(); return;
      }
    } else {
      if (it.comparar) { if (act === 'oral-si') completar(true); return; }
      if (act === 'oral-comparar') {
        cancelarMicroOral(); avisoOral = ''; it.comparar = true; guardar(); say('pl', sonido); return;
      }
    }
    if (act !== 'oral-micro' || !micOk('pl') || microOral) return;
    avisoOral = '';
    escucharOral(voz ? courseOf('pl').oido : 'es-ES', (oidas, error) => {
      if (!esOral() || s !== m.sesion || it !== s.q[s.i] || today() !== s.dia) { render(); return; }
      if (voz && oidas.some(t => K.plFold(t) === K.plFold(it.pl) || K.typedMatch(t, it.pl).folded)) return completar(true);
      if (!voz && oidas.length) {
        const j = oral.opcionDicha(oidas[0], it.orden, opcionesOrales(it, w));
        if (j != null) return completar(j === 0, j);
      }
      avisoOral = (oidas.length ? `El micro entendió «${oidas[0]}».` : error || 'No he podido oírte.') +
        (voz ? ' Prueba otra vez o compara con el audio.' : ' Puedes tocar una opción.') + ' No cuenta como fallo.';
      render();
    });
  }

  function escucharOral(idioma, fin) {
    VO.TTS.stop();
    const token = microOral = {};
    let oidas = [], error = '';
    render({ top: true });
    // Incluso si el navegador omite onend, siempre quedan disponibles el toque y la comparación.
    token.timer = setTimeout(() => {
      if (microOral !== token) return;
      cancelarMicroOral(); fin([], 'No se recibió audio.');
    }, 17000);
    VO.STT.listen(idioma, {
      maxMs: 12000,
      onresult: alts => { oidas = alts; },
      onerror: err => { error = sttError(err); },
      onend: () => {
        if (microOral !== token) return;
        clearTimeout(token.timer); microOral = null;
        fin(oidas, error);
      }
    });
  }

  function vSabes() {
    const c = ui.course, g = sabesGrupos(c), B = buscadas(c), bs = Object.keys(B).map(k => B[k]).sort((a, z) => ((z.u || '') > (a.u || '') ? 1 : (z.u || '') < (a.u || '') ? -1 : 0));
    let h = backBtn('practicar', 'Practicar') + `<h1 class="page">Lo que sabes</h1>`;
    const total = g.cuestan.length + g.casi.length + g.salen.length;
    if (c === 'pl') h += progresoOral(null, true);
    if (!total && !bs.length && c !== 'pl') return h + `<div class="card center empty"><p class="big">Aún no hay nada.</p><p class="muted">Repasa tus tarjetas: aquí verás qué te sale y qué no.</p><button class="btn primary" data-go="repasar">Ir a las tarjetas</button></div>`;
    const li = x => { const pl = plainOf(x.t) || x.t; return `<li>${sayBtn(c, pl)}<span class="t" lang="${c}">${esc(x.t)}</span><span class="muted">${esc(x.es)}</span></li>`; };
    const lista = (xs, max) => `<ul class="mini-cards sabes-l">${xs.slice(0, max).map(li).join('')}</ul>${xs.length > max ? `<p class="small muted">y ${xs.length - max} más.</p>` : ''}`;
    if (total) {
      h += `<p class="muted">Tus ${total} tarjetas vistas${g.nuevas ? ` (y ${g.nuevas} aún sin estrenar)` : ''}, según te van al repasarlas, al decirlas del español y con el micro. En las tarjetas las reconoces; allí tendrás que decirlas.</p>
        <div class="sabes-bar" aria-hidden="true"><i class="mal" style="width:${pct(g.cuestan.length, total)}%"></i><i class="casi" style="width:${pct(g.casi.length, total)}%"></i><i class="bien" style="width:${pct(g.salen.length, total)}%"></i></div>`;
      h += `<section class="card sabes-g"><h2><span class="dot mal"></span>Te cuestan <span class="num muted">${g.cuestan.length}</span></h2><p class="small muted">Las que has fallado y aún no has acertado (también al decirlas, la última vez), las que acabas de olvidar, las que marcas «Difícil» y las que el micro no te entiende.</p>
        ${g.cuestan.length ? `<button class="btn primary wide" data-act="ses-new" data-kind="consolidar" data-ficha="cuestan">Practicar estas</button>` + lista(g.cuestan, 60) : '<p class="hint">Ninguna. ¡Bien!</p>'}</section>`;
      h += `<section class="card sabes-g"><h2><span class="dot casi"></span>Casi <span class="num muted">${g.casi.length}</span></h2><p class="small muted">Las vas sabiendo, pero aún no del todo: las reconoces, pero no te han salido al decirlas del español${g.sinDecir ? ` (${g.sinDecir} sin intento registrado)` : ''}, o aún no las has acertado dos veces seguidas en las tarjetas.</p>
        ${g.casi.some(x => !x.rec) ? `<button class="btn wide" data-act="ses-new" data-kind="consolidar" data-ficha="casi">Decir estas</button>` : ''}<details data-keep data-key="sabes-casi"><summary class="small">Verlas</summary>${lista(g.casi, 80)}</details></section>`;
      h += `<details class="card sabes-g" data-keep data-key="sabes-bien"><summary><h2><span class="dot bien"></span>Te salen <span class="num muted">${g.salen.length}</span></h2></summary><p class="small muted">Las reconoces (dos repasos o más seguidos bien) y, la última vez que las dijiste del español, te salieron a la primera. Lo que basta con entender, con reconocerlo. En Consolidar también salen, de vez en cuando, para que no se vayan.</p>${lista(g.salen, 120)}</details>`;
    }
    if (bs.length) {
      const sabe = b => (b.ok || 0) >= 2;
      h += `<section class="card sabes-g"><h2>Palabras que has buscado <span class="num muted">${bs.length}</span></h2><p class="small muted">Las que tocas para ver qué significan. Vuelven en Consolidar, con su frase, hasta que las aciertas dos veces.</p>
        <ul class="mini-cards sabes-l">${bs.slice(0, 80).map(b => `<li>${sayBtn(c, b.w)}<span class="t" lang="${c}">${esc(b.w)}</span><span class="muted">${esc(b.m || '')}${sabe(b) ? ' · <b class="okc">ya te sale</b>' : b.n > 1 ? ` · buscada ${b.n} veces` : ''}</span></li>`).join('')}</ul></section>`;
    }
    h += `<div class="row-btns center"><button class="btn primary" data-act="ses-new" data-kind="consolidar">Consolidar: una ronda</button></div>`;
    return h;
  }
  function vPracticar() {
    const c = ui.course, cc = cardCounts(c), acc = accuracy(c, 7), nerr = errCount(c), ms = PLY['M:' + c], hear = canHear(c);
    const has = cc.total >= 3 || practiceBank(c).exs.length > 0;
    let h = `<h1 class="page">Practicar ${esc(lower(c))}</h1>`;
    if (!enCurso(c)) h += pausedBanner(c);
    if (c === 'pl') h += inicioOral();
    h += `<div class="hub">`;
    if (canWrite(c)) {
      const cs = PLY['C:' + c], pendientes = c === 'pl' ? pendientesPl().length : 0;
      h += `<section class="card hub-card consolidar-card"><div class="hub-top"><span class="hub-ico">${I.mic}</span><div><h2>Consolidar</h2><p class="muted">Del español al ${esc(lower(c))}, en rondas de 10, con todo lo que has visto. Primero lo que fallas, lo que tardas en decir y las palabras que has buscado. Lo que no te sale vuelve a los pocos ejercicios y en la ronda siguiente.</p></div></div>
        ${!has ? '<p class="hint">Termina tu primera lección para tener con qué practicar.</p>' : cs && !cs.done ? `<div class="row-btns"><button class="btn primary" data-go="consolidar">Seguir (${Object.keys(cs.fin).length}/${cs.items.length})</button><button class="btn" data-act="ses-new" data-kind="consolidar">Empezar otra</button></div>` : `<button class="btn primary wide" data-act="ses-new" data-kind="consolidar">Empezar</button>`}
        ${pendientes && !(cs && !cs.done) ? `<button class="btn wide" data-act="ses-new" data-kind="consolidar" data-ficha="palabras">Solo palabras pendientes (${pendientes})</button>` : ''}
        <button class="btn ghost wide" data-go="sabes">Lo que sabes y lo que no</button></section>`;
    }
    const pend = cc.due + cc.fresh;
    h += `<section class="card hub-card"><div class="hub-top"><span class="hub-ico">${I.cards}</span><div><h2>Tarjetas</h2><p class="muted">${cc.total ? (pend ? `<strong>${pend}</strong> para hoy · ${cc.learned} aprendidas` : `Al día · ${cc.learned} aprendidas`) : 'Termina una lección para tener tarjetas.'}</p></div></div>
      ${cc.total ? `<button class="btn ${pend ? 'primary' : ''} wide" data-go="repasar">${pend ? 'Repasar tarjetas' : 'Abrir tarjetas'}</button>` : `<button class="btn wide" data-go="leccion">Ir a la lección</button>`}</section>`;
    h += `<section class="card hub-card"><div class="hub-top"><span class="hub-ico">${I.spark}</span><div><h2>Ejercicios variados</h2><p class="muted">Unos 15 con lo que ya has aprendido: significado, al revés, escucha, ordenar, huecos${hear ? ' y decir' : ''}. Insisten en lo que te cuesta.</p></div></div>
      ${!has ? '<p class="hint">Termina tu primera lección para tener con qué practicar.</p>' : ms && !ms.done ? `<div class="row-btns"><button class="btn primary" data-go="ejercicios">Seguir (${Object.keys(ms.fin).length}/${ms.items.length})</button><button class="btn" data-act="ses-new" data-kind="mezcla">Empezar otra</button></div>` : `<button class="btn primary wide" data-act="ses-new" data-kind="mezcla">Empezar</button>`}</section>`;
    const nr = nextReading(c), rds = allReadings(c).filter(r => !r.pend), leidas = rds.filter(r => L(c).lee[r.id]).length;
    h += `<section class="card hub-card leer-card"><div class="hub-top"><span class="hub-ico">${I.book}</span><div><h2>Leer</h2><p class="muted">${nr ? `Textos cortos con lo que ya sabes: lo escuchas, tocas una palabra para ver qué es y contestas. Ahora: <strong class="t" lang="${c}">${esc(nr.titulo)}</strong>${nr.express ? `, del día ${nr.dia} del plan` : ''}.${leidas ? ` Llevas ${leidas} de ${rds.length}.` : ''}` : rds.length ? `Has leído las ${rds.length} lecturas que tienes.` : 'Aún no hay lecturas.'}</p></div></div>
      ${nr ? `<button class="btn wide" data-go="lectura" data-param="${esc(nr.id)}">Leer</button>` : `<button class="btn wide" data-go="aprender">Ver en Aprender</button>`}</section>`;
    if (pzFichas(c).length) h += `<section class="card hub-card piezas-card"><div class="hub-top"><span class="hub-ico">${I.spark}</span><div><h2>Piezas</h2><p class="muted">Cómo se forman las palabras: la raíz, lo de delante y el final, que dice quién o «de qué». <span class="t" lang="${c}">Żeby·śmy</span>: para que + nosotros. ${pzFichas(c).length} fichas, con preguntas.</p></div></div>
      <button class="btn wide" data-go="piezas">Ver las piezas</button></section>`;
    h += `<section class="card hub-card"><div class="hub-top"><span class="hub-ico err-ico">${I.cross}</span><div><h2>Tus errores${nerr ? ` <span class="pill num">${nerr}</span>` : ''}</h2><p class="muted">Lo que has fallado en los ejercicios y lo que te han corregido. Cada acierto lo quita de la lista.</p></div></div>
      ${nerr ? `<button class="btn wide" data-act="ses-new" data-kind="errores">Practicar mis errores</button>` : '<p class="hint">Nada pendiente. ¡Bien!</p>'}</section></div>`;
    h += `<p class="hint center">${acc.n ? `Últimos 7 días: <strong>${pct(acc.ok, acc.n)} %</strong> de aciertos en ${acc.n} ejercicios.` : 'Tus aciertos de la semana aparecerán aquí y en Progreso.'}</p>`;
    return h;
  }
  const SES_HUB = { hablar: 'hablar', piezas: 'piezas', consolidar: 'practicar', contesta: 'hablar', ensayo: 'hablar' };
  function vSesion(kind) {
    const c = ui.course, s = sessionFor(kind, c, false), title = kind === 'errores' ? 'Tus errores' : kind === 'hablar' ? 'Hablar a tu ritmo' : kind === 'piezas' ? 'Piezas' : kind === 'consolidar' ? 'Consolidar' + (s && s.ronda > 1 ? ' · ronda ' + s.ronda : '') : kind === 'contesta' ? ((XP(c) || {}).responder || {}).titulo || 'Responder' : kind === 'ensayo' ? (ensayoDe(c) || {}).titulo || 'Ensayo' : 'Ejercicios variados';
    const hub = SES_HUB[kind] || 'practicar';
    if (!s) return backBtn(hub, kind === 'hablar' || kind === 'contesta' || kind === 'ensayo' ? 'Hablar' : kind === 'piezas' ? 'Piezas' : 'Practicar') + `<h1 class="page">${title}</h1><div class="card center empty"><p class="big">${kind === 'errores' ? 'No tienes errores pendientes.' : kind === 'hablar' && !canWrite(c) ? `En ${esc(lower(c))} no hay frases que decir.` : 'Aún no hay nada que practicar.'}</p><p class="muted">${kind === 'errores' ? 'Lo que falles en los ejercicios aparecerá aquí.' : 'Termina tu primera lección y vuelve.'}</p><button class="btn primary" data-go="${kind === 'errores' ? 'practicar' : 'leccion'}">${kind === 'errores' ? 'Volver a Practicar' : 'Ir a la lección'}</button></div>`;
    ui.flow = true;
    const head = flowBar(`${title} · ${esc(lower(c))}`, hub);
    if (s.done) return head + sesionResumen(s, kind);
    ui.ply = s;
    const p = playerParts(s), rp = kind === 'contesta' ? (XP(c) || {}).responder : kind === 'ensayo' ? ensayoDe(c) : null;
    return head + (rp && rp.intro && s.i === 0 && !s.st.res ? `<p class="hint ct-intro">${esc(rp.intro)}</p>` : '') + p.body + p.bar;
  }
  function sesionResumen(s, kind) {
    const sc = plyScore(s), mins = Math.max(1, Math.round((Date.now() - s.t0) / 60000));
    if (kind === 'consolidar') return rondaResumen(s, sc, mins);
    if (kind === 'contesta') return chuletaResumen(s, sc, mins);
    if (kind === 'ensayo') return ensayoResumen(s, sc, mins);
    const wrong = s.items.filter((it, i) => s.r[i] === 0);
    let h = `<section class="paso resumen" data-key="ses-fin-${esc(s.key)}-${s.t0}"><div class="card center done-card"><span class="done-badge">${I.check}</span><h2>Sesión terminada</h2><p class="score num">${sc.ok} de ${sc.n}</p><p class="muted">bien a la primera · ${mins} min</p></div>`;
    if (wrong.length) h += `<h2>Lo que más te ha costado</h2>${costoHtml(s.c, wrong)}<p class="hint">Lo que fallaste queda en Tus errores hasta que lo aciertes en otra sesión.</p>`;
    h += '</section>';
    return h + actbar(`<div class="actbar-btns"><button class="btn" data-act="close" data-to="${SES_HUB[kind] || 'practicar'}">Volver</button><button class="btn primary big" id="main-act" data-act="ses-new" data-kind="${kind}">Otra sesión${I.next}</button></div>`);
  }
  // Una ronda de Consolidar: lo que te ha salido a la primera y lo que no (que vuelve primero en la siguiente).
  function rondaResumen(s, sc, mins) {
    const c = s.c, bien = s.items.filter((it, i) => s.r[i] === 1 && !it.escalon), mal = s.items.filter((it, i) => s.r[i] === 0 && !it.escalon);
    let h = `<section class="paso resumen" data-key="ses-fin-${esc(s.key)}-${s.t0}"><div class="card center done-card"><span class="done-badge">${I.check}</span><h2>Ronda ${s.ronda || 1} terminada</h2><p class="score num">${sc.ok} de ${sc.n}</p><p class="muted">a la primera · ${mins} min</p></div>`;
    if (c === 'pl') {
      const pendientes = pendientesPl().length, espera = Object.keys(refuerzos()).length - pendientes;
      if (espera) h += `<p class="hint">Para mañana · ${espera} ${espera === 1 ? 'palabra que hoy te ha salido' : 'palabras que hoy te han salido'} sin pista.</p>`;
      if (pendientes) h += `<button class="btn wide" data-act="ses-new" data-kind="consolidar" data-ficha="palabras">Solo palabras pendientes (${pendientes})</button>`;
    }
    if (mal.length) h += `<h2>${c === 'pl' ? 'Lo que te costó' : 'Aún no te sale'}</h2>${c === 'pl' ? '' : '<p class="muted small">Sale primero en la ronda siguiente, y en Tus errores hasta que lo aciertes.</p>'}${costoHtml(c, mal)}`;
    if (bien.length) h += `<h2>Te ha salido</h2><ul class="mini-cards sabes-l">${bien.map(it => { const t = it.t === 'decir' || it.t === 'orden' ? it.x : audioOf(it) || answerOf(it); return `<li>${t ? sayBtn(c, t) : ''}<span class="t" lang="${c}">${esc(t)}</span><span class="muted">${esc(it.t === 'decir' && it.tipo !== 'bus' ? it.es : '')}</span></li>`; }).join('')}</ul>`;
    h += `<p class="hint center"><button class="btn small ghost" data-go="sabes">Lo que sabes y lo que no</button></p></section>`;
    return h + actbar(`<div class="actbar-btns"><button class="btn" data-act="close" data-to="practicar">Terminar</button><button class="btn primary big" id="main-act" data-act="ses-new" data-kind="consolidar"${s.foco && s.foco !== 'palabras' ? ` data-ficha="${esc(s.foco)}"` : ''}>Otra ronda${I.next}</button></div>`);
  }
  // Practicar › Piezas: las fichas (una familia de palabras o una pieza que se repite), con sus ejemplos y sus preguntas.
  // Con el plan, primero las de lo último que has visto; las que aún no han salido, al final.
  function pzFila(c, t) {
    const oir = String(t).replace(/·/g, '').replace(/\s*\/\s*/g, ', ').replace(/\s*→\s*/g, ', ');
    return `${sayBtn(c, oir)}<span class="t" lang="${c}">${esc(t).replace(/·/g, '<b class="cut">·</b>')}</span>`;
  }
  function vPiezas() {
    const c = ui.course, pz = pzDe(c), hasta = planHasta(c), f = L(c).fallos;
    let h = backBtn('practicar', 'Practicar') + `<h1 class="page">Piezas</h1>`;
    if (!pz || !pzFichas(c).length) return h + `<div class="card center empty"><p class="big">En ${esc(lower(c))} aún no hay piezas.</p><button class="btn primary" data-go="practicar">Volver a Practicar</button></div>`;
    const vista = x => !hasta || (x.dia || 0) <= hasta;
    const fichas = pzFichas(c).map((x, i) => ({ x, i })).sort((a, b) => (vista(b.x) - vista(a.x)) || (hasta ? (vista(a.x) ? (b.x.dia || 0) - (a.x.dia || 0) : (a.x.dia || 0) - (b.x.dia || 0)) : 0) || a.i - b.i).map(o => o.x);
    h += `<section class="card pz-top">${pz.intro ? `<p>${fmt(pz.intro)}</p>` : ''}<p class="small muted">${piezasOn(c) ? 'En el palabra a palabra, debajo de cada palabra van sus piezas, separadas por un punto, o qué es: <b>prep.</b> preposición, <b>conj.</b> conjunción, <b>pron.</b> pronombre, <b>partíc.</b> partícula, <b>adv.</b> adverbio. Al contestar, «Cómo se forma» lo explica.' : 'Las piezas del palabra a palabra están quitadas en Ajustes.'}</p>
      <button class="btn primary wide" data-act="ses-new" data-kind="piezas">Practicar las piezas</button></section>`;
    h += fichas.map(x => {
      const mal = x.ej.filter((_, i) => f['pz:' + x.id + '#' + i]).length;
      return `<details class="card ficha" data-keep data-key="pz-${esc(x.id)}"><summary><span class="ficha-t">${esc(x.titulo)}</span>${mal ? ` <span class="pill num" title="Falladas">${mal}</span>` : ''}${vista(x) ? '' : ` <span class="muted small">día ${x.dia}</span>`}</summary>
        <p>${fmt(x.idea)}</p><ul class="ficha-filas">${x.filas.map(r => `<li><span class="ff-pl">${pzFila(c, r[0])}</span><span class="ff-es muted">${esc(r[1])}</span></li>`).join('')}</ul>
        <button class="btn wide" data-act="ses-new" data-kind="piezas" data-ficha="${esc(x.id)}">Practicar esta (${x.ej.length})</button></details>`;
    }).join('');
    return h;
  }
  // Tarjetas (SM-2)
  let ses = null;
  function buildSession(c) {
    const defs = cardDefs(c), st = T(c).c, td = today();
    const due = [], fresh = [];
    for (const id of defs.keys()) { const s = st[id]; if (s) { if (s[0] <= td) due.push([id, s[0]]); } else fresh.push(id); }
    due.sort((a, b) => a[1] - b[1]);
    const allow = Math.max(0, nuevasDia(c) - newToday(c));
    return { c, day: td, queue: due.map(x => x[0]).concat(fresh.slice(0, allow)), pos: 0, flip: false, hechas: 0, defs, hist: [] };
  }
  function vRepasar() {
    const c = ui.course, cc = cardCounts(c);
    if (!ses || ses.c !== c || ses.day !== today() || (ses.pos >= ses.queue.length && !ses.hechas && cc.due + cc.fresh > 0)) ses = buildSession(c);
    ui.flow = true;
    const total = ses.queue.length, left = total - ses.pos;
    const undo = ses.hist.length ? `<button class="btn small ghost" data-act="undo">${I.undo}Deshacer</button>` : '';
    let h = flowBar(`Tarjetas · ${esc(lower(c))}`, 'practicar', undo);
    if (ses.pos >= total) {
      const more = cc.due + cc.fresh;
      h += `<section class="paso resumen" data-key="rep-fin"><div class="card center done-card"><span class="done-badge">${I.check}</span><h2>${ses.hechas ? `Hecho: ${ses.hechas} repasos` : 'No tienes tarjetas pendientes'}</h2><p class="muted">${cc.total ? `Llevas ${cc.learned} de ${cc.total} tarjetas aprendidas; ${cc.cons} ya consolidadas.` : 'Termina una lección para que sus palabras pasen aquí.'}</p></div></section>`;
      return h + actbar(`<div class="actbar-btns">${more ? `<button class="btn" data-act="rep-more">Seguir con ${more} más</button>` : `<button class="btn" data-act="close" data-to="practicar">Volver</button>`}${cc.total ? `<button class="btn primary big" id="main-act" data-act="ses-new" data-kind="mezcla">Ejercicios variados${I.next}</button>` : `<button class="btn primary big" id="main-act" data-go="leccion">Ir a la lección</button>`}</div>`);
    }
    const id = ses.queue[ses.pos], d = ses.defs.get(id), st = T(c).c[id];
    // Cuándo salió esta tarjeta: lo que tardas en darle la vuelta es lo que tardas en acordarte.
    if (!ses.flip && ses.t0 == null) ses.t0 = Date.now();
    h += `<div class="ply-top"><div class="bar ply-bar" role="progressbar" aria-label="Tarjetas repasadas" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${ses.pos}"><i style="width:${pct(ses.pos, total)}%"></i></div><span class="num small muted" aria-label="Quedan ${left}">${left}</span></div>`;
    h += `<div class="review"><button class="flash${ses.flip ? ' flipped' : ''}" data-act="card-say" data-key="card-${esc(id)}-${ses.pos}" aria-label="Escuchar otra vez">${st ? '' : '<span class="tag">Nueva</span>'}<span class="front t" lang="${c}">${esc(d.t)}</span>${pronHtml(c, d.t, 'flash-pron')}${silent() ? '' : `<span class="flash-play" aria-hidden="true">${I.play}</span>`}${ses.flip ? `<span class="backside"><span class="es">${esc(d.es)}</span>${glosasHtml(c, d.t)}${dictHtml(c, d.t).replace(/<(\/?)(ul|li)\b/g, '<$1span')}<span class="muted small">${esc(d.src)}</span></span>` : `<span class="muted small flash-hint">${silent() ? '¿Lo sabes? Piénsalo y comprueba.' : '¿Lo sabes? Dilo en voz alta y comprueba.'}</span>`}</button>${ses.flip ? porqueHtml(c, d.t) : ''}</div>`;
    if (!ses.flip) h += actbar(`<div class="actbar-btns"><button class="btn primary big" id="main-act" data-act="flip">Mostrar respuesta</button></div>`);
    else {
      const td = today(), lbl = g => K.intervalLabel(K.schedule(st, g, td)[1]);
      h += actbar(`<div class="grades">${[['g0', 'Otra vez'], ['g1', 'Difícil'], ['g2', 'Bien'], ['g3', 'Fácil']].map((x, g) => `<button class="${x[0]}" data-act="grade" data-g="${g}"${g === 2 ? ' id="main-act"' : ''}><span>${x[1]}</span><small>${lbl(g)}</small></button>`).join('')}</div>`);
    }
    return h;
  }
  function flipCard() {
    if (!ses || ses.flip || ses.pos >= ses.queue.length) return;
    ses.flip = true; if (ses.t0) ses.tf = Date.now();
    render(); focusMain();
  }
  function gradeCard(g) {
    if (!ses || ses.pos >= ses.queue.length) return;
    const id = ses.queue[ses.pos], c = ses.c, st = T(c).c[id], td = today();
    ses.hist.push({ id, g, prev: st ? st.slice() : null, nh: Object.assign({}, T(c).nh), queue: ses.queue.slice(), pos: ses.pos, hechas: ses.hechas });
    if (ses.hist.length > 30) ses.hist.shift();
    if (!st) { const nh = T(c).nh; if (nh && nh.d === td) nh.n++; else T(c).nh = { d: td, n: 1 }; }
    T(c).c[id] = K.schedule(st, g, td);
    revCount(c, g, 1);
    const d = ses.defs.get(id), ms = ses.t0 && ses.tf ? ses.tf - ses.t0 : 0;
    logHist(c, Object.assign({ k: 'card:' + id, ty: 'tarjeta', ok: g >= 2 ? 1 : 0, x: ['otra vez', 'difícil', 'bien', 'fácil'][g], s: st ? 'repaso' : 'nueva', q: d ? clip(d.t, 80) : '' }, ms > 0 && ms < 120000 ? { ms } : {}));
    if (g === 0) ses.queue.splice(Math.min(ses.queue.length, ses.pos + 4), 0, id);
    ses.pos++; ses.flip = false; ses.hechas++; ses.t0 = ses.tf = null;
    ST.mark(c + '-tarjetas');
    touch(); render();
    if (P().ajustes.autoAudio && ses.pos < ses.queue.length) { const nd = ses.defs.get(ses.queue[ses.pos]); if (nd) say(c, nd.t); }
  }
  // Cómo puntúas las tarjetas cada día: [n, otra vez, difícil, bien, fácil] (90 días)
  function revCount(c, g, delta) {
    const t = T(c), rv = t.rev || (t.rev = {}), d = todayStr(), r = rv[d] || (rv[d] = [0, 0, 0, 0, 0]);
    r[0] = Math.max(0, r[0] + delta); r[g + 1] = Math.max(0, r[g + 1] + delta);
    const ks = Object.keys(rv).sort();
    if (ks.length > 90) ks.slice(0, ks.length - 90).forEach(k => { delete rv[k]; });
  }
  function undoGrade() {
    if (!ses || !ses.hist.length) return;
    const h = ses.hist.pop(), c = ses.c;
    if (h.prev) T(c).c[h.id] = h.prev; else delete T(c).c[h.id];
    T(c).nh = h.nh; ses.queue = h.queue; ses.pos = h.pos; ses.hechas = h.hechas; ses.flip = true; ses.t0 = ses.tf = null;
    if (h.g != null) revCount(c, h.g, -1);
    const hl = L(c).hist; if (Array.isArray(hl) && hl.length && hl[hl.length - 1].k === 'card:' + h.id) { hl.pop(); ST.mark(c); }
    ST.mark(c + '-tarjetas'); render();
  }

  // ---------------- Lectura ----------------
  function glossFor(r, w) {
    const g = r.glosa || {}, low = w.toLowerCase();
    if (g[low] != null) return g[low];
    const nk = K.normKey(w); for (const k in g) if (K.normKey(k) === nk) return g[k];
    const fk = K.foldKey(w); for (const k in g) if (K.foldKey(k) === fk) return g[k];
    return null;
  }
  function wordPanel() {
    const w = ui.word;
    if (!w) return `<p class="muted">Toca una palabra del texto para ver qué significa.</p>`;
    return `<div class="sheet-top">${sayBtn(ui.course, w.w, 'Escuchar', w.antiguo)}<strong class="t">${esc(w.w)}</strong><button class="x" data-act="word-close" aria-label="Cerrar">${I.close}</button></div>
      <p>${w.gloss ? esc(w.gloss) : '<span class="muted">Sin traducción guardada.</span>'}</p>${w.ai ? `<p class="ai">${esc(w.ai)}</p>` : ''}
      <div class="row-btns"><button class="btn small" data-act="word-card">Añadir a mis tarjetas</button>${aiReady() ? `<button class="btn small ghost" data-act="word-ask" ${w.busy ? 'disabled' : ''}>${w.busy ? 'Preguntando…' : 'Explícamela'}</button>` : ''}</div>`;
  }
  function vLectura() {
    const c = ui.course, [rid] = splitParam(ui.param);
    let r = rid ? readingById(c, rid) : null;
    if (!r && rid && GEN_RE.test(rid)) return vPreparar(c, rid);
    if (!r) r = nextReading(c);
    if (!r) return backBtn('aprender', 'Aprender') + `<h1 class="page">Lecturas</h1><div class="card center empty"><p class="big">Has leído todas las lecturas.</p><p class="muted">Crea una nueva en Aprender: Claude la escribe con lo que ya sabes.</p><button class="btn primary" data-go="aprender">Ir a Aprender</button></div>`;
    ui.param = r.id;
    let idx = 0;
    const body = String(r.texto).split(/([\p{L}\u0300-\u036f]+)/u).map((part, k) => {
      if (k % 2 === 0) return esc(part).replace(/\n/g, '<br>');
      const i = idx++;
      return `<span class="w${ui.word && ui.word.i === i ? ' sel' : ''}" data-act="word" data-i="${i}">${esc(part)}</span>`;
    }).join('');
    const done = L(c).lee[r.id], showTr = ui.showTr[r.id];
    const qs = (r.preguntas || []).length ? `<h2>Comprensión</h2>${r.preguntas.map((q, i) => inlineEx(c, r.id + '#' + i, { t: 'mc', k: 'rq:' + r.id + '#' + i, q: q.q, ops: q.ops, ok: q.ok, seed: K.hash(r.id).length + i * 7 + 3 })).join('')}` : '';
    const main = `<div class="reading-tools"><button class="btn small" data-act="read-all">${I.play}Escuchar</button><button class="btn small ghost" data-act="stop">Parar</button>${r.traduccion ? `<button class="btn small ghost" data-act="tr-toggle" aria-pressed="${!!showTr}">${showTr ? 'Ocultar traducción' : 'Ver traducción'}</button>` : ''}</div>
      <p class="hint">Toca cualquier palabra para ver qué significa.</p><div class="reading t${r.antiguo ? ' antiguo' : ''}" lang="${c}">${body}</div>
      ${showTr ? `<div class="card tr"><p class="eyebrow">Traducción</p><p>${esc(r.traduccion).replace(/\n/g, '<br>')}</p></div>` : ''}
      ${r.notas ? `<aside class="note">${fmt(r.notas)}</aside>` : ''}`;
    const side = `<div class="gloss-panel card">${wordPanel()}</div>${qs}
      <div class="endbar">${done ? `<p class="hint">Leída el ${esc(done.d)}.</p>${(nx => nx && nx.id !== r.id ? `<button class="btn wide" data-go="lectura" data-param="${esc(nx.id)}">${I.book}Siguiente: <span class="t" lang="${c}">${esc(clip(nx.titulo, 40))}</span></button>` : '')(nextReading(c))}` : `<button class="btn primary wide" data-act="reading-done" data-id="${esc(r.id)}">Marcar como leída</button>`}${r.gen ? `<button class="btn ghost small" data-act="gen-delete" data-id="${esc(r.id)}">Borrar esta lectura</button>` : ''}</div>`;
    const eyebrow = r.gen ? esc(r.nivel || 'Hecha para ti') : r.express ? `Lectura del plan · día ${r.dia} · ${esc(r.nivel || '')}` : r.nv > 1 ? `Lectura · nivel ${r.nv} · unidad ${r.un}` : 'Lectura · semana ' + r.semana + ' · ' + esc(r.nivel || '');
    return `${backBtn('aprender', 'Aprender')}<p class="eyebrow">${eyebrow}</p><h1 class="page t">${esc(r.titulo)}</h1><div class="two reading-two"><div class="col-main">${main}</div><div class="col-side">${side}</div></div>`;
  }

  // ---------------- Texto propio ----------------
  function vTexto() {
    const c = ui.course, st = ui.texto;
    let h = `${backBtn('aprender', 'Aprender')}<h1 class="page">Tu propio texto</h1><p class="lead">Pega un párrafo en ${esc(lower(c))} o haz una foto a una página. Claude lo transcribe, explica cada palabra y lo traduce; queda guardado en tus lecturas.</p>`;
    if (!aiReady()) return h + `<div class="card"><p>Para esto la app necesita tu clave de la API de Claude.</p><button class="btn primary" data-go="ajustes">Añadir clave en Ajustes</button></div>`;
    h += `<form class="card form" data-act="texto-send"><label class="field"><span>Texto</span><textarea id="txt" rows="7" lang="${c}" data-keep placeholder="${c === 'la' ? 'Varie de definitione termini sentiunt auctores…' : 'Pega aquí tu texto…'}" ${st.busy ? 'disabled' : ''}></textarea></label>
      ${c === 'la' ? `<label class="check"><input type="checkbox" id="txt-antiguo"> Es un impreso antiguo (ſ, v por u, &, abreviaturas)</label>` : ''}
      <div class="row-btns"><button class="btn primary" type="submit" ${st.busy ? 'disabled' : ''}>Preparar lectura</button>
      <label class="btn filebtn ${st.busy ? 'disabled' : ''}">${I.camera}Desde una foto<input type="file" accept="image/*" data-act="texto-foto" hidden ${st.busy ? 'disabled' : ''}></label></div>
      <p class="hint">Mejor media página cada vez (hasta unas 300 palabras). Cada página cuesta unos céntimos de tu saldo de la API.</p></form>`;
    if (st.busy) h += `<p class="banner" id="tprog">${esc(st.progress || 'Preparando…')}</p>`;
    if (st.err) h += `<p class="err">${esc(st.err)}</p>`;
    return h;
  }
  function textoPrompt(c, fromImage, antiguo, texto) {
    const idioma = lower(c);
    let p = `Eres profesor de ${idioma} para un hispanohablante. Su objetivo: ${courseOf(c).meta.toLowerCase()}. Va por la semana ${curWeek(c)} de 8 de un curso intensivo.\n`;
    p += fromImage
      ? 'La imagen es una página o un fragmento de un libro. Transcribe el texto principal tal como aparece (respeta la ortografía original: ſ, u/v, &, æ, acentos, mayúsculas y abreviaturas). Omite números de página, encabezados, letras capitulares decorativas sueltas y notas al margen. Si la página es larga, quédate con las primeras 300 palabras, terminando en un punto.\n'
      : `Este es el texto:\n<<<\n${texto}\n>>>\n`;
    if (antiguo || fromImage) p += 'Si es un impreso antiguo, en la glosa indica primero la forma moderna o del diccionario (por ejemplo, «ſecundùm»: «= secundum: según»).\n';
    p += `Devuelve SOLO un JSON con esta forma:\n{"titulo": "título breve en español", "texto": "el texto completo, tal cual", "glosa": {"cada palabra distinta del texto, en minúsculas y escrita como aparece": "traducción al español; análisis breve (caso, persona, tiempo) cuando ayude"}, "traduccion": "traducción completa al español, natural y fiel", "notas": "de 2 a 5 notas breves en español sobre las construcciones más difíciles", "antiguo": true o false}\nLa glosa debe incluir TODAS las palabras distintas del texto.`;
    return p;
  }
  async function prepararTexto(c, o) {
    const st = ui.texto;
    st.busy = true; st.err = ''; st.progress = o.imagen ? 'Leyendo la foto y explicando cada palabra… (puede tardar un minuto)' : 'Explicando cada palabra… (puede tardar un minuto)';
    render();
    const prompt = textoPrompt(c, !!o.imagen, o.antiguo, o.texto);
    const content = o.imagen ? [{ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: o.imagen } }, { type: 'text', text: prompt }] : prompt;
    try {
      const a = P().ajustes.ia;
      const r = await AI.json({ key: a.key, model: a.modelo, maxTokens: 16000, effort: 'low', messages: [{ role: 'user', content }],
        onText: t => { const el = $('#tprog'); if (el) el.textContent = 'Recibiendo… ' + Math.round(t.length / 1000) + ' mil caracteres'; } });
      if (!r || typeof r.texto !== 'string' || !r.texto.trim()) throw { code: 'bad_json' };
      const item = saveGenerated(c, r, { origen: 'propio', nivel: o.imagen ? 'Tu foto' : 'Tu texto', antiguo: !!(o.antiguo || r.antiguo) });
      st.busy = false;
      const ta = $('#txt'); if (ta) ta.value = '';
      go('lectura', item.id);
      return;
    } catch (e) { st.err = AI.message(e); }
    st.busy = false; render();
  }
  function saveGenerated(c, r, extra) {
    const glosa = {};
    if (r.glosa && typeof r.glosa === 'object') for (const k of Object.keys(r.glosa).slice(0, 1200)) glosa[String(k).toLowerCase()] = String(r.glosa[k]).slice(0, 240);
    const preguntas = Array.isArray(r.preguntas) ? r.preguntas.filter(q => q && q.q && Array.isArray(q.ops) && q.ops.length >= 2).slice(0, 4).map(q => ({ q: String(q.q), ops: q.ops.slice(0, 4).map(String), ok: Math.min(Math.max(0, Number(q.ok) || 0), Math.min(3, q.ops.length - 1)) })) : [];
    const item = Object.assign({
      id: 'g' + Date.now().toString(36), titulo: String(r.titulo || 'Lectura').slice(0, 120), texto: String(r.texto).slice(0, 6000), glosa, preguntas,
      traduccion: r.traduccion ? String(r.traduccion).slice(0, 6000) : '', notas: r.notas ? String(Array.isArray(r.notas) ? r.notas.join(' ') : r.notas).slice(0, 1500) : '',
      semana: curWeek(c), d: todayStr()
    }, extra);
    G(c).l.unshift(item);
    G(c).l = G(c).l.slice(0, 40);
    ST.mark(c + '-generadas');
    return item;
  }

  // ---------------- Hablar ----------------
  function vHablar() {
    const c = ui.course, hear = canHear(c), x = XP(c), rp = x && x.responder, hs = PLY['H:' + c];
    let h = `<h1 class="page">Hablar ${esc(lower(c))}</h1><div class="menu">`;
    if (c === 'pl') h += inicioOral();
    // lo que va a tu ritmo, primero: nada pasa solo. Mientras va el plan, el ensayo de la noche, lo primero
    const en = ensayoDe(c), ns = PLY['N:' + c];
    if (en && canWrite(c)) h += `<button class="card menu-item ensayo-item" data-go="ensayo"><strong>${I.mic}${esc(en.titulo)}${ns && !ns.done ? ` <span class="pill num">${Object.keys(ns.fin).length}/${ns.items.length}</span>` : ''}</strong><span class="muted">${esc(en.intro || '')}</span></button>`;
    if (canWrite(c)) h += `<button class="card menu-item" data-act="ses-new" data-kind="consolidar"><strong>Consolidar</strong><span class="muted">Rondas de 10: te digo algo en español y lo dices en ${esc(lower(c))}. Te corrijo palabra a palabra; lo que falla vuelve enseguida.</span></button>`;
    if (canWrite(c)) h += `<button class="card menu-item" data-go="ritmo"><strong>Hablar a tu ritmo${hs && !hs.done ? ` <span class="pill num">${Object.keys(hs.fin).length}/${hs.items.length}</span>` : ''}</strong><span class="muted">Lo que ya has aprendido, de una frase en una y de lo corto a lo largo: ves el español y la dices cuando estés listo${hear ? '; el micro te dice qué ha oído' : ''}. Si no te sale, una pista o «No lo sé»; después, la repites.</span></button>`;
    const rs = PLY['R:' + c];
    if (rp && canWrite(c)) h += `<button class="card menu-item" data-go="responder"><strong>${esc(rp.titulo)}${rs && !rs.done ? ` <span class="pill num">${Object.keys(rs.fin).length}/${rs.items.length}</span>` : ''}</strong><span class="muted">Te dicen o te preguntan lo de la cena, de uno en uno: entiendes qué te dicen, eliges en español qué contestar y lo dices en ${esc(lower(c))}. Te corrijo palabra a palabra y lo repites.</span></button>`;
    h += `<button class="card menu-item" data-go="drill"><strong>Audio para hablar</strong><span class="muted">${courseOf(c).oido ? `Oyes la frase en español, la dices en ${esc(lower(c))}${hear ? ', la app te escucha' : ''} y oyes cómo se dice. Sin mirar la pantalla.` : 'Oyes la frase, piensas qué significa y oyes la traducción.'}</span></button>`;
    h += `<button class="card menu-item" data-go="grabar"><strong>Repite y grábate</strong><span class="muted">Escucha el modelo, grábate${hear ? ' y comprueba tu pronunciación' : ' y compárate'}.</span></button>`;
    h += `<button class="card menu-item" data-go="chat"><strong>Conversación con Claude</strong><span class="muted">${c === 'pl' ? 'Charla, conoce a sus padres, ensaya la cena de Nochebuena o el opłatek.' : c === 'la' ? 'Una clase de lógica en latín o un comentario de tu lectura.' : c === 'it' ? 'Una reunión, una llamada o la pausa del café.' : 'Una charla sencilla sobre filosofía.'}${hear ? ' También manos libres.' : ''} Corrección al final.</span></button>`;
    if (c === 'pl') h += `<button class="card menu-item" data-go="pareja"><strong>${I.heart} Sesión con ${esc(ella())}</strong><span class="muted">15 minutos cada 2 o 3 días. La app te prepara qué practicar con ella.</span></button>`;
    if ((courseOf(c).escucha || []).length) h += `<button class="card menu-item" data-go="escucha"><strong>Escucha nativa</strong><span class="muted">Vídeos y pódcast de nativos. Apunta aquí el tiempo.</span></button>`;
    return h + '</div>';
  }
  // Audio para hablar
  const DR = { on: false, items: [], i: 0, timer: null, c: null, phase: '', paso: -1, heard: null, score: null };
  const drillMode = c => P().ajustes.drill[c] || (courseOf(c).oido ? 'producir' : 'entender');
  // Los cuatro pasos de cada frase, en los dos modos: lo que oyes, tu turno, la respuesta y repetirla.
  const DR_PASOS = { producir: ['Escucha', 'Tu turno', 'Así se dice', 'Repite'], entender: ['Escucha', 'Tu turno', 'Significa', 'Repite'] };
  // Lo que se ve de la frase: con «Ver texto», todo. Si no, lo que se pregunta (en «Español → …», el español) y, desde
  // la respuesta, también la respuesta: así ves lo que acabas de oír.
  function drillVer(mode) { const r = ui.showDrill || DR.paso >= 2; return { t: r, es: r || mode === 'producir' }; }
  // Cómo va el ejercicio, en una línea, según el modo.
  function drillComo(c, mode) {
    const len = esc(lower(c));
    if (mode === 'producir') return `Así va: oyes una frase en español → en tu turno la dices tú en ${len}, en voz alta${canHear(c) && P().ajustes.escucharme ? ', y el micro te dice qué te ha oído' : ''} → oyes cómo se dice y la repites. Pasa sola a la siguiente.`;
    return `Así va: oyes una frase en ${len} → en tu turno dices en voz alta qué significa → oyes la respuesta en español y otra vez la frase, para repetirla. Pasa sola a la siguiente.${canHear(c) ? ` Aquí el micro no te escucha: para que te escuche, «Español → ${len}».` : ''}`;
  }
  function drillItems(c) {
    const out = [], xp = planOn(c), seen = new Set();
    const push = v => { const t = v[0].replace(/\s*\([^)]*\)/g, '').replace(/…/g, '').trim(), k = K.normSentence(t); if (t && !seen.has(k)) { seen.add(k); out.push({ t, es: v[1] }); } };
    // Con el plan express, solo sus frases: lo de los últimos días primero, y la lección siguiente si aún hay pocas.
    // En los últimos días del plan, primero el ensayo de la noche, en su orden: para el viaje.
    if (xp && ensayoAhora(c)) ensayoFrases(c).forEach(f => push([f.x, f.es]));
    const nEns = out.length;
    const ls = allLessons(c).filter(l => L(c).lec[l.id] && (!xp || l.nv === 0));
    if (xp) ls.sort((a, b) => (L(c).lec[a.id] < L(c).lec[b.id] ? 1 : -1));
    ls.forEach(l => l.vocab.forEach(push));
    if (out.length < 8) { const nl = nextLesson(c) || allLessons(c)[0]; if (nl) nl.vocab.forEach(push); }
    if (xp) { const head = out.slice(0, nEns), recent = out.slice(nEns, nEns + 24), rest = out.slice(nEns + 24); return head.concat(K.shuffle(recent, (Date.now() % 9973) + 1), K.shuffle(rest, (Date.now() % 7919) + 1)); }
    return K.shuffle(out, (Date.now() % 9973) + 1);
  }
  function vDrill() {
    const c = ui.course, mode = drillMode(c);
    if (!DR.items.length || DR.c !== c) { DR.items = drillItems(c); DR.i = 0; DR.c = c; DR.paso = -1; }
    const it = DR.items[DR.i];
    const listen = mode === 'producir' && canHear(c), v = drillVer(mode), bl = x => (x ? '' : 'blur');
    let h = `${backBtn('hablar', 'Hablar')}<h1 class="page">Audio para hablar</h1>`;
    if (silent()) return h + `<div class="card center empty"><p class="big">Modo silencio</p><p class="muted">El audio para hablar necesita sonido. Mientras, repasa sin sonido con Tarjetas o Ejercicios variados.</p><div class="row-btns center"><button class="btn primary" data-go="repasar">Tarjetas</button><button class="btn" data-go="ejercicios">Ejercicios</button><button class="btn ghost" data-act="silencio">Quitar el modo silencio</button></div></div>`;
    if (!VO.TTS.ok) h += `<p class="banner warn">Este navegador no tiene voz sintética. Abre Glossa con Chrome.</p>`;
    if (!it) return h + `<div class="card center empty"><p>Aún no hay frases: aparecerán cuando tengas lecciones.</p></div>`;
    h += `<div class="seg wide" role="group" aria-label="Modo"><button aria-pressed="${mode === 'producir'}" data-act="drill-mode" data-m="producir">Español → ${esc(lower(c))}</button><button aria-pressed="${mode === 'entender'}" data-act="drill-mode" data-m="entender">${esc(courseOf(c).nombre)} → español</button></div>
      <p class="hint drill-como">${drillComo(c, mode)}</p>
      <div class="card center drillcard"><p class="eyebrow num" id="dcount">${DR.i + 1} de ${DR.items.length}</p><ol class="dsteps" id="dsteps" aria-hidden="true">${DR_PASOS[mode].map((p, i) => `<li class="${DR.on && i < DR.paso ? 'done' : DR.on && i === DR.paso ? 'on' : ''}">${esc(p)}</li>`).join('')}</ol><p class="phase" id="dphase" aria-live="polite">${esc(DR.phase || (DR.on ? '' : 'Pulsa Empezar: va sola, frase a frase'))}</p>
      <p class="t big ${bl(v.t)}" id="dt" lang="${c}">${esc(it.t)}</p>${pronOn(c) ? `<p class="pron ${bl(v.t)}" id="dpron" aria-hidden="true">${esc(K.plPron(it.t))}</p>` : ''}<p class="muted ${bl(v.es)}" id="des">${esc(it.es)}</p><div class="dgl ${bl(v.t)}" id="dgl">${glosasHtml(c, it.t)}</div><p class="heard" id="dheard"></p></div>
      <div class="row-btns center"><button class="btn primary" data-act="drill-toggle">${DR.on ? 'Pausar' : 'Empezar'}</button><button class="btn" data-act="drill-next">Siguiente</button><button class="btn ghost" data-act="drill-show">${ui.showDrill ? 'Ocultar texto' : 'Ver texto'}</button></div>
      <label class="field"><span>Pausa para responder: <strong id="pausav">${P().ajustes.pausa} s</strong></span><input type="range" min="2" max="8" step="1" value="${P().ajustes.pausa}" data-set="pausa"></label>
      ${listen ? `<label class="check"><input type="checkbox" data-set="escucharme" ${P().ajustes.escucharme ? 'checked' : ''}> Escucharme y comprobar lo que digo</label>` : ''}
      ${listen && P().ajustes.escucharme ? '<p class="hint">La primera vez, el móvil te pedirá permiso para el micrófono.</p>' : ''}`;
    return h;
  }
  function drillUi() {
    const it = DR.items[DR.i];
    const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };
    set('#dphase', DR.phase); set('#dcount', (DR.i + 1) + ' de ' + DR.items.length);
    if (it) { set('#dt', it.t); set('#des', it.es); if (pronOn(DR.c)) set('#dpron', K.plPron(it.t)); const g = $('#dgl'); if (g) g.innerHTML = glosasHtml(DR.c, it.t); }
    const v = drillVer(drillMode(DR.c || ui.course));
    [['#dt', v.t], ['#dpron', v.t], ['#dgl', v.t], ['#des', v.es]].forEach(([id, on]) => { const el = $(id); if (el) el.classList.toggle('blur', !on); });
    // en pausa, ningún paso marcado; lo que ya se vio de la frase sigue a la vista
    const cur = DR.on ? DR.paso : -1;
    $$('#dsteps li').forEach((li, i) => { li.classList.toggle('done', i < cur); li.classList.toggle('on', i === cur); });
    const hd = $('#dheard');
    if (hd) {
      if (DR.heard != null) { const v = verdict(DR.score); hd.className = 'heard ' + v[0]; hd.textContent = 'Te he oído: «' + DR.heard + '»'; }
      else { hd.className = 'heard'; hd.textContent = ''; }
    }
  }
  function drillStep() {
    if (!DR.on) return;
    const it = DR.items[DR.i];
    if (!it) { drillStop(); render(); return; }
    touch();
    const c = DR.c, co = courseOf(c), pausa = (P().ajustes.pausa || 4) * 1000, mode = drillMode(c);
    const listen = mode === 'producir' && P().ajustes.escucharme && canHear(c);
    // [qué, valor, lo que dice la pantalla, paso (DR_PASOS)]
    const len = lower(c), turno = mode === 'producir' ? `Tu turno: dilo en ${len}, en voz alta` : 'Tu turno: ¿qué significa? Dilo en voz alta';
    const seq = mode === 'producir'
      ? [['es', '¿Cómo se dice: ' + it.es + '?', 'Escucha: ¿cómo se dice en ' + len + '?', 0], [listen ? 'listen' : 'wait', listen ? pausa + 3000 : pausa, listen ? turno + ' (te escucho)' : turno, 1], ['t', it.t, 'Así se dice', 2], ['wait', 2200, 'Repítelo tú', 3], ['t', it.t, 'Otra vez', 3], ['wait', 1600, 'Repítelo tú', 3]]
      : [['t', it.t, 'Escucha la frase en ' + len, 0], ['wait', pausa, turno, 1], ['es', it.es, 'Significa…', 2], ['wait', 900, 'Significa…', 2], ['t', it.t, 'Otra vez en ' + len, 3], ['wait', 1600, 'Repítelo tú', 3]];
    DR.heard = null; DR.score = null; DR.paso = -1; drillUi();
    let k = 0;
    const next = () => {
      if (!DR.on) return;
      if (k >= seq.length) { DR.i = (DR.i + 1) % DR.items.length; if (DR.i === 0) DR.items = drillItems(c); drillStep(); return; }
      const [kind, val, label, paso] = seq[k++];
      DR.phase = label; DR.paso = paso; drillUi(); touch();
      if (kind === 'wait') DR.timer = setTimeout(next, val);
      else if (kind === 'listen') {
        let oido = null;
        VO.STT.listen(co.oido, {
          maxMs: val,
          onresult: alts => { const b = K.bestMatch(alts, it.t, c); DR.heard = b.text; DR.score = b.score; oido = b; },
          onerror: err => { if (err === 'not-allowed' || err === 'service-not-allowed') { P().ajustes.escucharme = false; ST.mark('perfil'); toast('Sin permiso de micrófono: sigo sin escucharte.'); } },
          onend: () => {
            // Lo que te oyó (si te oyó algo), con su nota: para saber qué frases te cuestan de decir.
            if (oido) logOido(c, 'drill', 'audio', it.t, it.es, oido.text, oido.score);
            if (!DR.on) return;
            drillUi(); DR.timer = setTimeout(next, 500);
          }
        });
      } else if (kind === 'es') sayEs(val, { onend: next });
      else say(c, val, { onend: next });
    };
    next();
  }
  function drillStop() { DR.on = false; DR.phase = ''; clearTimeout(DR.timer); VO.TTS.stop(); VO.STT.stop(); }
  // Repite y grábate
  function grabarItems(c) {
    const out = [];
    if (planOn(c)) {
      // Con el plan exprés: el reto de la semana y las frases que tienes que decir (no las de solo entender) de las
      // lecciones hechas, de la última a la primera; si aún hay pocas, las de la lección siguiente.
      const seen = new Set(), push = (t, es) => { const k = K.normSentence(t); if (t && !seen.has(k)) { seen.add(k); out.push({ t, es }); } };
      const pj = xWeekOf(c, planDia(c)).pareja || {}, lec = L(c).lec;
      if (pj.reto) push(pj.reto[0], pj.reto[1]);
      const ls = allLessons(c).filter(l => l.nv === 0 && lec[l.id]).sort((a, b) => (lec[a.id] < lec[b.id] ? 1 : lec[a.id] > lec[b.id] ? -1 : b.dia - a.dia));
      ls.forEach(l => l.vocab.forEach(v => { if (v[2] !== 'entender') push(v[0], v[1]); }));
      if (out.length < 8) { const nx = planEstado(c).sig; if (nx) nx.vocab.forEach(v => { if (v[2] !== 'entender') push(v[0], v[1]); }); }
      if (out.length) return out;
    }
    for (const l of allLessons(c)) for (const b of l.bloques || []) if (b.t === 'ej') b.items.forEach(it => out.push({ t: it[0], es: it[1] }));
    return out.length ? out : [{ t: '', es: '' }];
  }
  function stopRec() { if (VO.REC.active) VO.REC.cancel(); if (ui.rec) ui.rec.recording = false; }
  function vGrabar() {
    const c = ui.course, items = grabarItems(c), r = ui.rec;
    if (r.c !== c) { ui.rec = { c, i: 0 }; }
    const it = items[ui.rec.i % items.length], st = ui.rec;
    let h = `${backBtn('hablar', 'Hablar')}<h1 class="page">Repite y grábate</h1>`;
    if (!it.t) return h + `<div class="card center empty"><p>Aún no hay frases: aparecerán cuando tengas lecciones.</p></div>`;
    let res = '';
    if (st.err) res += `<p class="err small">${esc(st.err)}</p>`;
    if (st.heard != null) { const v = verdict(st.score); res += `<p class="heard">Te he oído: «<span class="t">${esc(st.heard)}</span>»</p><p class="${v[0]}">${v[1]}</p>`; }
    return h + `<div class="card center grabar-frase"><p class="t big" lang="${c}">${esc(it.t)}</p>${pronHtml(c, it.t)}<p class="muted">${esc(it.es)}</p>${glosasHtml(c, it.t)}
      <div class="row-btns center">${sayBtn(c, it.t, 'Escuchar el modelo')}<button class="btn small" data-act="slow" data-text="${esc(it.t)}">Más despacio</button></div></div>
      <div class="row-btns center">
        ${VO.REC.ok ? `<button class="btn ${st.recording ? 'danger' : 'primary'}" data-act="rec-toggle">${st.recording ? I.stop + 'Parar' : I.rec + 'Grabarme'}</button>` : ''}
        ${canHear(c) ? (st.listening ? `<button class="btn mic on" data-act="ex-listo">${I.mic}Listo</button>` : `<button class="btn mic" data-act="rec-check" data-x="${esc(it.t)}">${I.mic}Comprobar pronunciación</button>`) : ''}
      </div>
      ${st.listening ? oyendoHtml(st) : ''}${st.url ? `<p class="muted small center">Tu grabación:</p><audio controls src="${st.url}"></audio>` : ''}${res}
      <div class="row-btns center"><button class="btn ghost" data-act="g-prev">Anterior</button><button class="btn" data-act="g-next">Otra frase</button></div>
      <p class="hint">Escucha el modelo dos o tres veces, grábate y compara. ${canHear(c) ? '«Comprobar pronunciación» te dice qué ha entendido el móvil.' : ''}</p>`;
  }
  // Responder a la familia, guiado: lo que te van a decir o a preguntar (`responder` del plan exprés,
  // courses/<curso>-express.js), de uno en uno y en dos pasos, en el reproductor (sesión «contesta»). Primero lo oyes y
  // eliges qué te ha dicho (entender). Después eliges en español qué le contestas y lo dices (o lo escribes) en el idioma:
  // te corrige palabra a palabra, la oyes y la repites; si dices otra respuesta que también vale, vale. Lo que no te sale
  // vuelve al final de la ronda y queda en Tus errores. Sale lo de las lecciones del plan que ya has hecho: primero lo que
  // menos te ha salido, y en el orden de la noche (la puerta, la mesa, el opłatek). Cuenta como hablar (res). Lo que
  // contestas se apunta como intento de tipo «responde» (en «contesta») y lo que repites, como pronunciación.
  const respKey = p => K.normSentence(p.q[0]);
  // «…» en una respuesta es tu nombre (el de Ajustes); sin él, se queda «…». Lo que se sube lo lleva tachado.
  const conNombre = t => { const n = String(P().nombre || '').trim().split(/\s+/)[0]; return n ? String(t).replace('…', ' ' + n + '.') : String(t); };
  const respuestas = p => (p.r || []).map(r => ({ t: conNombre(r[0]), base: r[0], es: r[1] }));
  const respPregunta = p => /\?\s*$/.test(p.q[0]);
  const respDe = p => { const d = String(p.de || 'alguien'); return d.charAt(0).toUpperCase() + d.slice(1); };
  const respTodas = c => ((XP(c) || {}).responder || {}).preguntas || [];
  function respDisponibles(c) {
    const hasta = planHasta(c);
    return respTodas(c).filter(p => (p.dia || 1) <= hasta);
  }
  // Los dos pasos de una: entender (qué te dice, entre lo que te dicen en otras) y contestar.
  function respItems(c, p, R, ps) {
    const k = respKey(p), seed = () => Math.floor(R() * 9000) + 1, out = [], vistos = new Set([K.normSentence(p.q[1])]), ds = [];
    for (const x of shuf(ps, R)) { const e = K.normSentence(x.q[1]); if (!vistos.has(e)) { vistos.add(e); ds.push(x.q[1]); } if (ds.length >= 2) break; }
    if (ds.length >= 2) out.push({ t: 'mc', tipo: 'entender', k: 'rsp:' + k + ':e', show: p.q[0], say: p.q[0], de: respDe(p), preg: respPregunta(p), q: `¿Qué te ${respPregunta(p) ? 'pregunta' : 'dice'}?`, ops: [p.q[1]].concat(ds), ok: 0, seed: seed() });
    const rs = respuestas(p), it = { t: 'decir', tipo: 'contesta', k: 'rsp:' + k + ':d', cq: p.q, de: respDe(p), preg: respPregunta(p), r: rs, nota: p.nota || '', es: '', x: '', seed: seed() };
    if (rs.length === 1) { it.j = 0; it.x = rs[0].t; it.es = rs[0].es; }
    out.push(it);
    return out;
  }
  function buildContesta(c, n) {
    const ps = respDisponibles(c);
    if (!ps.length || !canWrite(c)) return [];
    const R = rng(Date.now() % 2147483647), veces = {}, bien = {}, f = L(c).fallos;
    for (const h of L(c).hist || []) {
      const m = h && (/^rsp:(.+):d$/.exec(h.k || '') || (h.ty === 'resp' && /^resp:(.+)$/.exec(h.k || '')));
      if (m) { veces[m[1]] = (veces[m[1]] || 0) + 1; if (h.ok) bien[m[1]] = (bien[m[1]] || 0) + 1; }
    }
    const peso = p => { const k = respKey(p); return (bien[k] || 0) * 2 + (veces[k] ? 1 : 0) - (f['rsp:' + k + ':d'] ? 3 : 0) + R() * 1.5; };
    const elegidas = ps.map(p => ({ p, w: peso(p) })).sort((a, b) => a.w - b.w).slice(0, n).map(o => o.p).sort((a, b) => (a.dia || 0) - (b.dia || 0));
    const out = [];
    elegidas.forEach(p => respItems(c, p, R, ps).forEach(it => out.push(it)));
    return out;
  }
  // Las otras respuestas que también valen, y la nota (Pani/Pan, los zapatos…), con la corrección.
  function respExtra(c, it) {
    const otras = (it.r || []).filter((r, j) => j !== it.j);
    return (otras.length ? `<div class="ct-otras"><p class="small muted">También vale:</p><ul class="resp-r">${otras.map(r => `<li><span class="rr-t">${sayBtn(c, r.t)}<span class="t" lang="${c}">${esc(r.t)}</span></span>${pronHtml(c, r.t)}<span class="muted small">«${esc(r.es)}»</span></li>`).join('')}</ul></div>` : '') + (it.nota ? `<p class="hint">${esc(it.nota)}</p>` : '');
  }
  // Al terminar la ronda, tu chuleta: lo que te han dicho y lo que has contestado (o una respuesta que vale).
  function chuletaResumen(s, sc, mins) {
    const c = s.c, its = s.items.filter(it => it.tipo === 'contesta');
    let h = `<section class="paso resumen" data-key="ses-fin-${esc(s.key)}-${s.t0}"><div class="card center done-card"><span class="done-badge">${I.check}</span><h2>Ronda terminada</h2><p class="score num">${sc.ok} de ${sc.n}</p><p class="muted">bien a la primera · ${mins} min de hablar</p></div>`;
    h += `<h2>Tu chuleta</h2><p class="muted small">Lo que te han dicho y lo que has contestado. Léelo en voz alta una vez más.</p><ul class="corr costo">${its.map(it => {
      const r = it.x ? { t: it.x, es: it.es } : it.r[0];
      return `<li><span class="costo-t">${sayBtn(c, it.cq[0])}<span class="t" lang="${c}">${esc(it.cq[0])}</span></span><span class="muted small">«${esc(it.cq[1])}»</span>${r ? `<span class="costo-t">${sayBtn(c, r.t)}<span class="ok t" lang="${c}">${esc(r.t)}</span></span>${pronHtml(c, r.t)}<span class="muted small">«${esc(r.es)}»</span>` : ''}</li>`;
    }).join('')}</ul></section>`;
    return h + actbar(`<div class="actbar-btns"><button class="btn" data-act="close" data-to="hablar">Volver</button><button class="btn primary big" id="main-act" data-act="ses-new" data-kind="contesta">Otra ronda${I.next}</button></div>`);
  }
  // Escucha nativa
  function vEscucha() {
    const c = ui.course, links = courseOf(c).escucha || [], wk = planOn(c) ? xWeekOf(c, planDia(c)) : null;
    return `${backBtn('hablar', 'Hablar')}<h1 class="page">Escucha nativa</h1><p>Lo único que la app no puede darte: gente de verdad hablando. Escucha, y al volver apunta el tiempo.</p>
      ${wk && wk.escucha ? `<aside class="note"><strong>Esta semana:</strong> ${esc(wk.escucha)}</aside>` : ''}
      ${links.length ? `<ul class="links">${links.map(l => `<li><a href="${esc(l[0])}" target="_blank" rel="noopener">${esc(l[1])}</a><span class="muted">${esc(l[2])}</span></li>`).join('')}</ul>` : '<p class="muted">Para este idioma aún no hay enlaces guardados.</p>'}
      <div class="card"><p>Hoy llevas <strong class="num">${minutes(c, 'esc')} min</strong> de escucha nativa.</p><div class="row-btns"><button class="btn" data-act="log-esc" data-m="10">+10 min</button><button class="btn" data-act="log-esc" data-m="20">+20 min</button><button class="btn ghost" data-act="log-esc" data-m="-10">−10 min</button></div></div>`;
  }
  // Sesión con ella
  function vPareja() {
    const c = 'pl', w = curWeek(c), wd = weekData(c, w) || weekData(c, 1), pj = (planOn(c) ? xWeekOf(c, planDia(c)).pareja : wd && wd.pareja) || {};
    const pe = parEstado();
    const hard = hardestCards(c, 4).map(d => d.t);
    const errs = L(c).err.slice(0, 4).map(e => e.mejor).filter(Boolean);
    const frases = Array.from(new Set((pj.frases || []).concat(errs, hard))).slice(0, 10);
    const status = pe.hoy ? 'Sesión de hoy hecha. La próxima, ' + K.dayLabel(pe.next, today()) + '.' : pe.due ? 'Toca hoy. Son 15 minutos.' : 'Próxima sesión: ' + K.dayLabel(pe.next, today()) + '. Puedes adelantarla.';
    return `${backBtn('hablar', 'Hablar')}<h1 class="page">Sesión con ${esc(ella())}</h1><p class="lead">${esc(status)} Dale el móvil cuando haga falta: lo que tiene que leer está en polaco.</p>
      <div class="two"><div>
        <section class="card step"><p class="eyebrow">1 · Que te pregunte · 5 min</p><p class="muted small">Que te haga estas preguntas en polaco, sin traducir. Tú respondes como puedas.</p>
          <ul class="examples">${(pj.preguntas || []).map(q => `<li>${sayBtn(c, q[0])}<span><span class="t big2" lang="pl">${esc(q[0])}</span>${pronHtml(c, q[0])}<span class="muted">${esc(q[1])}</span>${glosasHtml(c, q[0])}</span></li>`).join('')}</ul></section>
        <section class="card step"><p class="eyebrow">2 · Que te corrija · 5 min</p><p class="muted small">Léelas en voz alta. Que te corrija la pronunciación y repite hasta que te diga «dobrze».</p>
          <ul class="examples">${frases.map(f => `<li>${sayBtn(c, f)}<span><span class="t" lang="pl">${esc(f)}</span>${pronHtml(c, f)}${glosasHtml(c, f)}</span></li>`).join('')}</ul>
          ${pj.reto ? `<aside class="note"><strong>Reto:</strong> <span class="t" lang="pl">${esc(pj.reto[0])}</span><br><span class="muted">${esc(pj.reto[1])}</span></aside>` : ''}</section>
      </div><div>
        <section class="card step"><p class="eyebrow">3 · Que te cuente · 5 min</p><p>${esc(pj.tema || 'Que te cuente algo de su familia o de cómo celebran la Navidad, despacio. Pregúntale dos cosas.')}</p></section>
        <form class="card form" data-act="par-done"><label class="field"><span>Lo que te ha corregido (opcional, una cosa por línea)</span><textarea id="par-notas" rows="4" lang="pl" data-keep placeholder="Wesołych Świąt = ¡Feliz Navidad!"></textarea></label>
          <p class="hint">Si escribes «polaco = español», se crea una tarjeta. Lo demás queda en tus correcciones.</p>
          <button class="btn primary wide" type="submit">Sesión hecha (15 min)</button></form>
      </div></div>`;
  }

  // ---------------- Conversación con Claude ----------------
  const ESCENAS = {
    pl: [['libre', 'Charla libre'], ['padres', 'Conocer a sus padres'], ['mesa', 'Cena de Nochebuena'], ['fiestas', 'El opłatek y la charla']],
    la: [['logica', 'Clase de lógica'], ['texto', 'Comenta tu lectura'], ['libre', 'Charla libre']],
    it: [['libre', 'Charla libre'], ['reunion', 'Una reunión'], ['cafe', 'Pausa del café']],
    grc: [['filosofia', 'Charla filosófica'], ['texto', 'Comenta tu lectura']]
  };
  const CH = {};
  // Con el plan exprés, la escena de su semana (`escena` en courses/pl-express.js)
  const escenaPlan = c => { const sc = planOn(c) && xWeekOf(c, planDia(c)).escena; return sc && (ESCENAS[c] || []).some(e => e[0] === sc) ? sc : null; };
  function chatState(c) { if (!CH[c]) CH[c] = { esc: escenaPlan(c) || (ESCENAS[c] || [['libre', 'Charla libre']])[0][0], turns: [], busy: false, ctl: null, review: null, err: '', listening: false }; return CH[c]; }
  function chatRules(c, sc) {
    const w = curWeek(c), words = knownWords(c, 150).join(', '), prog = (C(c).programa || [])[w - 1] || '';
    const yo = P().nombre ? ` El alumno se llama ${P().nombre}.` : '';
    // mientras va el plan exprés de ese idioma, lo que dice el plan; si no, la semana del curso
    const nivelCurso = n => (planOn(c) ? planNivelIA(c) : `Va por la semana ${w} de 8 (nivel ${n}). Gramática de esta semana: ${prog}`);
    if (c === 'pl') {
      const fam = (P().pareja.familia || '').trim();
      const famTxt = fam ? ` La familia de su novia: ${fam.replace(/\n+/g, '; ')}.` : '';
      const novia = P().pareja.nombre ? ` Su novia se llama ${P().pareja.nombre}.` : '';
      const escena = sc === 'padres' ? 'Interpretas a la madre de su novia, que le conoce hoy en su casa. Le tratas de usted (Pan) al principio. Eres amable y curiosa: pregúntale por él, su trabajo, España y su familia.'
        : sc === 'mesa' ? 'Es la cena de Nochebuena (Wigilia) con la familia de su novia. Interpretas al padre, sentado a su lado: le ofreces platos (barszcz, pierogi, karp), le preguntas si le gustan y le das conversación sencilla.'
          : sc === 'fiestas' ? 'Es Nochebuena en casa de la familia de su novia. Interpretas a la tía: primero compartes el opłatek con él y le deseas algo sencillo (salud, felicidad, que aprenda polaco) para que él te desee algo a ti; después le haces, de una en una, las preguntas típicas: cómo se conocieron, cuánto tiempo llevan juntos, si le gusta Polonia, qué tal la Navidad en España.'
          : 'Charla amistosa y sencilla sobre los temas de esta semana: ' + C(c).temasChat.join(', ') + '.';
      const nivel = planOn(c) ? planNivelIA(c) : `Va por la semana ${w} de 8 de un curso intensivo (nivel A1-A2). Gramática de esta semana: ${prog}`;
      return `Eres un compañero de conversación para un hispanohablante que aprende polaco para pasar la Navidad con la familia de su novia. ${nivel}${yo}${novia}${famTxt}\nEscena: ${escena}\nReglas:\n- Escribe SOLO en polaco, con frases muy cortas (máximo 12 palabras) y vocabulario básico.\n- Usa sobre todo palabras que ya conoce: ${words}.\n- Haz una sola pregunta sencilla en cada turno para que siga hablando.\n- Si escribe en español o se atasca, dale en una línea la frase polaca que necesita, entre comillas, y sigue.\n- No corrijas sus errores durante la charla: continúa con naturalidad.\n- Nada de traducciones ni explicaciones: solo tu turno en polaco.`;
    }
    if (c === 'la') {
      const lect = nextReading('la');
      const escena = sc === 'logica' ? 'Eres un maestro de lógica escolástica en una universidad del siglo XVII. Conversas con un discípulo nuevo sobre qué es la lógica, el término, la proposición y el silogismo, con ejemplos sencillos.'
        : sc === 'texto' ? `Comentáis la lectura «${lect ? lect.titulo : 'Logica in scholā'}»: hazle preguntas sencillas sobre ella.`
          : 'Charla sencilla sobre lo que hace hoy y sobre filosofía.';
      return `Eres un interlocutor en latín para un hispanohablante que aprende latín para leer lógica y filosofía escolástica. ${nivelCurso('inicial')}${yo}\nEscena: ${escena}\nReglas:\n- Escribe SOLO en latín sencillo, en frases cortas (máximo 10 palabras), y marca las vocales largas con macrón (ā ē ī ō ū).\n- Usa sobre todo la gramática de su semana y palabras que ya conoce: ${words}.\n- Haz una pregunta sencilla en cada turno.\n- Si escribe en español, dale en una línea la frase latina que necesita, entre comillas, y sigue.\n- No corrijas durante la charla. Nada de traducciones ni explicaciones: solo tu turno en latín.`;
    }
    if (c === 'it') {
      const escena = sc === 'reunion' ? 'Estáis en una reunión de equipo. Eres su responsable italiana: le preguntas por su proyecto, los plazos y sus propuestas. Le tratas de Lei.'
        : sc === 'cafe' ? 'Pausa del café con un colega italiano: charla informal, de tú, sobre el fin de semana, la comida o el trabajo.'
          : 'Charla sencilla sobre los temas de esta semana: ' + (C(c).temasChat || []).join(', ') + '.';
      return `Eres un compañero de conversación para un hispanohablante que aprende italiano para el trabajo. ${nivelCurso('A1-A2')}${yo}\nEscena: ${escena}\nReglas:\n- Escribe SOLO en italiano, con frases cortas (máximo 12 palabras).\n- Usa sobre todo palabras que ya conoce: ${words}.\n- Haz una sola pregunta sencilla en cada turno.\n- Si escribe en español o se atasca, dale en una línea la frase italiana que necesita, entre comillas, y sigue.\n- No corrijas durante la charla. Nada de traducciones: solo tu turno en italiano.`;
    }
    if (c === 'grc') {
      const lect = nextReading('grc');
      const escena = sc === 'texto' && lect ? `Comentáis la lectura «${lect.titulo}»: hazle preguntas sencillas sobre ella.` : 'Eres un filósofo ateniense que charla con un discípulo sobre la virtud, el alma y el saber, con ejemplos sencillos.';
      return `Eres un interlocutor en griego antiguo (ático) para un hispanohablante que lo aprende para leer filosofía. ${nivelCurso('inicial')}${yo}\nEscena: ${escena}\nReglas:\n- Escribe SOLO en griego ático sencillo, con acentos y espíritus, en frases cortas (máximo 10 palabras).\n- Usa sobre todo palabras que ya conoce: ${words}.\n- Haz una pregunta sencilla en cada turno.\n- Si escribe en español, dale en una línea la frase griega que necesita, entre comillas, y sigue.\n- No corrijas durante la charla. Nada de traducciones: solo tu turno en griego.`;
    }
    return `Eres un compañero de conversación en ${lower(c)} para un hispanohablante principiante. Frases cortas, una pregunta por turno, solo en ${lower(c)}.`;
  }
  // Manos libres: escucha › envía al callar › Claude responde › lo oyes › vuelve a escuchar
  const HF = { on: false, c: null, phase: '', misses: 0, turns: 0 };
  const HF_TXT = { escucho: 'Te escucho… habla cuando quieras', pienso: 'Claude está pensando…', hablo: 'Claude te contesta…' };
  function hfStart(c) {
    const st = chatState(c);
    if (st.busy) return;
    HF.on = true; HF.c = c; HF.misses = 0; HF.turns = 0; st.err = '';
    VO.TTS.stop();
    if (!st.turns.length) { HF.phase = 'pienso'; chatCall(c, { quiet: true }).then(hfAfter); }
    else hfListen();
  }
  function hfListen() {
    if (!HF.on) return;
    if (ui.view !== 'chat' || ui.course !== HF.c) { hfStop(); return; }
    const c = HF.c, st = chatState(c);
    HF.phase = 'escucho'; render();
    let text = '', error = '';
    VO.STT.listen(courseOf(c).oido, {
      maxMs: 15000,
      onresult: alts => { text = String(alts[0] || '').trim(); },
      onerror: err => { error = err; },
      onend: () => {
        if (!HF.on) return;
        if (text) {
          HF.misses = 0; HF.turns++;
          st.turns.push({ role: 'user', content: text.slice(0, 1500) }); st.review = null;
          HF.phase = 'pienso';
          chatCall(c, { quiet: true }).then(hfAfter);
          return;
        }
        if (/not-allowed|service-not-allowed|no-support|language-not-supported|network|audio-capture/.test(error)) { hfStop(); st.err = sttError(error); render(); return; }
        if (++HF.misses >= 3) { hfStop(); render(); toast('No te oigo. Pulsa «Manos libres» para seguir.'); return; }
        hfListen();
      }
    });
  }
  function hfAfter(reply) {
    if (!HF.on) return;
    if (!reply) { hfStop(); render(); return; }
    if (HF.turns >= 40) { hfStop(); render(); toast('Pausa: llevas un buen rato. Pulsa «Manos libres» para seguir.'); return; }
    HF.phase = 'hablo'; render();
    say(HF.c, reply, { onend: () => { if (HF.on) setTimeout(hfListen, 300); } });
  }
  function hfStop() { if (!HF.on && !HF.phase) return; HF.on = false; HF.phase = ''; VO.STT.stop(); VO.TTS.stop(); }
  function vChat() {
    const c = ui.course, st = chatState(c), hear = canHear(c), hf = HF.on && HF.c === c;
    let h = `${backBtn('hablar', 'Hablar')}<h1 class="page">Conversación</h1>`;
    if (!aiReady()) return h + `<div class="card"><p>La conversación usa Claude con tu propia clave de la API: te cuesta unos céntimos al día y la clave se queda en este móvil.</p><button class="btn primary" data-go="ajustes">Añadir clave en Ajustes</button></div>`;
    const scenes = ESCENAS[c] || [['libre', 'Charla libre']];
    h += `<div class="chips" role="group" aria-label="Escena">${scenes.map(e => `<button class="chip ${st.esc === e[0] ? 'on' : ''}" data-act="chat-scene" data-s="${e[0]}" aria-pressed="${st.esc === e[0]}" ${st.busy || hf ? 'disabled' : ''}>${esc(e[1])}</button>`).join('')}</div>`;
    let log = `<div class="chatlog" id="chatlog" aria-live="polite">`;
    if (!st.turns.length) log += `<p class="muted">Elige una escena y pulsa Empezar.${hear ? ' Con «Manos libres» hablas sin tocar la pantalla.' : silent() ? ' Modo silencio: escribes y las respuestas no se leen en voz alta.' : ''}</p>`;
    st.turns.forEach((t, i) => {
      if (t.role === 'assistant') {
        const live = i === st.turns.length - 1 && st.busy;
        log += `<div class="msg ai"><p class="t" lang="${c}" ${live ? 'id="streaming"' : ''}>${esc(t.content) || '<span class="muted">Pensando…</span>'}</p>${t.content && !live ? `<div class="msg-tools">${sayBtn(c, t.content)}<button class="btn tiny ghost" data-act="chat-tr" data-i="${i}" ${t.trBusy ? 'disabled' : ''}>${t.trBusy ? 'Traduciendo…' : 'Traducir'}</button></div>${t.tr ? `<p class="tr">${esc(t.tr)}</p>` : ''}` : ''}</div>`;
      } else log += `<div class="msg me"><p class="t" lang="${c}">${esc(t.content)}</p></div>`;
    });
    log += '</div>';
    if (st.err) log += `<p class="err">${esc(st.err)}</p>`;
    let bar = '';
    if (hf) {
      // Manos libres: sin pestañas ni cabecera; el estado y un botón grande de parar, abajo, al alcance del pulgar
      ui.flow = true;
      bar = actbar(`<div class="hf" data-key="hf"><div class="hf-row"><span class="hf-dot ${HF.phase}" aria-hidden="true">${HF.phase === 'escucho' ? I.mic : HF.phase === 'hablo' ? I.play : I.talk}</span><p class="hf-phase" aria-live="polite">${esc(HF_TXT[HF.phase] || '')}</p></div><button class="hf-stop" data-act="hf-stop">${I.stop}<span>Parar manos libres</span></button></div>`);
    } else if (!st.turns.length) {
      log += `<div class="row-btns"><button class="btn primary" data-act="chat-start" ${st.busy ? 'disabled' : ''}>Empezar</button>${hear ? `<button class="btn" data-act="hf-start" ${st.busy ? 'disabled' : ''}>${I.mic}Manos libres</button>` : ''}</div>`;
    } else {
      log += `<form class="composer" data-act="chat-send"><label for="chatin" class="sr">Tu mensaje</label><textarea id="chatin" rows="2" lang="${c}" data-keep placeholder="${c === 'la' ? 'Scrībe Latīnē…' : 'Escribe en ' + esc(lower(c)) + '…'}" ${st.busy ? 'disabled' : ''}></textarea>
        ${hear ? `<button class="btn mic icon ${st.listening ? 'on' : ''}" type="button" data-act="chat-mic" aria-label="Dictar" ${st.busy || st.listening ? 'disabled' : ''}>${I.mic}</button>` : ''}<button class="btn primary" type="submit" ${st.busy ? 'disabled' : ''}>Enviar</button></form>`;
    }
    if (st.turns.length) log += `<div class="row-btns">${st.busy && !hf ? '<button class="btn ghost" data-act="chat-stop">Parar</button>' : ''}${hear && !hf ? `<button class="btn" data-act="hf-start" ${st.busy ? 'disabled' : ''}>${I.mic}Manos libres</button>` : ''}<button class="btn" data-act="chat-review" ${st.busy || !st.turns.some(t => t.role === 'user') ? 'disabled' : ''}>Terminar y corregir</button><button class="btn ghost" data-act="chat-reset" ${st.busy || hf ? 'disabled' : ''}>Nueva conversación</button></div>`;
    const review = st.review ? reviewHtml(c, st.review) : (WIDE_Q.matches ? `<div class="card muted small">Cuando termines, pulsa «Terminar y corregir»: aquí verás tus errores y las palabras que te habrían servido.</div>` : '');
    return h + `<div class="two chat-two"><div class="col-main">${log}</div><div class="col-side">${review}</div></div>` + bar;
  }
  function chatScroll() {
    const box = $('#chatlog'), st = chatState(ui.course);
    if (!box) return;
    const n = st.turns.length * 2 + (st.busy ? 1 : 0);
    if (box.__n !== n) { box.__n = n; box.scrollTop = box.scrollHeight; }
  }
  function reviewHtml(c, r) {
    if (r === 'busy') return `<div class="card"><p class="muted">Revisando tus mensajes…</p></div>`;
    let h = `<div class="card review-card"><h2>Corrección</h2><p>${esc(r.resumen || '')}</p>`;
    if (r.correcciones && r.correcciones.length) h += `<ul class="corr">${r.correcciones.map(x => `<li><span class="bad t">${esc(x.dijiste)}</span><span class="ok t">${esc(x.mejor)}</span><span class="muted">${esc(x.explicacion)}</span></li>`).join('')}</ul>`;
    else h += '<p class="okmsg">Sin errores importantes.</p>';
    if (r.palabras && r.palabras.length) h += `<h3>Palabras que te habrían servido</h3><ul class="vocab">${r.palabras.map((p, i) => `<li>${sayBtn(c, p.t)}<span class="t">${esc(p.t)}</span><span class="muted">${esc(p.es)}</span><button class="btn tiny" data-act="rev-card" data-i="${i}">Añadir</button></li>`).join('')}</ul>`;
    return h + '</div>';
  }
  async function chatCall(c, o) {
    o = o || {};
    const st = chatState(c), a = P().ajustes.ia;
    st.busy = true; st.err = ''; st.ctl = new AbortController();
    let hist = st.turns.slice(-20);
    if (hist.length && hist[0].role === 'user') hist = hist.slice(1);
    const messages = [{ role: 'user', content: 'Empieza tú: saluda y haz una primera pregunta sencilla.' }].concat(hist.map(t => ({ role: t.role, content: t.content })));
    const reply = { role: 'assistant', content: '' };
    st.turns.push(reply);
    render();
    try {
      const res = await AI.run({ key: a.key, model: a.modelo, system: chatRules(c, st.esc), messages, maxTokens: 1500, effort: 'low', signal: st.ctl.signal,
        onText: text => {
          reply.content = text;
          const el = $('#streaming'), box = $('#chatlog');
          if (el) el.textContent = text;
          if (box && box.scrollHeight - box.scrollTop - box.clientHeight < 90) box.scrollTop = box.scrollHeight;
        } });
      reply.content = res.text.trim();
      touch();
    } catch (e) {
      reply.content = (e && e.text) || '';
      if (!reply.content) st.turns.pop();
      st.err = AI.message(e);
    } finally {
      st.busy = false; st.ctl = null;
      if (ui.view === 'chat') render();
      if (reply.content && !o.quiet && P().ajustes.autoAudio && ui.view === 'chat') say(c, reply.content);
    }
    return st.err ? '' : reply.content;
  }
  async function chatReview(c) {
    const st = chatState(c), a = P().ajustes.ia;
    const transcript = st.turns.map(t => (t.role === 'user' ? 'ALUMNO: ' : 'TÚ: ') + t.content).join('\n');
    const idioma = c === 'la' ? 'latín (marca las vocales largas con macrón)' : lower(c);
    const prompt = `Eres profesor de ${idioma} para hispanohablantes. Revisa SOLO los mensajes del ALUMNO de esta conversación (semana ${curWeek(c)} de 8, nivel inicial).\nDevuelve únicamente un JSON con esta forma:\n{"resumen": "una o dos frases en español sobre cómo lo ha hecho", "correcciones": [{"dijiste": "lo que escribió", "mejor": "versión correcta y natural", "explicacion": "breve, en español"}], "palabras": [{"t": "palabra o frase útil", "es": "traducción al español"}]}\nComo mucho 6 correcciones (las más útiles) y 6 palabras que le habrían servido. Si no hay errores, "correcciones": [].\n\nConversación:\n${transcript}`;
    st.review = 'busy'; render();
    try {
      const r = await AI.json({ key: a.key, model: a.modelo, maxTokens: 6000, effort: 'medium', messages: [{ role: 'user', content: prompt }] });
      st.review = { resumen: String((r && r.resumen) || ''), correcciones: Array.isArray(r && r.correcciones) ? r.correcciones.slice(0, 8) : [], palabras: Array.isArray(r && r.palabras) ? r.palabras.slice(0, 8) : [] };
      st.review.correcciones.forEach(x => L(c).err.unshift({ d: todayStr(), dijiste: String(x.dijiste || ''), mejor: String(x.mejor || ''), exp: String(x.explicacion || ''), src: 'Conversación' }));
      L(c).err = L(c).err.slice(0, 80);
      ST.mark(c);
    } catch (e) { st.review = null; st.err = AI.message(e); }
    if (ui.view === 'chat') render();
  }
  async function translateMsg(c, i) {
    const st = chatState(c), t = st.turns[i], a = P().ajustes.ia;
    if (!t) return;
    t.trBusy = true; render();
    try {
      const r = await AI.run({ key: a.key, model: a.rapido, maxTokens: 1000, effort: 'low', messages: [{ role: 'user', content: `Traduce al español este mensaje en ${lower(c)}, de forma natural y en una sola línea, sin comentarios:\n${t.content}` }] });
      t.tr = r.text.trim();
    } catch (e) { st.err = AI.message(e); }
    t.trBusy = false; if (ui.view === 'chat') render();
  }
  async function askWord() {
    const w = ui.word, a = P().ajustes.ia;
    if (!w) return;
    w.busy = true; render();
    try {
      const r = await AI.run({ key: a.key, model: a.rapido, maxTokens: 1000, effort: 'low', messages: [{ role: 'user', content: `Palabra en ${lower(ui.course)}: «${w.w}». Aparece en esta frase: «${w.sent}». Responde en español en una sola línea: forma del diccionario — significado aquí — forma gramatical. Nada más.` }] });
      w.ai = r.text.trim();
    } catch (e) { w.ai = AI.message(e); }
    w.busy = false; if (ui.word === w) render();
  }
  async function genReading(c) {
    if (!aiReady()) { ui.gen.err = AI.message({ code: 'no_key' }); render(); return; }
    ui.gen.busy = true; ui.gen.err = ''; render();
    const w = curWeek(c), words = knownWords(c, 160).join(', ');
    const temas = C(c).temasChat || ['la vida diaria'], tema = temas[(G(c).l.length + w) % temas.length];
    const prog = (C(c).programa || [])[w - 1] || '';
    const extra = c === 'la' ? '\n- Latín con vocabulario filosófico y escolástico. Marca con macrón TODAS las vocales largas (ā ē ī ō ū), también en las claves de la glosa.' : c === 'pl' ? '\n- Polaco natural de nivel A1-A2, con todos los signos diacríticos.' : c === 'grc' ? '\n- Griego ático con acentos y espíritus, vocabulario filosófico.' : '';
    const prompt = `Escribe una lectura graduada en ${lower(c)} para un hispanohablante en la semana ${w} de 8 de un curso intensivo. Su objetivo: ${courseOf(c).meta.toLowerCase()}. Tema: ${tema}.\n- Entre 90 y 140 palabras, en frases cortas. Gramática de su semana: ${prog}\n- Usa sobre todo estas palabras que ya conoce: ${words}. Como mucho 8 palabras nuevas.${extra}\nDevuelve SOLO un JSON con esta forma:\n{"titulo": "título en ${lower(c)}", "texto": "el texto", "glosa": {"cada forma del texto en minúsculas, tal como aparece": "traducción al español; nota gramatical breve si ayuda"}, "traduccion": "traducción al español", "preguntas": [{"q": "pregunta en español", "ops": ["respuesta correcta", "incorrecta", "incorrecta"], "ok": 0}]}\nLa glosa debe incluir TODAS las palabras distintas del texto. Escribe 3 preguntas de comprensión.`;
    try {
      const a = P().ajustes.ia;
      const r = await AI.json({ key: a.key, model: a.modelo, maxTokens: 8000, effort: 'medium', messages: [{ role: 'user', content: prompt }] });
      if (!r || typeof r.texto !== 'string' || typeof r.titulo !== 'string') throw { code: 'bad_json' };
      const item = saveGenerated(c, r, { origen: 'ia', nivel: 'Hecha para ti · semana ' + w });
      ui.gen.busy = false;
      go('lectura', item.id);
      return;
    } catch (e) { ui.gen.err = AI.message(e); }
    ui.gen.busy = false; render();
  }

  // ---------------- Niveles 2 y 3: unidades que prepara Claude ----------------
  // Prompts: genPlanPrompt (plan de la unidad), genLessonPrompt (una lección), genReadingPrompt (una lectura)
  // y glossPrompt (palabras que faltan en la glosa). Todo se valida antes de guardarse en <c>-niveles.
  const GEN = { busy: '', err: {}, prog: '' };
  function unitInfo(c, uk) {
    const m = /^n(\d+)u(\d+)$/.exec(uk), n = +m[1], u = +m[2], lv = niveles(c).find(x => x.n === n) || { n, nombre: 'Nivel ' + n, lema: '' };
    return { n, u, lv, tema: Array.isArray(lv.temario) ? lv.temario[u - 1] || '' : '' };
  }
  const IDIOMA_REGLAS = {
    pl: 'Polaco correcto y natural, con todos los signos diacríticos.',
    la: 'Latín correcto; marca con macrón TODAS las vocales largas (ā ē ī ō ū), también en vocab, ejemplos y claves de la glosa.',
    grc: 'Griego ático correcto, con acentos y espíritus; en el vocabulario, el enunciado del diccionario (λόγος, -ου, ὁ).',
    it: 'Italiano correcto y natural, registro profesional cuando toque (Lei).'
  };
  function learnerContext(c) {
    const words = shuf(knownWords(c, 400), rng(K.hash(todayStr()).length + 11)).slice(0, 70);
    const f = L(c).fallos, fx = Object.keys(f).sort((a, b) => (f[a].d < f[b].d ? 1 : -1)).slice(0, 6).map(k => `${f[k].q} → ${f[k].a}`);
    const ex = L(c).err.slice(0, 5).map(e => (e.dijiste ? `«${e.dijiste}» → «${e.mejor}»` : `«${e.mejor}»`));
    const done = allLessons(c).filter(l => L(c).lec[l.id]).length;
    return `Hispanohablante de España${P().nombre ? ', se llama ' + P().nombre : ''}; estudia unas horas al día. Lleva ${done} lecciones hechas.\n`
      + `Programa ya estudiado (nivel 1): ${(C(c).programa || []).join(' | ')}\n`
      + (words.length ? `Muestra de su vocabulario: ${words.join(', ')}.\n` : '')
      + (fx.length || ex.length ? `Errores recientes: ${fx.concat(ex).join('; ')}.\n` : '');
  }
  const LESSON_SCHEMA = '{"titulo": "título breve en español", "min": 40, "intro": "2 o 3 frases: qué aprende y para qué", "vocab": [["palabra o frase en el idioma", "traducción"]], "bloques": [{"t": "p", "x": "explicación; *cursiva* para formas del idioma"}, {"t": "tabla", "cab": ["col 1", "col 2"], "filas": [["…", "…"]], "audio": [0]}, {"t": "nota", "x": "truco o aviso"}, {"t": "ej", "items": [["frase de ejemplo", "traducción"]]}], "ejercicios": [{"t": "mc", "q": "pregunta", "ops": ["correcta", "otra", "otra"], "ok": 0}, {"t": "oir", "x": "palabra", "ops": ["palabra", "parecida", "parecida"], "ok": 0}, {"t": "orden", "es": "frase en español", "x": "frase en el idioma, palabras separadas por espacios"}, {"t": "decir", "es": "frase en español", "x": "frase en el idioma"}]}';
  function styleRules(c) {
    const co = courseOf(c);
    return `Reglas:\n- Español de España, de tú, conciso y correcto. Nada de relleno ni de saludos.\n- ${IDIOMA_REGLAS[c] || 'Idioma correcto y natural.'}\n- Construye sobre lo que ya sabe y no repitas su vocabulario: las tarjetas (vocab) deben ser nuevas.\n`
      + (co.oido ? '- Puedes usar ejercicios «decir» (como mucho 2).\n' : '- NO uses ejercicios «decir»: este idioma no tiene reconocimiento de voz.\n')
      + '- En «oir», x es exactamente una de las opciones y ok su posición. En «orden», x tiene de 3 a 9 palabras separadas por espacios.\n';
  }
  function genPlanPrompt(c, uk) {
    const info = unitInfo(c, uk), co = courseOf(c);
    return `Eres el autor de un curso de ${lower(c)} (${co.meta.toLowerCase()}). PLAN DE UNIDAD: prepara la unidad ${info.u} de 8 del ${info.lv.nombre} («${info.lv.lema}»). Tema de la unidad: «${info.tema}».\n`
      + `El alumno:\n${learnerContext(c)}`
      + `Devuelve SOLO un JSON con esta forma:\n{"titulo": "título breve de la unidad, en español", "objetivos": ["3 o 4 objetivos concretos"], "lecciones": [{"titulo": "…", "foco": "qué gramática, vocabulario o texto trabaja, en una frase"}], "lecturas": [{"titulo": "…", "foco": "…"}]}\n`
      + 'Exactamente 6 lecciones y 2 lecturas, de menos a más difícil, con progresión clara desde lo que ya sabe. Español de España, de tú, conciso.';
  }
  function genLessonPrompt(c, uk, j) {
    const info = unitInfo(c, uk), g = NV(c).u[uk], plan = g.plan, p = plan.lecciones[j];
    return `Eres el autor de un curso de ${lower(c)} (${courseOf(c).meta.toLowerCase()}). Escribe la LECCIÓN COMPLETA ${j + 1} de ${plan.lecciones.length} de la unidad «${plan.titulo}» (${info.lv.nombre}: ${info.lv.lema}; tema: ${info.tema}).\n`
      + `Título: «${p.titulo}». Foco: ${p.foco}\nObjetivos de la unidad: ${(plan.objetivos || []).join('; ')}\nLecciones de la unidad: ${plan.lecciones.map((x, i) => (i + 1) + '. ' + x.titulo).join(' | ')}\n`
      + `El alumno:\n${learnerContext(c)}${styleRules(c)}`
      + '- Entre 12 y 20 tarjetas en vocab. Bloques: explicación clara, una tabla si hay paradigma (audio = columnas en el idioma), ejemplos (ej) y alguna nota.\n- Entre 6 y 9 ejercicios variados.\n'
      + `Devuelve SOLO un JSON con esta forma:\n${LESSON_SCHEMA}`;
  }
  function genReadingPrompt(c, uk, j) {
    const info = unitInfo(c, uk), g = NV(c).u[uk], plan = g.plan, p = plan.lecturas[j];
    return `Eres el autor de un curso de ${lower(c)} (${courseOf(c).meta.toLowerCase()}). Escribe la LECTURA DE UNIDAD ${j + 1} de la unidad «${plan.titulo}» (${info.lv.nombre}: ${info.lv.lema}; tema: ${info.tema}).\n`
      + `Título: «${p.titulo}». Foco: ${p.foco}\nEl alumno:\n${learnerContext(c)}${styleRules(c)}`
      + '- Entre 120 y 220 palabras. Si el foco es un texto real, selecciona o adapta con fidelidad y dilo en las notas.\n- La glosa incluye TODAS las palabras distintas del texto, en minúsculas y escritas como aparecen.\n- 3 preguntas de comprensión en español.\n'
      + 'Devuelve SOLO un JSON con esta forma:\n{"titulo": "…", "nivel": "nivel orientativo, p. ej. B1", "texto": "…", "traduccion": "traducción al español, natural y fiel", "glosa": {"forma": "traducción; análisis breve si ayuda"}, "preguntas": [{"q": "…", "ops": ["correcta", "otra", "otra"], "ok": 0}], "notas": "2 a 4 notas breves sobre lo difícil"}';
  }
  const glossPrompt = (c, r, words) => `GLOSA QUE FALTA. Texto en ${lower(c)}:\n<<<\n${r.texto}\n>>>\nDa la traducción al español, con un análisis breve si ayuda, de estas formas del texto: ${words.join(', ')}.\nDevuelve SOLO un JSON {"forma": "significado"} con exactamente esas formas, en minúsculas.`;
  const validOps = ops => Array.isArray(ops) && ops.length >= 2 && ops.length <= 6 && ops.every(o => str(String(o == null ? '' : o))) && new Set(ops.map(String)).size === ops.length;
  const fixStars = s => ((s.replace(/\*\*/g, '').split('*').length - 1) % 2 ? s.replace(/\*/g, '') : s);
  function validatePlan(raw, tema) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw { code: 'bad_json' };
    const item = x => ({ titulo: clip(x.titulo, 90), foco: clip(x.foco || '', 300) });
    const ls = (Array.isArray(raw.lecciones) ? raw.lecciones : []).filter(x => x && str(x.titulo)).slice(0, 8).map(item);
    const rs = (Array.isArray(raw.lecturas) ? raw.lecturas : []).filter(x => x && str(x.titulo)).slice(0, 3).map(item);
    if (ls.length < 3) throw { code: 'bad_json' };
    return { titulo: clip(str(raw.titulo) ? raw.titulo : tema, 90), objetivos: (Array.isArray(raw.objetivos) ? raw.objetivos : []).filter(str).slice(0, 6).map(x => clip(x, 180)), lecciones: ls, lecturas: rs };
  }
  function validateLesson(c, raw, id, p) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw { code: 'bad_json' };
    const seen = new Set();
    for (const l of allLessons(c)) l.vocab.forEach(v => seen.add(K.normKey(v[0])));
    for (const k of Object.keys(PR(c).c)) seen.add(K.normKey(PR(c).c[k].t));
    const vocab = [];
    for (const v of Array.isArray(raw.vocab) ? raw.vocab : []) {
      if (!Array.isArray(v) || !str(v[0]) || !str(v[1])) continue;
      const k = K.normKey(v[0].trim());
      if (seen.has(k)) continue;
      seen.add(k); vocab.push([clip(v[0], 160), clip(v[1], 240)]);
      if (vocab.length >= 30) break;
    }
    const bloques = [];
    for (const b of Array.isArray(raw.bloques) ? raw.bloques : []) {
      if (!b || typeof b !== 'object') continue;
      if ((b.t === 'p' || b.t === 'nota') && str(b.x)) bloques.push({ t: b.t, x: fixStars(clip(b.x, 2400)) });
      else if (b.t === 'ej' && Array.isArray(b.items)) {
        const items = b.items.filter(it => Array.isArray(it) && str(it[0]) && str(it[1])).slice(0, 16).map(it => [clip(it[0], 240), clip(it[1], 240)]);
        if (items.length) bloques.push({ t: 'ej', items });
      } else if (b.t === 'tabla' && Array.isArray(b.cab) && b.cab.length && Array.isArray(b.filas)) {
        const cab = b.cab.slice(0, 6).map(x => clip(x, 60));
        const filas = b.filas.filter(Array.isArray).slice(0, 24).map(f => { const r = f.slice(0, cab.length).map(x => clip(x == null ? '' : x, 120)); while (r.length < cab.length) r.push(''); return r; });
        const audio = (Array.isArray(b.audio) ? b.audio : []).map(Number).filter(j => Number.isInteger(j) && j >= 0 && j < cab.length);
        if (filas.length) bloques.push({ t: 'tabla', cab, filas, audio });
      }
    }
    const ejercicios = [], oido = !!courseOf(c).oido;
    for (const e of Array.isArray(raw.ejercicios) ? raw.ejercicios : []) {
      if (!e || typeof e !== 'object') continue;
      if (e.t === 'mc' && str(e.q) && validOps(e.ops)) {
        const ops = e.ops.map(String), ok = Number(e.ok);
        if (Number.isInteger(ok) && ok >= 0 && ok < ops.length) ejercicios.push({ t: 'mc', q: fixStars(clip(e.q, 300)), ops, ok });
      } else if (e.t === 'oir' && str(e.x) && validOps(e.ops)) {
        const ops = e.ops.map(String), ok = ops.indexOf(String(e.x));
        if (ok >= 0) ejercicios.push({ t: 'oir', x: String(e.x), ops, ok });
      } else if (e.t === 'orden' && str(e.es) && str(e.x) && e.x.trim().split(/\s+/).length >= 2) ejercicios.push({ t: 'orden', es: clip(e.es, 240), x: e.x.trim().replace(/\s+/g, ' ') });
      else if (e.t === 'decir' && oido && str(e.es) && str(e.x)) ejercicios.push({ t: 'decir', es: clip(e.es, 240), x: clip(e.x, 240) });
    }
    // Las tarjetas repetidas se quitan sin rechazar la lección (una lección de gramática puede no traer palabras nuevas).
    if (!str(raw.intro) || ejercicios.length < 3 || !bloques.length) throw { code: 'bad_json' };
    return { id, titulo: clip(str(raw.titulo) ? raw.titulo : p.titulo, 120), min: clamp(Math.round(Number(raw.min) || 40), 15, 90), intro: fixStars(clip(raw.intro, 1500)), vocab, bloques, ejercicios, d: todayStr() };
  }
  function validateReading(c, raw, id, p, nivel) {
    if (!raw || typeof raw !== 'object' || !str(raw.texto)) throw { code: 'bad_json' };
    const glosa = {};
    if (raw.glosa && typeof raw.glosa === 'object') for (const k of Object.keys(raw.glosa).slice(0, 1500)) { const v = raw.glosa[k]; if (str(String(v == null ? '' : v))) glosa[String(k).toLowerCase()] = clip(v, 240); }
    const preguntas = (Array.isArray(raw.preguntas) ? raw.preguntas : []).filter(q => q && str(q.q) && validOps(q.ops)).map(q => ({ q: clip(q.q, 300), ops: q.ops.map(String), ok: Number(q.ok) })).filter(q => Number.isInteger(q.ok) && q.ok >= 0 && q.ok < q.ops.length).slice(0, 5);
    return { id, titulo: clip(str(raw.titulo) ? raw.titulo : p.titulo, 120), nivel: clip(str(raw.nivel) ? raw.nivel : nivel, 40), texto: clip(raw.texto, 6000), traduccion: str(raw.traduccion) ? clip(raw.traduccion, 6000) : '', glosa, preguntas, notas: raw.notas ? clip(Array.isArray(raw.notas) ? raw.notas.join(' ') : String(raw.notas), 1500) : '', d: todayStr() };
  }
  const missingGloss = r => Array.from(new Set(K.words(r.texto).filter(w => glossFor(r, w) == null).map(w => w.toLowerCase())));
  function genProgress(t) { GEN.prog = 'Recibiendo… ' + Math.round(t.length / 1000) + ' mil caracteres'; const el = $('#genprog'); if (el) el.textContent = GEN.prog; }
  async function genPlanRaw(c, uk) {
    const a = P().ajustes.ia, info = unitInfo(c, uk);
    const raw = await AI.json({ key: a.key, model: a.modelo, maxTokens: 16000, effort: 'medium', messages: [{ role: 'user', content: genPlanPrompt(c, uk) }], onText: genProgress });
    const plan = validatePlan(raw, info.tema);
    NV(c).u[uk] = Object.assign({ lecciones: [], lecturas: [] }, NV(c).u[uk], { plan, d: todayStr() });
    ST.mark(c + '-niveles');
  }
  async function genPlan(c, uk) {
    const k = 'plan:' + c + ':' + uk;
    if (GEN.busy) return;
    if (!aiReady()) { GEN.err[k] = AI.message({ code: 'no_key' }); render(); return; }
    GEN.busy = k; GEN.err[k] = ''; GEN.prog = ''; render();
    try { await genPlanRaw(c, uk); } catch (e) { GEN.err[k] = AI.message(e) || 'No se ha podido preparar.'; }
    GEN.busy = ''; GEN.prog = ''; render();
  }
  async function genItem(c, id) {
    const m = GEN_RE.exec(id || '');
    if (!m || GEN.busy) return;
    if (!aiReady()) { GEN.err[id] = AI.message({ code: 'no_key' }); render(); return; }
    const n = +m[2], uk = ukey(n, +m[3]), isR = m[4] === 'r', j = +m[5] - 1;
    GEN.busy = id; GEN.err[id] = ''; GEN.prog = ''; render();
    try {
      if (!NV(c).u[uk] || !NV(c).u[uk].plan) await genPlanRaw(c, uk);
      const plan = NV(c).u[uk].plan, p = (isR ? plan.lecturas : plan.lecciones)[j];
      if (!p) throw { code: 'bad_json' };
      const a = P().ajustes.ia;
      const raw = await AI.json({ key: a.key, model: a.modelo, maxTokens: 16000, effort: 'medium', messages: [{ role: 'user', content: isR ? genReadingPrompt(c, uk, j) : genLessonPrompt(c, uk, j) }], onText: genProgress });
      const item = isR ? validateReading(c, raw, id, p, 'Nivel ' + n) : validateLesson(c, raw, id, p);
      if (isR) {
        const miss = missingGloss(item);
        if (miss.length) {
          try {
            const more = await AI.json({ key: a.key, model: a.modelo, maxTokens: 4000, effort: 'low', messages: [{ role: 'user', content: glossPrompt(c, item, miss.slice(0, 120)) }] });
            if (more && typeof more === 'object') for (const k of Object.keys(more)) if (str(String(more[k] == null ? '' : more[k])) && item.glosa[k.toLowerCase()] == null) item.glosa[k.toLowerCase()] = clip(more[k], 240);
          } catch (e) { /* se guarda igual: la hoja de la palabra ofrece «Explícamela» */ }
        }
      }
      const g = NV(c).u[uk], arr = isR ? (g.lecturas = Array.isArray(g.lecturas) ? g.lecturas : []) : (g.lecciones = Array.isArray(g.lecciones) ? g.lecciones : []);
      while (arr.length < j) arr.push(null);
      arr[j] = item;
      ST.mark(c + '-niveles');
    } catch (e) { GEN.err[id] = AI.message(e) || 'No se ha podido preparar.'; }
    GEN.busy = ''; GEN.prog = '';
    render();
  }
  // Tras terminar una lección: adelanta lo siguiente que haya que preparar (si ya estás en los niveles nuevos)
  function prefetch(c, l) {
    if (!aiReady() || GEN.busy) return;
    if (!(l.nv > 1 || !nextLesson(c))) return;
    for (const lv of niveles(c)) {
      if (!Array.isArray(lv.temario) || !nivelAbierto(c, lv.n)) continue;
      for (const u of unitsOf(c, lv.n)) {
        if (!u.ready) { genPlan(c, u.key); return; }
        const pend = unitOrder(u).find(x => x.pend);
        if (pend) { genItem(c, pend.id); return; }
        if (!unitStats(c, u).done) return;
      }
    }
  }
  function vPreparar(c, id) {
    const m = GEN_RE.exec(id), n = +m[2], u = +m[3], uk = ukey(n, u), isR = m[4] === 'r', j = +m[5] - 1;
    const g = NV(c).u[uk], plan = g && g.plan, p = plan && (isR ? plan.lecturas : plan.lecciones)[j];
    const what = isR ? 'lectura' : 'lección', busy = GEN.busy === id, err = GEN.err[id];
    let h = `${backBtn('aprender', 'Aprender')}<p class="eyebrow">Nivel ${n} · unidad ${u} · ${what} ${j + 1}</p><h1 class="page">${esc(p ? p.titulo : unitInfo(c, uk).tema || 'Nueva unidad')}</h1>`;
    if (!nivelAbierto(c, n)) return h + `<div class="card locked"><p>${I.lock}<strong>El nivel ${n} todavía está cerrado.</strong></p><button class="btn" data-act="abrir-nivel" data-n="${n}">Abrir ya</button></div>`;
    if (!aiReady()) return h + `<div class="card"><p>Claude prepara esta ${what} a tu medida con tu clave de la API.</p><button class="btn primary" data-go="ajustes">Añadir clave en Ajustes</button></div>`;
    if (err) return h + `<div class="card center"><p class="err">${esc(err)}</p><button class="btn primary" data-act="gen-item" data-id="${esc(id)}">Reintentar</button></div>`;
    if (!busy && !GEN.busy) setTimeout(() => { if (splitParam(ui.param)[0] === id && !GEN.busy && !GEN.err[id]) genItem(c, id); }, 0);
    return h + `<div class="card center genbox"><span class="spin" aria-hidden="true"></span><p><strong>${busy ? `Preparando la ${what}…` : 'Esperando turno…'}</strong></p><p class="muted">Claude la escribe a tu medida, con lo que ya sabes. Suele tardar entre 30 y 60 s.</p><p class="muted small" id="genprog">${esc(busy ? GEN.prog : '')}</p></div>`;
  }

  // ---------------- Progreso ----------------
  const CONTROL = ['Grabar 2 minutos hablando del tema de la semana', 'Leer en voz alta un texto nuevo y entender el 80 %', 'Escuchar un audio nuevo de 3 minutos y resumirlo', 'Tener los repasos de tarjetas al día', 'Mantener 10-15 minutos de conversación sin cambiar de idioma'];
  const HITOS = {
    pl: [[2, '400 palabras; presentarte durante 2 minutos'], [4, '900 palabras; 5 minutos de conversación'], [6, '1.500 palabras; 15 minutos sobre tu trabajo'], [8, '2.000 palabras; 15 minutos sin pasarte al español']],
    la: [[2, '400 palabras; leer en voz alta sin trabarte'], [4, '800 palabras; entender «dicitur quod» y la pasiva'], [6, 'Leer un artículo de la Suma adaptado'], [8, 'Leer con ayuda la página de Juan de Santo Tomás']],
    it: [[2, '300 palabras; presentarte y hablar de tu trabajo'], [4, 'Escribir un correo formal sencillo'], [6, 'Proponer y negociar en una reunión'], [8, 'Opinar 5 minutos en una reunión']],
    grc: [[2, 'Leer en voz alta con soltura; 300 palabras'], [4, 'Traducir frases adaptadas de Platón'], [6, 'Reconocer participios y el genitivo absoluto'], [8, 'Leer con notas a Heráclito y la caverna']]
  };
  const DIA1 = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
  function minutesChart(c) {
    const td = today(), goal = dayGoal(c), days = [];
    for (let d = td - 13; d <= td; d++) days.push({ d, m: minutes(c, null, K.dayStr(d)) });
    const max = Math.max(goal, ...days.map(x => x.m), 10), total = days.reduce((a, x) => a + x.m, 0), act = days.filter(x => x.m > 0).length;
    const bars = days.map(x => {
      const lab = K.dayLabel(x.d, td), h = x.m ? Math.max(2, Math.round(x.m / max * 100)) : 0;
      return `<div class="cb${x.d === td ? ' today' : ''}" style="--h:${h}%" tabindex="0" role="img" aria-label="${esc(lab)}: ${x.m} min" data-tip="${esc(lab)} · ${x.m} min"><span class="cv num">${x.d === td && x.m ? x.m : ''}</span><i></i><span class="cd">${DIA1[new Date(x.d * 864e5).getUTCDay()]}</span></div>`;
    }).join('');
    return `<section class="card chart"><div class="row-between"><h2>Minutos al día</h2><span class="muted small">últimos 14 días</span></div>
      <div class="cbars" style="--goal:${Math.round(goal / max * 100)}%"><span class="goal" aria-hidden="true"><span>meta ${goal}</span></span>${bars}</div>
      <p class="muted small">${total} min en 14 días · ${act} ${act === 1 ? 'día' : 'días'} con estudio · media de ${Math.round(total / 14)} min al día</p>
      <details class="table-view" data-keep><summary>Ver en tabla</summary><table><thead><tr><th>Día</th><th>Minutos</th></tr></thead><tbody>${days.slice().reverse().map(x => `<tr><td>${esc(K.dayLabel(x.d, td))}</td><td class="num">${x.m}</td></tr>`).join('')}</tbody></table></details></section>`;
  }
  function vProgreso() {
    const c = ui.course, w = curWeek(c), run = running(), tot = ACTIVE.reduce((a, co) => a + minutes(co.id), 0), sk = streak(), np = L('pl').par.n || 0;
    const skTxt = tot >= 20 ? 'hoy ya cuenta' : sk ? `te faltan ${20 - tot} min para sumar hoy` : `con ${20 - tot} min más hoy, empiezas la racha`;
    let h = `<h1 class="page">Progreso</h1><div class="card streak"><span class="bignum num">${sk}</span><span><strong>${sk === 1 ? 'día seguido' : 'días seguidos'}</strong><span class="muted small">con al menos 20 minutos · hoy llevas ${tot} min: ${skTxt}${np ? ` · ${np} ${np === 1 ? 'sesión' : 'sesiones'} con ${esc(ella())}` : ''}</span></span></div>`;
    const tabsC = ACTIVE.filter(co => enCurso(co.id) || co.id === c);
    if (tabsC.length > 1) h += `<div class="chips" role="group" aria-label="Idioma">${tabsC.map(co => `<button class="chip ${co.id === c ? 'on' : ''}" data-course="${co.id}" data-course-set="${co.id}" aria-pressed="${co.id === c}">${esc(co.nombre)}</button>`).join('')}</div>`;
    if (c === 'pl') h += progresoOral();
    const lvN = curLevelNum(c), lv = niveles(c).find(x => x.n === lvN) || {}, ls = levelStats(c, lvN), cc = cardCounts(c), acc = accuracy(c, 7);
    h += `<div class="pgrid" data-course="${c}">`;
    h += `<section class="card stat"><p class="eyebrow">${esc(lv.nombre || 'Nivel ' + lvN)}</p><p class="bignum num">${pct(ls.done, ls.total)} %</p><p class="muted small">${ls.total ? `${ls.done} de ${ls.total} lecciones${ls.rtotal ? ` · ${ls.rdone} de ${ls.rtotal} lecturas` : ''}` : 'Las lecciones se están preparando'}</p><div class="bar"><i style="width:${pct(ls.done, ls.total)}%"></i></div></section>`;
    h += `<section class="card stat"><p class="eyebrow">Palabras y frases</p><p class="bignum num">${cc.cons}</p><p class="muted small">consolidadas (repaso a 3 semanas o más)</p><dl class="kv"><dt>Aprendiendo</dt><dd class="num">${cc.seen - cc.cons}</dd><dt>Por estrenar</dt><dd class="num">${cc.unseen}</dd><dt>Total</dt><dd class="num">${cc.total}</dd></dl></section>`;
    h += `<section class="card stat"><p class="eyebrow">Aciertos · 7 días</p>${acc.n ? `<p class="bignum num">${pct(acc.ok, acc.n)} %</p><p class="muted small">${acc.ok} de ${acc.n} ejercicios</p>` : `<p class="bignum num muted">—</p><p class="muted small">Aún no has hecho ejercicios esta semana.</p>`}<dl class="kv"><dt>Hoy</dt><dd class="num">${minutes(c)} min</dd><dt>Para hoy</dt><dd class="num">${cc.due + cc.fresh} tarjetas</dd></dl></section></div>`;
    h += minutesChart(c);
    if (planOn(c)) h += xProgreso(c);
    else {
    const ctrl = L(c).ctrl[w] || [], hitos = HITOS[c] || [];
    h += `<div class="two"><div><h2>Control del domingo · semana ${w}</h2><p class="muted small">${esc(courseOf(c).nombre)}. Si no llegas al hito, repite la semana antes de avanzar.</p><ul class="checks">${CONTROL.map((x, i) => `<li><label><input type="checkbox" data-act="ctrl" data-i="${i}" ${ctrl[i] ? 'checked' : ''}> ${esc(x)}</label></li>`).join('')}</ul></div>`;
    h += `<div>${hitos.length ? `<h2>Hitos</h2><div class="tablewrap"><table><thead><tr><th>Semana</th><th>Meta</th></tr></thead><tbody>${hitos.map(x => `<tr class="${x[0] === w || (x[0] === w + 1 && w % 2) ? 'cur' : ''}"><td class="num">${x[0]}</td><td>${esc(x[1])}</td></tr>`).join('')}</tbody></table></div>` : ''}</div></div>`;
    }
    const f = L(c).fallos, fk = Object.keys(f).sort((a, b) => (f[a].d < f[b].d ? 1 : -1)).slice(0, 8), err = L(c).err.slice(0, 8);
    if (fk.length || err.length) {
      h += `<div class="row-between"><h2>Errores recientes</h2>${errCount(c) ? `<button class="btn small" data-act="ses-new" data-kind="errores">Practicarlos</button>` : ''}</div><ul class="corr">`;
      const when = d => (d ? K.dayLabel(K.dayNum(d), today()) : '');
      h += fk.map(k => `<li><span class="muted small">${esc(f[k].q)}</span><span class="ok t" lang="${c}">${esc(f[k].a)}</span><span class="muted small">Ejercicio · ${esc(when(f[k].d))}${f[k].n > 1 ? ` · ${f[k].n} veces` : ''}</span></li>`).join('');
      h += err.map(e => `<li>${e.dijiste ? `<span class="bad t">${esc(e.dijiste)}</span>` : ''}<span class="ok t">${esc(e.mejor)}</span><span class="muted small">${esc(e.exp || '')}${e.src ? ' · ' + esc(e.src) : ''}${e.d ? ' · ' + esc(when(e.d)) : ''}${e.dom ? ' · superado' : ''}</span></li>`).join('') + '</ul>';
    }
    const others = run.filter(co => co.id !== c);
    if (others.length) h += `<h2>Tus otros idiomas</h2><div class="others">${others.map(co => { const k = cardCounts(co.id); return `<button class="other" data-course="${co.id}" data-course-set="${co.id}"><i class="dot"></i>${esc(co.nombre)}<span class="num">${k.learned} palabras · ${minutes(co.id)} min hoy</span><span class="chev" aria-hidden="true">›</span></button>`; }).join('')}</div>`;
    h += `<section class="card informe"><h2>Informe para Claude</h2><p class="muted small">Copia en texto por dónde vas en cada idioma (lecciones, palabras, aciertos, minutos y errores) y pégalo en tu conversación con Claude para que prepare el contenido siguiente a tu medida.</p><button class="btn primary" data-act="informe">Copiar informe</button>${ui.informe ? `<label class="field"><span>Si no se ha copiado, selecciónalo y cópialo a mano:</span><textarea rows="6" readonly>${esc(ui.informe)}</textarea></label>` : ''}</section>`;
    return h;
  }
  // Plan express en Progreso: por qué día vas, las tres semanas con su meta y el control de la semana en curso.
  function xProgreso(c) {
    const x = XP(c), pe = planEstado(c), xw = xWeekOf(c, pe.dia), k = 'x' + xw.n, ctrl = L(c).ctrl[k] || [];
    const lec = L(c).lec, ritmo = pe.atraso ? `vas ${pe.atraso} ${pe.atraso === 1 ? 'lección' : 'lecciones'} por detrás` : pe.adelanto ? `vas ${pe.adelanto} por delante` : 'vas al día';
    let h = `<div class="two"><div><h2>Control de la semana ${xw.n} del plan</h2><p class="muted small">${esc(xw.meta || '')} Márcalo cuando te salga sin mirar; si algo no sale, repite esa lección antes de seguir.</p><ul class="checks">${(xw.controles || []).map((t, i) => `<li><label><input type="checkbox" data-act="ctrl" data-w="${k}" data-i="${i}" ${ctrl[i] ? 'checked' : ''}> ${esc(t)}</label></li>`).join('')}</ul></div>`;
    h += `<div><h2>${esc(x.titulo)}</h2><p class="muted small">Día ${pe.dia} de ${x.dias} · ${pe.done} de ${pe.total} lecciones hechas · ${ritmo}.</p><div class="tablewrap"><table><thead><tr><th>Días</th><th>Semana</th><th>Hechas</th></tr></thead><tbody>${x.semanas.map(s => { const ls = s.lecciones, d = ls.filter(l => lec[l.id]).length; return `<tr class="${s === xw ? 'cur' : ''}"><td class="num">${s.dias[0]}–${s.dias[1]}</td><td>${esc(s.titulo)}</td><td class="num">${d}/${ls.length}</td></tr>`; }).join('')}</tbody></table></div></div></div>`;
    return h;
  }
  // Texto con el progreso de todos los idiomas, para pegarlo en una conversación con Claude.
  function informeTexto() {
    const td = today(), lines = [`Informe de Glossa · ${todayStr()} · versión ${window.GLOSSA_VERSION || '?'}`, `Racha: ${streak()} días`];
    const pi = planInfo();
    if (pi && (pi.activo || pi.hechas)) lines.push(`${pi.titulo} (${pi.nombre.toLowerCase()}, ${pi.desde} a ${pi.hasta}): ${pi.activo ? 'encendido' : 'apagado'} · día ${pi.dia} de ${pi.de} · ${pi.hechas}/${pi.total} lecciones${pi.atraso ? ` · ${pi.atraso} de retraso` : ''}${pi.adelanto ? ` · ${pi.adelanto} de adelanto` : ''} · siguiente: ${pi.siguiente ? `${pi.siguiente.id} «${pi.siguiente.titulo}»` : 'ninguna'}`);
    for (const co of ACTIVE) {
      const c = co.id, est = estadoDe(c), lvN = curLevelNum(c), ls = levelStats(c, lvN), cc = cardCounts(c), a7 = accuracy(c, 7), a30 = accuracy(c, 30);
      const lecs = allLessons(c), done = lecs.filter(l => L(c).lec[l.id]), nl = nextLesson(c), reads = allReadings(c), rd = reads.filter(r => L(c).lee[r.id]);
      let m14 = 0; const dias = [];
      for (let d = td - 13; d <= td; d++) { const x = minutes(c, null, K.dayStr(d)); m14 += x; dias.push(x); }
      const lastDone = done.slice().sort((x, y) => (L(c).lec[x.id] < L(c).lec[y.id] ? 1 : -1))[0];
      lines.push('', `## ${co.nombre} (${c}) · ${est === 'curso' ? 'en curso' : 'en pausa'} desde ${inicio(c)} · semana de calendario ${curWeek(c)}`);
      lines.push(`${lvN === 0 && XP(c) ? XP(c).titulo : 'Nivel ' + lvN}: ${ls.done}/${ls.total} lecciones, ${ls.rdone}/${ls.rtotal} lecturas · total hechas: ${done.length}/${lecs.length} lecciones, ${rd.length}/${reads.length} lecturas`);
      lines.push(`Última lección hecha: ${lastDone ? `${lastDone.id} «${lastDone.titulo}» (${L(c).lec[lastDone.id]})` : 'ninguna'} · siguiente: ${nl ? `${nl.id} «${nl.titulo}»` : 'ninguna disponible'}`);
      const prog = Object.keys(L(c).prog || {}).filter(id => !L(c).lec[id]);
      if (prog.length) lines.push(`A medias: ${prog.slice(0, 6).map(id => id + ' (' + ((L(c).prog[id] || {}).p || '?') + ')').join(', ')}`);
      lines.push(`Tarjetas: ${cc.total} (consolidadas ${cc.cons}, aprendiendo ${cc.seen - cc.cons}, sin estrenar ${cc.unseen}, pendientes hoy ${cc.due})`);
      lines.push(`Aciertos: 7 días ${a7.n ? Math.round(100 * a7.ok / a7.n) + ' % de ' + a7.n : 'sin ejercicios'} · 30 días ${a30.n ? Math.round(100 * a30.ok / a30.n) + ' % de ' + a30.n : 'sin ejercicios'}`);
      lines.push(`Minutos 14 días: ${m14} (por día, del más antiguo a hoy: ${dias.join(' ')}) · objetivo diario ${dayGoal(c)}`);
      const f = L(c).fallos, fk = Object.keys(f).sort((x, y) => ((f[y].n || 1) - (f[x].n || 1)) || (f[x].d < f[y].d ? 1 : -1)).slice(0, 12);
      if (fk.length) lines.push('Fallos que se repiten:', ...fk.map(k => `- ${String(f[k].q).replace(/\s+/g, ' ').slice(0, 90)} → ${f[k].a}${f[k].n > 1 ? ` (×${f[k].n})` : ''}`));
      const er = errItems(c).slice(0, 8);
      if (er.length) lines.push('Correcciones recientes:', ...er.map(e => `- ${e.dijiste} → ${e.mejor}`));
      const nv = NV(c).u, gen = Object.keys(nv).filter(k => nv[k] && nv[k].lecciones && nv[k].lecciones.length);
      if (gen.length) lines.push(`Unidades generadas: ${gen.join(', ')}`);
    }
    return lines.join('\n');
  }

  // ---------------- Ajustes ----------------
  function planRow(c) {
    const run = enCurso(c);
    return `<div class="plan-row" data-course="${c}"><div class="row-between"><strong class="plan-name"><i class="dot${run ? '' : ' hollow'}"></i>${esc(courseOf(c).nombre)} <span class="muted small">· ${run ? 'en curso' : 'en pausa'}</span></strong>${run ? `<button class="btn small ghost" data-act="course-pause" data-c="${c}">Pausar</button>` : startBtn(c)}</div>
      <div class="field-row three"><label class="field"><span>Inicio</span><input type="date" data-set="inicio.${c}" value="${esc(inicio(c))}"></label><label class="field"><span>Minutos al día</span><input type="number" min="10" max="600" step="5" inputmode="numeric" data-set="minutos.${c}" value="${dayGoal(c)}"></label><label class="field"><span>Tarjetas nuevas</span><input type="number" min="0" max="80" inputmode="numeric" data-set="nuevas.${c}" value="${nuevasDia(c)}"></label></div></div>`;
  }
  function vAjustes() {
    const p = P(), a = p.ajustes;
    const vopts = (code, sel) => ['<option value="">Automática</option>'].concat(VO.TTS.list(code).map(v => `<option value="${esc(v.name)}" ${v.name === sel ? 'selected' : ''}>${esc(v.name)} (${esc(v.lang)})</option>`)).join('');
    let h = `<h1 class="page">Ajustes</h1><div class="settings">`;
    h += `<section class="card form"><h2>Tú</h2>
      <label class="field"><span>Tu nombre</span><input type="text" id="f-nombre" data-set="nombre" value="${esc(p.nombre)}" autocomplete="given-name"></label>
      <label class="field"><span>Nombre de tu chica</span><input type="text" id="f-ella" data-set="pareja.nombre" value="${esc(p.pareja.nombre)}"></label>
      <label class="field"><span>Su familia: quién es quién</span><textarea id="f-familia" rows="4" data-set="pareja.familia" placeholder="Ewa: su madre&#10;Marek: su padre&#10;Zosia: su abuela">${esc(p.pareja.familia)}</textarea></label>
      <p class="hint">Se usa en tus conversaciones con Claude para practicar con los nombres reales.</p></section>`;
    const xc = planUltimo();
    if (xc) {
      const x = XP(xc), pe = planEstado(xc), on = planOn(xc), off = planPrefs(x).off, hoyS = todayStr();
      const estado = on ? `Vas por el día ${pe.dia}: ${pe.done} de ${pe.total} lecciones hechas.` : off ? 'Ahora está apagado.' : hoyS < x.desde ? `Empieza el ${K.dayLabel(K.dayNum(x.desde), today())}.` : 'Ya ha terminado.';
      h += `<section class="card form"><h2>${esc(x.titulo)}</h2><p class="muted small">Del ${esc(K.dayLabel(K.dayNum(x.desde), -99999))} al ${esc(K.dayLabel(K.dayNum(x.hasta), -99999))}: ${esc(planTexto(xc, 'ajustes'))} ${esc(estado)}</p>
        <label class="check"><input type="checkbox" data-set="plan.on" ${off ? '' : 'checked'}> ${esc(planTexto(xc, 'interruptor'))}</label></section>`;
    }
    h += `<section class="card form"><h2>Idiomas y plan</h2><p class="muted small">Los idiomas en pausa no salen en Hoy. «Minutos al día» reparte el plan diario en esa proporción.</p>${ACTIVE.map(co => planRow(co.id)).join('')}</section>`;
    h += `<section class="card form"><h2>Voz</h2>
      <label class="field"><span>Velocidad: <strong id="ratev">${a.rate}</strong></span><input type="range" min="0.6" max="1.2" step="0.05" value="${a.rate}" data-set="rate"></label>
      <label class="field"><span>Voz polaca</span><select data-set="voces.pl">${vopts('pl', a.voces.pl)}</select></label>
      ${ACTIVE.some(co => co.id === 'it') ? `<label class="field"><span>Voz italiana</span><select data-set="voces.it">${vopts('it', a.voces.it)}</select></label>` : ''}
      <label class="field"><span>Voz española (lee el latín, el griego y las preguntas)</span><select data-set="voces.es">${vopts('es', a.voces.es)}</select></label>
      <label class="check"><input type="checkbox" data-set="autoAudio" ${a.autoAudio ? 'checked' : ''}> Leer en voz alta tarjetas y respuestas automáticamente</label>
      <label class="check"><input type="checkbox" data-set="escucharme" ${a.escucharme ? 'checked' : ''}> Escucharme con el micrófono en el audio para hablar</label>
      <label class="check"><input type="checkbox" data-set="escribir" ${a.escribir ? 'checked' : ''}> En los ejercicios «Dilo», escribir la respuesta en vez de hablar (después suena cómo se dice)</label>
      <label class="check"><input type="checkbox" data-set="pron" ${a.pron !== false ? 'checked' : ''}> Escribir debajo de cada frase polaca cómo suena, con letras españolas («DO-bri VIE-chur»: la sílaba en mayúsculas es la fuerte)</label>
      <label class="check"><input type="checkbox" data-set="palabras" ${a.palabras !== false ? 'checked' : ''}> Palabra a palabra: debajo de cada frase del plan, qué significa cada palabra («Nie wiem» → no · sé)</label>
      <label class="check"><input type="checkbox" data-set="piezas" ${a.piezas !== false ? 'checked' : ''}> Piezas: debajo del palabra a palabra, cómo se forma cada palabra («żeby·śmy») o qué es («prep.»: preposición); y al contestar, «Cómo se forma»</label>
      <label class="check"><input type="checkbox" data-set="silencio" ${a.silencio ? 'checked' : ''}> Modo silencio, para estudiar de noche: no suena nada, «Dilo» se escribe y los ejercicios de oído se saltan (también con la luna de arriba)</label>
      <div class="row-btns">${sayBtn('pl', 'Dzień dobry! Miło mi Panią poznać.', 'Probar voz polaca')}<span class="muted">Polaco</span>${sayBtn('la', 'Cōgitō, ergō sum. Vīta brevis, ars longa.', 'Probar latín')}<span class="muted">Latín</span>${ACTIVE.some(co => co.id === 'it') ? sayBtn('it', 'Buongiorno, piacere di conoscerLa.', 'Probar italiano') + '<span class="muted">Italiano</span>' : ''}</div>
      ${VO.TTS.ok && !VO.TTS.list('pl').length ? '<p class="hint">No veo ninguna voz polaca. En los ajustes del móvil busca «texto a voz», elige como motor «Servicios de voz de Google» e instala en él la voz polaca. Después cierra y vuelve a abrir Glossa.</p>' : ''}
      ${VO.STT.ok ? '' : '<p class="hint">Este navegador no reconoce la voz: abre Glossa con Chrome para usar el micrófono.</p>'}</section>`;
    h += `<section class="card form" id="vozpro" data-own${window.VozPro ? '' : ' hidden'}></section>`;
    h += `<section class="card form"><h2>Claude</h2><p class="muted small">La conversación, las correcciones, las lecturas nuevas, tus textos y los niveles 2 y 3 usan Claude con tu propia clave de la API. Se guarda solo en este móvil y nunca sale en las copias de seguridad.</p>
      <label class="field"><span>Clave de la API</span><input type="password" id="f-key" data-set="ia.key" value="${esc(a.ia.key)}" autocomplete="off" spellcheck="false" placeholder="sk-ant-…"></label>
      <div class="field-row"><label class="field"><span>Modelo principal</span><input type="text" data-set="ia.modelo" value="${esc(a.ia.modelo)}" spellcheck="false"></label><label class="field"><span>Modelo rápido</span><input type="text" data-set="ia.rapido" value="${esc(a.ia.rapido)}" spellcheck="false"></label></div>
      <div class="row-btns"><button class="btn" data-act="ia-test" ${aiReady() ? '' : 'disabled'}>Probar la clave</button><span class="small ${/^Funciona/.test(ui.iaTest) ? 'okmsg' : 'muted'}">${esc(ui.iaTest)}</span></div>
      <p class="hint">La clave se crea en la consola de Claude (platform.claude.com), en «API Keys»; el saldo se carga en «Billing».</p></section>`;
    h += vKairos();
    h += `<section class="card form"><h2>Tus datos</h2><p class="muted small">Tu progreso vive en este móvil. Haz una copia de vez en cuando${p.ui.ultimaCopia ? ` (la última, el ${esc(p.ui.ultimaCopia)})` : ''}.</p>
      <div class="row-btns"><button class="btn" data-act="backup-save">Guardar copia</button><label class="btn ghost filebtn">Restaurar copia<input type="file" accept="application/json,.json,text/plain" data-act="backup-load" hidden></label></div>
      ${G(ui.course).l.length ? `<button class="btn ghost small" data-act="gen-clear">Borrar tus lecturas de ${esc(lower(ui.course))} (${G(ui.course).l.length})</button>` : ''}
      <p class="hint">${esc(ui.persist)}</p></section>`;
    h += `<section class="card form"><h2>App</h2><p class="muted small">Glossa ${esc(VERSION)}${isStandalone() ? ' · instalada' : ''}.</p>
      ${!isStandalone() && ui.installEvt ? '<button class="btn primary" data-act="install">Instalar Glossa</button>' : ''}
      ${!isStandalone() && !ui.installEvt ? `<p class="hint">${isIOS ? 'Para instalarla: Safari › Compartir › Añadir a pantalla de inicio.' : 'Para instalarla: Chrome › menú ⋮ › Instalar aplicación.'}</p>` : ''}
      <button class="btn ghost small" data-act="check-update">Buscar actualizaciones</button>
      <details class="tech" data-keep><summary>Información técnica</summary><p class="muted small">Pantalla ${(window.screen && screen.width) || '?'}×${(window.screen && screen.height) || '?'} · página ${window.innerWidth} px · escala ${window.visualViewport ? visualViewport.scale.toFixed(2) : '?'} · ampliación ${WIDE_Q.zoom}</p></details></section>`;
    return h + '</div>';
  }
  function vKairos() {
    if (!KA) return '';
    const listo = KA.listo(), comp = P().ajustes.compartir !== false;
    const linea = est => {
      const cuando = est && est.at ? new Date(est.at).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
      return !KA.token() ? 'sin token, no se sube nada.' : !KA.repoValido() ? 'el repo se escribe así: usuario/nombre.'
        : est ? (est.ok ? `subido el ${cuando}.` : `${est.msg} (${cuando})`) : 'aún no se ha subido nada.';
    };
    const est = KA.estado(), est2 = KA.estado('aprendizaje');
    return `<section class="card form" data-kairos="${listo ? 'listo' : 'no'}"><h2>Tu repo privado: Kairós y Claude</h2>
      <p class="muted small">Glossa sube dos ficheros a un repo <strong>privado</strong> tuyo de GitHub: <strong>expediente.json</strong>, cada rato que estudias (el idioma, la actividad y de qué hora a qué hora), para que Kairós, tu calendario, lo ponga a su hora; y <strong>aprendizaje.json</strong>, cómo vas (lecciones, tarjetas, aciertos, lo que fallas y qué contestaste, minutos), para que Claude, en una sesión con ese repo, te diga cómo vas y ajuste el plan. Nunca sube tus claves ni tus conversaciones (de ellas, solo las correcciones), y tu nombre, el de ella y los de su familia salen tachados. Sube al salir de la app y cada 15 minutos.</p>
      <label class="field"><span>Repo privado</span><input type="text" data-set="kairos.repo" value="${esc(KA.repo())}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(KA.REPO)}"></label>
      <label class="field"><span>Token de GitHub (solo ese repo, «Contents: Read and write»)</span><input type="password" data-set="kairos.token" value="${esc(KA.token())}" autocomplete="off" spellcheck="false" placeholder="github_pat_…"></label>
      <label class="check"><input type="checkbox" data-set="compartir" ${comp ? 'checked' : ''}> Subir también cómo voy (aprendizaje.json), para que Claude pueda verlo</label>
      <div class="row-btns"><button class="btn" data-act="kairos-subir" ${listo ? '' : 'disabled'}>Subir ahora</button></div>
      <p class="small ${est && est.ok ? 'okmsg' : 'muted'}" data-kairos-estado>Kairós: ${esc(linea(est))}</p>
      ${comp ? `<p class="small ${est2 && est2.ok ? 'okmsg' : 'muted'}" data-aprendizaje-estado>Claude: ${esc(linea(est2))}</p>` : ''}
      <p class="hint">El token se guarda solo en este móvil y nunca sale en las copias de seguridad.</p></section>`;
  }
  function setSetting(path, el) {
    const p = P(), a = p.ajustes;
    const v = el.type === 'checkbox' ? el.checked : el.value;
    let rerender = false;
    if (path === 'nombre') p.nombre = String(v).slice(0, 40);
    else if (path === 'pareja.nombre') p.pareja.nombre = String(v).slice(0, 40);
    else if (path === 'pareja.familia') p.pareja.familia = String(v).slice(0, 800);
    else if (path.indexOf('inicio.') === 0) { if (/^\d{4}-\d{2}-\d{2}$/.test(v)) { p.cursos[path.slice(7)] = Object.assign({}, p.cursos[path.slice(7)], { inicio: v }); rerender = true; } }
    else if (path.indexOf('nuevas.') === 0) a.nuevas[path.slice(7)] = clamp(Math.round(Number(v) || 0), 0, 80);
    else if (path.indexOf('minutos.') === 0) { const cc = path.slice(8), m = Math.round(Number(v) || 0); if (m > 0) a.minutos[cc] = clamp(m, 10, 600); else delete a.minutos[cc]; rerender = true; }
    else if (path === 'rate') { a.rate = clamp(Number(v) || 0.9, 0.6, 1.2); const s = $('#ratev'); if (s) s.textContent = a.rate; }
    else if (path === 'pausa') { a.pausa = clamp(Math.round(Number(v) || 4), 2, 8); const s = $('#pausav'); if (s) s.textContent = a.pausa + ' s'; }
    else if (path.indexOf('voces.') === 0) a.voces[path.slice(6)] = String(v);
    else if (path === 'autoAudio') a.autoAudio = !!v;
    else if (path === 'escribir') { a.escribir = !!v; rerender = true; }
    else if (path === 'pron') { a.pron = !!v; rerender = true; }
    else if (path === 'palabras') { a.palabras = !!v; rerender = true; }
    else if (path === 'piezas') { a.piezas = !!v; rerender = true; }
    else if (path === 'compartir') { a.compartir = !!v; rerender = true; if (v) setTimeout(() => publicarKairos(true), 50); }
    else if (path === 'plan.on') { const xc = planUltimo(); if (xc) setPlanPrefs(XP(xc), { off: !v }); ses = null; DR.items = []; rerender = true; }
    else if (path === 'silencio') { setSilencio(!!v); rerender = true; }
    else if (path === 'escucharme') { a.escucharme = !!v; rerender = ui.view === 'drill'; }
    else if (path === 'ia.key') { a.ia.key = String(v).trim(); ui.iaTest = ''; rerender = true; }
    else if (path === 'ia.modelo') a.ia.modelo = String(v).trim() || 'claude-sonnet-5-5';
    else if (path === 'ia.rapido') a.ia.rapido = String(v).trim() || 'claude-haiku-5-5';
    else if (path === 'kairos.repo' && KA) { KA.setRepo(v); render(); return; }
    else if (path === 'kairos.token' && KA) { KA.setToken(v); render(); if (KA.listo()) publicarKairos(true); return; }
    ST.mark('perfil');
    if (rerender) render();
  }

  // ---------------- Copias ----------------
  function saveBackup() {
    const blob = new Blob([JSON.stringify(ST.exportData())], { type: 'application/json' });
    const name = 'glossa-copia-' + todayStr() + '.json';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    P().ui.ultimaCopia = todayStr(); ST.mark('perfil');
    toast('Copia guardada en Descargas: ' + name);
  }
  function loadBackup(file) {
    const fr = new FileReader();
    fr.onload = () => {
      let obj = null;
      try { obj = JSON.parse(fr.result); } catch (e) { obj = null; }
      if (!ST.importData(obj)) { toast('Ese archivo no es una copia de Glossa.'); return; }
      ses = null; Object.keys(PLY).forEach(k => { delete PLY[k]; }); ui.ex = {};
      ui.course = CONTENT[P().cursoActivo] ? P().cursoActivo : ACTIVE[0].id;
      toast('Copia restaurada.'); render();
    };
    fr.readAsText(file);
  }

  // ---------------- Eventos ----------------
  document.addEventListener('pointerdown', touch, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      commitAct(); drillStop(); ST.flush(); updateNow(window.__swReg); publicarKairos(false);
      // Lo que tenías delante ya no cuenta el tiempo: no sabemos cuánto has estado fuera.
      if (ui.ply && ui.ply.st) ui.ply.st.t0 = 0;
      if (ses && !ses.flip) ses.t0 = 0;
    }
    else { UPD.since = Date.now(); UPD.touched = false; if (window.__swReg) window.__swReg.update().catch(() => {}); }
  });
  window.addEventListener('pagehide', () => { commitAct(); ST.flush(); });
  window.addEventListener('popstate', () => { if (location.hash !== lastHash) route(true); });
  window.addEventListener('hashchange', () => { if (location.hash !== lastHash) route(true); });
  WIDE_Q.addEventListener && WIDE_Q.addEventListener('change', () => render());
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); ui.installEvt = e; if (ui.view === 'hoy' || ui.view === 'ajustes') render(); });
  window.addEventListener('appinstalled', () => { ui.installEvt = null; toast('Glossa instalada.'); render(); });
  // Con el teclado de pantalla abierto: sin barras fijas encima del campo, y el campo a la vista
  const TYPING = 'input[type="text"], input[type="password"], input[type="number"], input[type="date"], textarea';
  const TOUCH = (navigator.maxTouchPoints || 0) > 0 || 'ontouchstart' in window;
  document.addEventListener('focusin', e => {
    const el = e.target;
    if (!TOUCH || !el.matches || !el.matches(TYPING)) return;
    document.body.classList.add('typing');
    setTimeout(() => {
      if (document.activeElement !== el) return;
      const r = el.getBoundingClientRect(), vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
      if (r.bottom > vh - 8 || r.top < 0) el.scrollIntoView({ block: 'center' });
    }, 350);
  });
  document.addEventListener('focusout', e => { if (e.target.matches && e.target.matches(TYPING)) setTimeout(() => { const a = document.activeElement; if (!(a && a.matches && a.matches(TYPING))) document.body.classList.remove('typing'); }, 60); });

  document.addEventListener('change', e => {
    const el = e.target;
    if (!el.dataset) return;
    if (el.dataset.set) setSetting(el.dataset.set, el);
    if (el.dataset.act === 'ctrl') {
      const c = ui.course, w = el.dataset.w || curWeek(c), arr = (L(c).ctrl[w] || []).slice();
      arr[Number(el.dataset.i)] = el.checked; L(c).ctrl[w] = arr; ST.mark(c);
    }
    if (el.dataset.act === 'backup-load' && el.files && el.files[0]) loadBackup(el.files[0]);
    if (el.dataset.act === 'texto-foto' && el.files && el.files[0]) {
      const f = el.files[0], c = ui.course;
      AI.imageToBase64(f).then(b64 => prepararTexto(c, { imagen: b64 })).catch(() => { ui.texto.err = 'No he podido leer esa imagen.'; render(); });
    }
  });
  document.addEventListener('input', e => {
    const el = e.target;
    if (el.dataset && (el.dataset.set === 'pausa' || el.dataset.set === 'rate')) setSetting(el.dataset.set, el);
    if (charla && el.id === 'dialogo-pl') charla.borrador = el.value.slice(0,300);
    if (el.dataset && el.dataset.typed) { const ex = exRef(el.dataset.typed); if (ex && !ex.st.res) { ex.st.typed = el.value.slice(0, 300); if (ex.st.err) { ex.st.err = ''; render(); } } }
  });
  document.addEventListener('submit', e => {
    const f = e.target, act = f.dataset && f.dataset.act;
    if (f.dataset && f.dataset.write) { e.preventDefault(); const ex = exRef(f.dataset.write); if (ex) checkTyped(ex); return; }
    if (!act) return;
    e.preventDefault();
    const c = ui.course;
    if (act === 'chat-send') {
      const ta = $('#chatin'), txt = ta ? ta.value.trim() : '';
      const st = chatState(c);
      if (!txt || st.busy) return;
      ta.value = '';
      st.turns.push({ role: 'user', content: txt.slice(0, 1500) }); st.review = null;
      chatCall(c);
    } else if (act === 'texto-send') {
      const txt = ($('#txt') || {}).value || '';
      if (K.wordCount(txt) < 3) { ui.texto.err = 'Pega al menos una frase.'; render(); return; }
      prepararTexto(c, { texto: txt.slice(0, 6000), antiguo: !!($('#txt-antiguo') || {}).checked });
    } else if (act === 'par-done') {
      const ta = $('#par-notas'), notas = ((ta || {}).value || '').split('\n').map(s => s.trim()).filter(Boolean);
      let cards = 0;
      notas.forEach(n => {
        const m = n.split(/\s+=\s+/);
        if (m.length === 2 && m[0] && m[1]) { if (addCard('pl', m[0], m[1], 'Con ' + ella())) cards++; }
        else L('pl').err.unshift({ d: todayStr(), dijiste: '', mejor: n, exp: 'Corrección de ' + ella(), src: 'Sesión' });
      });
      const p = L('pl').par;
      if (p.ultima !== todayStr()) { p.n = (p.n || 0) + 1; addSeconds('pl', 'par', 15 * 60); }
      p.ultima = todayStr();
      ST.mark('pl');
      if (ta) ta.value = '';
      toast('Sesión apuntada' + (cards ? ` · ${cards} tarjetas nuevas` : '') + '.');
      go('hoy');
    }
  });
  document.addEventListener('keydown', e => {
    touch();
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const tg = e.target, typing = tg && (tg.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName));
    if (typing) return;
    const onBtn = tg && tg.closest && tg.closest('button');
    if (ui.view === 'repasar' && ses && ses.pos < ses.queue.length) {
      if ((e.key === ' ' || (e.key === 'Enter' && !onBtn)) && !ses.flip) { e.preventDefault(); flipCard(); return; }
      if (ses.flip && /^[1-4]$/.test(e.key)) { e.preventDefault(); gradeCard(Number(e.key) - 1); return; }
    }
    if (esOral() && !ui.wpop && !ui.sheet && !microOral) {
      const btn = /^[123]$/.test(e.key) ? $(`.oral-turno .opt[data-n="${e.key}"]`) :
        e.key === 'Enter' && !onBtn ? $('#main-act') : null;
      if (btn && !btn.disabled) { e.preventDefault(); btn.click(); return; }
    }
    const s = ui.ply;
    if (s && !s.done) {
      if (/^[1-9]$/.test(e.key) && !s.st.res) { const b = $(`.player .opt[data-n="${e.key}"]`); if (b) { e.preventDefault(); b.click(); } return; }
      if (e.key === 'Enter' && !onBtn) { const b = $('#main-act'); if (b && b.getAttribute('aria-disabled') !== 'true') { e.preventDefault(); b.click(); } }
    }
  });
  document.addEventListener('click', e => {
    if (ui.word && ui.view === 'lectura' && !WIDE_Q.matches && !e.target.closest('.word-sheet') && !e.target.closest('.w')) {
      ui.word = null; const sh = $('.word-sheet'); if (sh) sh.remove(); document.body.classList.remove('sheet-open');
      const sel = $('.w.sel'); if (sel) sel.classList.remove('sel');
    }
    if (tocarPalabra(e)) return;
    if (ui.wpop && !e.target.closest('.wpop')) { ui.wpop = null; const sh = $('.wpop'); if (sh) sh.remove(); }
    const el = e.target.closest('button, [data-act], [data-go], [data-course-set]');
    if (!el || el.disabled || el.classList.contains('disabled') || el.getAttribute('aria-disabled') === 'true') return;
    touch();
    if (el.dataset.say != null) { if (silent()) { silentToast(); return; } say(el.dataset.c || ui.course, el.dataset.say, { antiguo: !!el.dataset.antiguo }); return; }
    if (el.dataset.courseSet) { switchCourse(el.dataset.courseSet); return; }
    if (el.dataset.go) {
      if (el.dataset.go === 'consolidar' && el.dataset.param === 'oido') {
        const m = memoriaOral(), s = m.sesion;
        if (s && s.dia === today() && s.i >= s.q.length) m.sesion = null;
      }
      if (el.dataset.courseGo) setCourse(el.dataset.courseGo);
      go(el.dataset.go, el.dataset.param || null, { replace: !!el.dataset.replace }); return;
    }
    const act = el.dataset.act;
    if (act && el.dataset.courseGo) setCourse(el.dataset.courseGo);
    if (act) onAct(act, el);
  });
  // Cambiar de idioma desde una lección, una lectura o una sesión lleva a la portada de esa sección
  const HUB_OF = { leccion: 'aprender', lectura: 'aprender', repasar: 'practicar', ejercicios: 'practicar', errores: 'practicar', piezas: 'practicar', piezasej: 'practicar', consolidar: 'practicar', sabes: 'practicar', pareja: 'hablar', ritmo: 'hablar', responder: 'hablar', ensayo: 'hablar' };
  function switchCourse(c) {
    const was = ui.course;
    setCourse(c); ui.sheet = null;
    if (was !== ui.course && HUB_OF[ui.view]) go(HUB_OF[ui.view], null, { replace: true }); else render();
  }
  // Acciones que suenan o usan el micrófono: en modo silencio avisan en vez de sonar.
  const SOUND_ACTS = new Set(['voc-say', 'voc-all', 'slow', 'read-all', 'drill-toggle', 'hf-start', 'chat-mic', 'ex-say', 'ex-rep']);
  function setSilencio(on) {
    P().ajustes.silencio = !!on; ST.mark('perfil');
    VO.TTS.muted = !!on;
    if (on) { cancelarMicroOral(); cerrarCharla(); avisoOral = ''; }
    if (on) { VO.TTS.stop(); VO.STT.stop(); vocStop(); drillStop(); hfStop(); }
    toast(on ? 'Modo silencio: no suena nada, «Dilo» se escribe y los ejercicios de oído se saltan.' : 'Sonido activado.');
  }
  function onAct(act, el) {
    const c = ui.course;
    if (act && act.startsWith('oral-')) return accionOral(act, el);
    if (silent() && SOUND_ACTS.has(act)) { silentToast(); return; }
    if (act === 'card-say' && silent()) return;
    switch (act) {
      case 'silencio': setSilencio(!silent()); render(); if (esOral() && !silent()) reproducirTurnoOral(); break;
      case 'courses': ui.sheet = 'courses'; render(); break;
      case 'sheet-close': ui.sheet = null; render(); break;
      case 'install': if (ui.installEvt) { ui.installEvt.prompt(); ui.installEvt.userChoice.finally(() => { ui.installEvt = null; render(); }); } break;
      case 'hide-install': P().ui.ocultarInstalar = true; ST.mark('perfil'); render(); break;
      case 'update': if (ui.update && ui.update.waiting) ui.update.waiting.postMessage('skipWaiting'); else location.reload(); break;
      case 'check-update': if (window.__swReg) { toast('Comprobando… Si hay una versión nueva, verás un aviso arriba.'); window.__swReg.update().catch(() => toast('No he podido comprobarlo: ¿estás sin conexión?')); } else toast('Las actualizaciones funcionan con la app instalada.'); break;
      case 'back': back(el.dataset.to || 'hoy', el.dataset.param); break;
      case 'close': closeFlow(el.dataset.to || 'hoy'); break;
      // idiomas
      case 'course-start': case 'course-resume': {
        const cc = el.dataset.c; setEstado(cc, 'curso', act === 'course-start');
        toast(act === 'course-start' ? `${courseOf(cc).nombre}: empiezas hoy.` : `${courseOf(cc).nombre}: de nuevo en curso.`);
        switchCourse(cc); break;
      }
      case 'course-pause': setEstado(el.dataset.c, 'pausa'); toast(`${courseOf(el.dataset.c).nombre} en pausa.`); render(); break;
      // ruta
      case 'nivel': ui.nivel[c] = Number(el.dataset.n); render(); break;
      case 'abrir-nivel': { const n = Number(el.dataset.n); P().cursos[c] = Object.assign({}, P().cursos[c], { abierto: Math.max(n, (P().cursos[c] || {}).abierto || 0) }); ST.mark('perfil'); ui.nivel[c] = n; render(); break; }
      case 'unit': { const k = c + ':' + el.dataset.u, cu = currentUnit(c), cur = ui.open[k] != null ? ui.open[k] : !!(cu && cu.uk === el.dataset.u); ui.open[k] = !cur; render(); break; }
      case 'gen-plan': genPlan(c, el.dataset.u); break;
      case 'gen-item': GEN.err[el.dataset.id] = ''; genItem(c, el.dataset.id); break;
      // lección
      case 'paso': {
        const [id] = splitParam(ui.param), l = lessonById(c, id), p = el.dataset.p;
        if (!l) break;
        vocStop(); progSet(c, l.id, { p });
        setHashQuiet('#leccion/' + encodeURIComponent(l.id) + '/' + p); ui.param = l.id + '/' + p;
        render({ top: true });
        if (p === 'practica') { autoPlay(ui.ply); }
        break;
      }
      case 'voc-all': { const l = lessonById(c, splitParam(ui.param)[0]); if (l) vocPlay(c, l); break; }
      case 'voc-stop': vocStop(); render(); break;
      case 'voc-say': { const l = lessonById(c, splitParam(ui.param)[0]), v = l && l.vocab[Number(el.dataset.i)]; if (!v) break; if (VOC.on) { vocStop(); render(); } say(c, v[0]); break; }
      case 'lesson-rep': {
        // repasar lo que costó: esos ejercicios otra vez, como en Tus errores (lo que sale bien a la primera sale de ahí)
        const [id] = splitParam(ui.param), l = lessonById(c, id), items = l ? costoDe(c, l) : [];
        if (!items.length) break;
        const key = 'R:' + id;
        PLY[key] = plyNew(key, c, items, { mode: 'errores', lid: id });
        PLY[key].vuelta = id;
        setHashQuiet('#leccion/' + encodeURIComponent(id) + '/repaso'); ui.param = id + '/repaso';
        render({ top: true }); autoPlay(PLY[key]); break;
      }
      case 'ply-reset': { const [id] = splitParam(ui.param); delete PLY['L:' + id]; progSet(c, id, { p: 'practica', pl: null }); setHashQuiet('#leccion/' + encodeURIComponent(id) + '/practica'); ui.param = id + '/practica'; render({ top: true }); autoPlay(ui.ply); break; }
      case 'lesson-finish': { const [id] = splitParam(ui.param), l = lessonById(c, id); if (!l) break; plyFinish({ mode: 'leccion', c, lid: id, key: 'L:' + id, r: {} }); render({ top: true }); break; }
      case 'lesson-done': {
        const l = lessonById(c, el.dataset.id); if (!l) break;
        L(c).lec[l.id] = todayStr(); ST.mark(c); commitAct(); ses = null;
        toast(`Lección hecha: ${l.vocab.length} tarjetas nuevas en tu repaso.`); render(); break;
      }
      // ejercicios
      case 'ex-pick': { const e = exRef(el.dataset.k); if (!e || e.st.res || e.it.ops == null) break; const j = Number(el.dataset.j); e.st.pick = j; resolve(e, j === e.it.ok); break; }
      case 'ex-build': { const e = exRef(el.dataset.k); if (e && !e.st.res) { e.st.built.push(Number(el.dataset.j)); render(); } break; }
      case 'ex-unbuild': { const e = exRef(el.dataset.k); if (e && !e.st.res) { e.st.built.splice(Number(el.dataset.n), 1); render(); } break; }
      case 'ex-clear': { const e = exRef(el.dataset.k); if (e && !e.st.res) { e.st.built = []; render(); } break; }
      case 'ex-check': {
        const e = exRef(el.dataset.k); if (!e || e.st.res || !e.st.built.length) break;
        const toks = e.it.x.split(' ');
        resolve(e, K.ordenVale(e.c, e.st.built.map(j => toks[j]).join(' '), e.it.x, e.it.alt)); break;
      }
      case 'ex-say': { const e = exRef(el.dataset.k); if (e && !e.st.res && !e.st.listening) listenFor(e); break; }
      case 'informe': {
        const txt = informeTexto();
        const ok = () => { ui.informe = ''; toast('Informe copiado: pégalo en tu conversación con Claude.'); render(); };
        const fail = () => { ui.informe = txt; render(); };
        try { navigator.clipboard.writeText(txt).then(ok, fail); } catch (er) { fail(); }
        break;
      }
      case 'ex-write': { const e = exRef(el.dataset.k); if (e) checkTyped(e); break; }
      case 'ex-mode': {
        P().ajustes.escribir = !P().ajustes.escribir; ST.mark('perfil'); render();
        if (writeMode(c)) { const inp = $('input[data-typed]'); if (inp) try { inp.focus({ preventScroll: true }); } catch (er) { /* nada */ } }
        break;
      }
      case 'ex-yo': { const e = exRef(el.dataset.k); if (e) yoCalifico(e, el.dataset.ok === '1'); break; }
      case 'ex-reveal': {
        const e = exRef(el.dataset.k); if (!e) break;
        // en el reproductor, «Dilo» sin micro: la ves y dices tú si te ha salido
        if (e.mode === 'P' && e.it.t === 'decir') { if (e.st.res) break; e.st.auto = true; }
        else if (e.mode === 'P') { if (e.st.res) break; e.st.res = 'skip'; plySkipMark(e.s); } else e.st.reveal = true;
        render(); if (P().ajustes.autoAudio) say(e.c, e.it.x); if (e.mode === 'P') focusMain(); break;
      }
      case 'ex-skip': {
        const s = ui.ply; if (!s || s.done) break;
        const it = curItem(s);
        // de oído en modo silencio: se salta sin contar; en «Dilo», «No lo sé»
        if (it && it.t === 'oir' && silent()) { plySkipMark(s); plyNext(s); } else plyNoLoSe(s);
        break;
      }
      case 'ex-next': { const s = ui.ply; if (s && !s.done && s.st.res) plyNext(s); break; }
      case 'ex-reset': { const e = ui.ex[el.dataset.k]; if (e) { e.st = freshSt(); render(); } break; }
      case 'ses-new': {
        const kind = SES_VISTA[el.dataset.kind] ? el.dataset.kind : 'mezcla', s = sessionFor(kind, c, true, el.dataset.ficha || '');
        const view = SES_VISTA[kind];
        if (ui.view === view && !esOral()) { render({ top: true }); autoPlay(s); }
        else go(view, null, { replace: ui.view === 'repasar' || ui.view === 'ejercicios' || ui.view === 'errores' || ui.view === 'ritmo' || ui.view === 'piezasej' || ui.view === 'consolidar' || ui.view === 'responder' || ui.view === 'ensayo' });
        break;
      }
      case 'ex-pista': { const e = exRef(el.dataset.k); if (e) darPista(e); break; }
      // Responder a la familia: qué le contestas
      case 'ct-elige': {
        const e = exRef(el.dataset.k), j = Number(el.dataset.j);
        if (!e || e.st.res || !e.it.r || !e.it.r[j]) break;
        respOtra(e.it, j); e.st.t0 = Date.now(); render();
        if (writeMode(c)) { const inp = $('input[data-typed]'); if (inp) try { inp.focus({ preventScroll: true }); } catch (er) { /* nada */ } } else focusMain();
        break;
      }
      case 'ex-rep': { const s = ui.ply; if (s && !s.done && s.st.res) repetir(s); break; }
      case 'ex-listo': VO.STT.stop(); break;
      // tarjetas
      case 'flip': flipCard(); break;
      case 'grade': gradeCard(Number(el.dataset.g)); break;
      case 'undo': undoGrade(); break;
      case 'rep-more': ses = buildSession(c); render({ top: true }); break;
      case 'card-say': if (ses && ses.pos < ses.queue.length) { const d = ses.defs.get(ses.queue[ses.pos]); if (d) say(c, d.t); } break;
      // lectura
      case 'word': {
        const r = readingById(c, ui.param); if (!r) break;
        const w = el.textContent, key = K.foldKey(w);
        const sents = r.texto.split(/(?<=[.!?»;:])\s+/);
        const sent = sents.find(s => K.foldKey(s).indexOf(key) >= 0) || '';
        ui.word = { w, i: Number(el.dataset.i), gloss: glossFor(r, w), sent: sent.slice(0, 300), antiguo: !!r.antiguo };
        if (canWrite(c)) apuntarBuscada(c, w, sent.trim(), ui.word.gloss || '', '');
        render(); say(c, w, { antiguo: !!r.antiguo }); break;
      }
      case 'word-close': ui.word = null; render(); break;
      case 'wpop-close': ui.wpop = null; render(); break;
      case 'wpop-sabida': { const p = ui.wpop; if (p) { delete buscadas(p.c)[String(p.w).toLowerCase()]; ST.mark(p.c); toast('Quitada de lo que te vuelvo a preguntar.'); } ui.wpop = null; render(); break; }
      case 'word-card': {
        const w = ui.word; if (!w) break;
        const meaning = w.ai || w.gloss;
        if (!meaning) { toast(aiReady() ? 'Primero pulsa «Explícamela».' : 'Esta palabra no tiene traducción guardada.'); break; }
        toast(addCard(c, w.w, meaning, 'Lectura') ? 'Añadida a tus tarjetas.' : 'Ya estaba en tus tarjetas.'); break;
      }
      case 'word-ask': askWord(); break;
      case 'read-all': { const r = readingById(c, ui.param); if (r) say(c, r.texto.replace(/—/g, ''), { antiguo: !!r.antiguo }); break; }
      case 'stop': VO.TTS.stop(); break;
      case 'tr-toggle': ui.showTr[ui.param] = !ui.showTr[ui.param]; render(); break;
      case 'reading-done': {
        const r = readingById(c, el.dataset.id); if (!r) break;
        L(c).lee[r.id] = { d: todayStr() }; ST.mark(c); commitAct(); toast('Lectura marcada como leída.'); render(); break;
      }
      case 'gen-delete': { G(c).l = G(c).l.filter(r => r.id !== el.dataset.id); ST.mark(c + '-generadas'); go('aprender', null, { replace: true }); break; }
      case 'gen-reading': genReading(c); break;
      case 'gen-clear': G(c).l = []; ST.mark(c + '-generadas'); render(); break;
      // hablar
      case 'drill-mode': P().ajustes.drill[c] = el.dataset.m; ST.mark('perfil'); drillStop(); DR.paso = -1; render(); break;
      case 'drill-toggle': if (DR.on) { drillStop(); render(); } else { DR.on = true; DR.c = c; render(); drillStep(); } break;
      case 'drill-next': { const was = DR.on; drillStop(); DR.paso = -1; DR.i = (DR.i + 1) % Math.max(1, DR.items.length); render(); if (was) { DR.on = true; render(); drillStep(); } break; }
      case 'drill-show': ui.showDrill = !ui.showDrill; render(); break;
      case 'slow': say(c, el.dataset.text, { rate: 0.6 }); break;
      case 'rec-toggle': {
        const st = ui.rec;
        if (st.recording) {
          VO.REC.stop().then(url => { st.recording = false; if (st.url) URL.revokeObjectURL(st.url); st.url = url; render(); });
        } else {
          VO.TTS.stop();
          VO.REC.start().then(() => { st.recording = true; st.err = ''; render(); }).catch(err => { st.err = (err && err.name === 'NotAllowedError') ? 'Sin permiso para el micrófono.' : 'No he podido usar el micrófono.'; render(); });
        }
        break;
      }
      case 'rec-check': {
        const st = ui.rec, target = el.dataset.x, its = grabarItems(c), it = its[(st.i || 0) % its.length] || {};
        let oido = null;
        if (st.listening) break;
        st.listening = true; st.err = ''; st.oyendo = ''; render(); VO.TTS.stop();
        VO.STT.listen(courseOf(c).oido, sinPrisa(c, () => [target], st, {
          onresult: alts => { const b = K.bestMatch(alts, target, c); st.heard = b.text; st.score = b.score; oido = b; },
          onerror: err => { st.err = sttError(err); },
          onend: () => {
            st.listening = false;
            if (oido) logOido(c, 'pron', 'grabar', target, it.t === target ? it.es : '', oido.text, oido.score);
            if (ui.view === 'grabar') render();
          }
        }));
        break;
      }
      case 'g-next': case 'g-prev': {
        const n = grabarItems(c).length, st = ui.rec;
        st.i = ((st.i || 0) + (act === 'g-next' ? 1 : n - 1)) % n;
        if (st.url) URL.revokeObjectURL(st.url);
        st.url = null; st.heard = null; st.score = null; st.err = '';
        render(); break;
      }
      case 'log-esc': addSeconds(c, 'esc', Number(el.dataset.m) * 60); render(); break;
      // conversación
      case 'chat-scene': { const st = chatState(c); st.esc = el.dataset.s; st.turns = []; st.review = null; st.err = ''; render(); break; }
      case 'chat-start': chatCall(c); break;
      case 'chat-stop': { const st = chatState(c); if (st.ctl) st.ctl.abort(); break; }
      case 'chat-reset': { const st = chatState(c); st.turns = []; st.review = null; st.err = ''; render(); break; }
      case 'chat-review': hfStop(); chatReview(c); break;
      case 'chat-tr': translateMsg(c, Number(el.dataset.i)); break;
      case 'chat-mic': {
        const st = chatState(c);
        st.listening = true; render(); VO.TTS.stop();
        let said = '';
        VO.STT.listen(courseOf(c).oido, {
          maxMs: 10000,
          onresult: alts => { said = alts[0] || ''; },
          onerror: err => { st.err = sttError(err); },
          onend: () => { st.listening = false; if (ui.view !== 'chat') return; render(); const ta = $('#chatin'); if (ta && said) { ta.value = (ta.value ? ta.value + ' ' : '') + said; ta.focus(); } }
        });
        break;
      }
      case 'hf-start': hfStart(c); break;
      case 'hf-stop': { const st = chatState(c); hfStop(); if (st.ctl) st.ctl.abort(); render(); break; }
      case 'rev-card': {
        const st = chatState(c), p = st.review && st.review.palabras && st.review.palabras[Number(el.dataset.i)];
        if (p) toast(addCard(c, String(p.t), String(p.es), 'Conversación') ? 'Añadida a tus tarjetas.' : 'Ya estaba en tus tarjetas.');
        break;
      }
      case 'ia-test': {
        const a = P().ajustes.ia;
        ui.iaTest = 'Probando…'; render();
        AI.run({ key: a.key, model: a.rapido, maxTokens: 600, effort: 'low', messages: [{ role: 'user', content: 'Responde solo con la palabra: listo' }] })
          .then(() => { ui.iaTest = 'Funciona.'; }).catch(err => { ui.iaTest = AI.message(err); }).finally(() => { if (ui.view === 'ajustes') render(); });
        break;
      }
      case 'kairos-subir': commitAct(); publicarKairos(true); break;
      case 'plan-ok': { const xc = XP(el.dataset.c) ? el.dataset.c : planUltimo(); if (xc) setPlanPrefs(XP(xc), { visto: todayStr() }); ST.mark('perfil'); if (el.dataset.id && !el.dataset.quedar) go('leccion', el.dataset.id); else render(); break; }
      case 'backup-save': saveBackup(); break;
    }
  }

  // ---------------- Arranque ----------------
  // Actualizaciones: si llega una versión nueva al abrir o volver a la app (antes de tocar nada),
  // o mientras está en segundo plano, se instala sola. Si ya la estás usando, aparece «Actualizar».
  const UPD = { since: Date.now(), touched: false };
  ['pointerdown', 'keydown'].forEach(t => window.addEventListener(t, () => { UPD.touched = true; }, true));
  const applyUpdate = reg => { if (reg && reg.waiting) reg.waiting.postMessage('skipWaiting'); };
  // Si la versión nueva llega mientras la usas, se instala sola en cuanto sales a una pantalla sin nada a medias
  // (Hoy, Aprender, Practicar, Hablar, Progreso, Ajustes), después de guardar tu progreso.
  const UPD_SAFE = new Set(['hoy', 'aprender', 'practicar', 'hablar', 'progreso', 'ajustes']);
  async function updateNow(reg) {
    if (!reg || !reg.waiting || UPD.going) return;
    UPD.going = true;
    try { commitAct(); await ST.flush(); if (ST.saving || ST.dirty.size) await new Promise(r => setTimeout(r, 900)); await ST.flush(); } catch (e) { /* sigue */ }
    try { sessionStorage.setItem('glossa-upd', '1'); } catch (e) { /* nada */ }
    applyUpdate(reg);
  }
  // Con la app abierta mucho rato, busca versiones nuevas cada 20 minutos.
  setInterval(() => { if (document.visibilityState === 'visible' && window.__swReg) window.__swReg.update().catch(() => {}); }, 20 * 60 * 1000);
  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    if (!(location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) return;
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
      window.__swReg = reg;
      const ready = () => {
        if (!navigator.serviceWorker.controller || !reg.waiting) return;
        if (document.visibilityState === 'hidden' || (!UPD.touched && Date.now() - UPD.since < 30000) || UPD_SAFE.has(ui.view)) updateNow(reg);
        else { ui.update = reg; renderStatus(); }
      };
      ready();
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (nw) nw.addEventListener('statechange', () => { if (nw.state === 'installed') ready(); });
      });
    }).catch(() => { /* sin service worker */ });
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (reloaded) return; reloaded = true; location.reload(); });
  }
  // Pruebas (tools/auditar.py): con ?prueba en la dirección, expone los generadores de ejercicios.
  if (/[?&]prueba\b/.test(location.search)) window.GlossaPrueba = { practiceBank, makeItem, mkHueco, mkOrden, lessonItem, allLessons, allReadings, rng, dictHead, canWrite, payloadAprendizaje, planEstado, planInfo, sabesGrupos, buildEnsayo, plyActual: () => (ui.ply && !ui.ply.done ? curItem(ui.ply) : null) };
  async function boot() {
    VO.TTS.load();
    VO.TTS.onvoices = () => { if (ui.view === 'ajustes') render(); };
    await ST.init(defaultFor);
    try { if (sessionStorage.getItem('glossa-upd')) { sessionStorage.removeItem('glossa-upd'); setTimeout(() => toast('Glossa se ha actualizado.'), 600); } } catch (e) { /* nada */ }
    ST.onerror = () => renderStatus();
    if (window.VozPro && typeof window.VozPro.setConfigSource === 'function') { try { window.VozPro.setConfigSource(() => P().ajustes.vozpro); } catch (e) { /* VozPro no disponible */ } }
    ui.course = CONTENT[P().cursoActivo] ? P().cursoActivo : ACTIVE[0].id;
    { const xc = planCurso(); if (xc && enCurso(xc)) ui.course = xc; }   // mientras va un plan, se abre en su idioma
    if (!$('#toast')) { const t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); t.hidden = true; document.body.appendChild(t); }
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    if (!location.hash) history.replaceState(null, '', '#hoy');
    route();
    registerSW();
    ST.persist().then(ok => { ui.persist = ok ? 'El navegador no borrará tus datos.' : ''; if (ui.view === 'ajustes') render(); });
    // Lo que no llegó a subirse la última vez (sin red al salir), en cuanto se abre.
    setTimeout(() => publicarKairos(false), 4000);
  }
  boot();
})();
