const vm = require('node:vm'), fs = require('node:fs'), assert = require('node:assert/strict');
const noop = () => {}, state = {}, ctx = vm.createContext({
  navigator:{}, location:{search:''}, addEventListener:noop, setInterval:noop, setTimeout:noop, clearTimeout:noop,
  document: { documentElement: {classList:{toggle:noop},style:{setProperty:noop}}, addEventListener:noop, querySelector:()=>null, querySelectorAll:()=>[] },
  Voice:{TTS:{ok:false},STT:{ok:false}}, Store: {doc:k=>state[k]||(state[k]=ctx.test.defaultFor(k)),mark:noop}, console
});
ctx.window=ctx;
for(const [,f] of fs.readFileSync('index.html','utf8').matchAll(/src="(js\/core.js|js\/oido.js|courses\/[^"]+.js|js\/app.js)"/g)){
 let code=fs.readFileSync(f,'utf8');
 if(f==='js/app.js')code=code.replace('  boot();', '  render = focusMain = () => {}; window.test = {ui, ACT, reproducirTurnoOral, say, allLessons, cursoOral, nuevaRondaOral, defaultFor, viewHtml, vProgreso, onAct, memoriaOral};');
 vm.runInContext(code,ctx,{filename:f});
}
const a=ctx.test, k=ctx.Core;
const dia = 20811, l = ctx.Store.doc('pl'), O = ctx.OidoPl, audio = [];
k.todayNum = () => dia;
Object.assign(ctx.Voice.TTS, { ok:true, speak:(t, lang, o)=>audio.push({t, lang, rate:o.rate}), stop:noop });
Object.assign(a.ui, {course:'pl', view:'consolidar', param:'oido'});
const view = () => a.viewHtml(), press = (act, op) => a.onAct('oral-' + act, {dataset:{op}});
const cerca = (n, v) => assert.ok(Math.abs(n - v) < 0.00001);
assert.equal(a.cursoOral(dia).length, 0);
l.lec['pl1-5'] = '2026-12-10';
assert.ok(a.cursoOral(dia).some(w => w.pl === 'rodzice'));
assert.ok(!a.cursoOral(dia).some(w => w.pl === 'pociąg'));
for (const x of a.allLessons('pl')) l.lec[x.id] = '2026-12-10';
const curso = a.cursoOral(dia);
assert.ok(curso.length > 900);
assert.ok(curso.filter(w => w.escenas.length > 0).length > 500);
assert.equal(new Set(curso.map(w => w.pl)).size, curso.length);
l.buscadas.woda = { w:'woda', m:'agua', ok:0 };
l.refuerzos = { rodzice:{ w:'rodzice', f:'To moi rodzice.', es:'Son mis padres.', ultimo:123 }};
ctx.Store.doc('pl-propias').c.extra = {t:'wiewiórka',es:'ardilla'};
assert.ok(a.cursoOral(dia).some(w => w.pl === 'wiewiórka'));
const m = a.memoriaOral();
// Ronda de la versión anterior empezada. El usuario decide si la termina o cambia de tema.
m.sesion = {dia, i:1, q:[{pl:'samochód',tipo:'oido',v:0},{pl:'naprawiał',tipo:'oido',v:0}],
  resultados:[{pl:'samochód',tipo:'oido',estado:'bien',dias:1}], palabras:['samochód','naprawiał']};
O.anotar(m.datos, 'samochód', 'oido', dia, true);
assert.match(view(), /Pasar a mis lecciones/);
press('mezclar');
view();
assert.equal(m.datos['samochód'].oido.dias,1);
assert.ok(m.sesion.palabras.includes('rodzice'));
assert.equal(new Set(m.sesion.fichas.map(w => w.tema)).size,3);
assert.doesNotMatch(view(), /rodzice|padres|<input/);
press('oir'); cerca(audio.at(-1).rate,0.72);
press('lento'); cerca(audio.at(-1).rate,0.576);
press('elegir','0'); cerca(audio.at(-1).rate,0.72);
assert.match(view(), /De tu curso/);
press('sigue');
const antes = view();
m.sesion = JSON.parse(JSON.stringify(m.sesion));
assert.equal(view(), antes);
assert.equal(ctx.Store.doc('perfil').ajustes.rate,0.9);
a.ui.param = null;
a.say('pl','Test'); cerca(audio.at(-1).rate,0.9);
a.ui.param = 'oido';
for (let ronda = 0; ronda < 6; ronda++) {
  const s = m.sesion;
  for (const w of s.fichas) {
    assert.equal(new Set(w.opciones).size,3);
    for (const e of w.escenas) {
      assert.equal(e.length,6);
      assert.equal(new Set(e.slice(2,5)).size,3);
      assert.ok(k.normSentence(e[0]).includes(w.pl));
    }
  }
  while (s.i < s.q.length) {
    assert.ok(s.i < 18);
    const it = s.q[s.i];
    assert.doesNotMatch(view(), /<input|undefined/);
    if (it.tipo === 'voz') { press('comparar'); press('si'); }
    else { press('oir'); press('elegir', it.reintento ? '0' : '1'); }
    assert.ok(s.resultados[s.i]);
    press('sigue');
  }
  assert.match(view(), /Otra ronda/);
  press('nueva');
  view();
  assert.ok(m.sesion.palabras.every(pl => !s.palabras.includes(pl)));
}
assert.match(a.vProgreso(), /rodzice/);
console.log('Curso oral: migración, velocidad, temas, prioridad, reintentos y progreso OK');

// Menús anteriores y acceso directo sin sustituir el repaso clásico.
const pagina = (view, param = null) => {
  Object.assign(a.ui, {view, param});
  return a.viewHtml();
};
const hub = pagina('practicar');
for (const parte of ['Consolidar de oído', 'data-kind="consolidar"', 'Tarjetas', 'Ejercicios variados', 'Ver las piezas', 'Tus errores', 'Leer', 'Lo que sabes']) assert.ok(hub.includes(parte), parte);
assert.ok(!hub.includes('otras-rondas'));
const hablar = pagina('hablar');
for (const parte of ['Ensayo de la cena', 'Responder a la familia', 'Hablar a tu ritmo', 'Audio para hablar', 'Escucha nativa', 'Repite y grábate', 'Conversación con Claude', 'Consolidar de oído']) assert.ok(hablar.includes(parte), parte);
assert.ok(pagina('hoy').includes('Seguir escuchando'));
assert.ok(pagina('consolidar').includes('Consolidar · polaco'));
assert.ok(!a.ui.param);
assert.ok(pagina('consolidar', 'oido').includes('Consolidar de oído'));
const s = m.sesion;
press('oir');
const it = s.q[0];
let stt;
Object.assign(ctx.Voice.STT,{ok:true, listen:(lang, call)=>{stt = {lang,call};},stop:noop});
press('micro');
assert.equal(stt.lang, 'es-ES');
stt.call.onerror('not-allowed'); stt.call.onend();
assert.ok(view().includes('Sin permiso'));
assert.equal(s.resultados.length, 0);
press('micro');
const tardia = stt.call;
press('elegir', '2');
tardia.onresult(['uno']); tardia.onend();
assert.equal(s.resultados.length, 1);
assert.ok(view().includes('class="opt ok"'));
assert.ok(view().includes('class="opt bad"'));
assert.ok(view().includes('Tu elección'));
assert.ok(view().includes('Continuar'));
press('sigue');
const segundo = s.q[s.i];
press('micro');
stt.call.onresult(['opción ' + (segundo.orden.indexOf(0) + 1)]); stt.call.onend();
assert.equal(s.resultados[1].pick, 0);
assert.ok(view().includes('¡Correcto!'));
assert.ok(!view().includes('opt bad'));
assert.equal(a.ACT.kind, 'aud');
assert.equal(O.opcionDicha('no lo sé', [1,2,0], ['a','b','c']), null);
assert.equal(O.opcionDicha('la segunda', [1,2,0], ['a','b','c']), 2);
assert.equal(O.opcionDicha('uno', [1,2,0], ['uno','dos','tres']), null);
const w = {pl:'już nie mogę się doczekać', texto:'Już nie mogę się doczekać!', es:'¡Estoy deseando que llegue!', opciones:['¡Estoy deseando que llegue!', 'Sí', 'No'], escenas:[]};
m.sesion = {dia,i:0,q:[{pl:w.pl,tipo:'oido',v:0},{pl:w.pl,tipo:'voz',v:0}],resultados:[],fichas:[w],palabras:[w.pl]};
view(); a.reproducirTurnoOral();
assert.ok(view().includes('¡Qué ganas tengo!'));
assert.ok(!view().includes('¡Estoy deseando que llegue!'));
press('elegir','0');
assert.ok(view().includes('¡Ya no puedo esperar más!'));
assert.ok(view().includes('Palabra a palabra'));
assert.ok(view().includes('Cómo se forma'));
press('sigue'); view();
assert.equal(a.ACT.kind, 'rit');
press('micro');
assert.equal(stt.lang, 'pl-PL');
stt.call.onresult(['juz nie moge sie doczekac']); stt.call.onend();
assert.ok(view().includes('okmsg'));
assert.ok(view().includes('Ver mis palabras'));
console.log('Menús, elección, corrección, micro opcional, diálogo y tiempo OK');
