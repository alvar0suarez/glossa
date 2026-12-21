# Auditoría de ejercicios: python3 tools/auditar.py [idioma…]  (sirve la app en localhost:8770)
# Marca como hechas todas las lecciones de cada idioma, genera todos los ejercicios posibles (tarjetas × tipos,
# frases de ejemplo, ejercicios de las lecciones y preguntas de las lecturas) y busca los que no se pueden acertar
# o están rotos. Termina con «PROBLEMAS: 0» si todo está bien; GLOSSA_AUDIT_N=… cambia los ejemplos por problema.
import asyncio, json, os, subprocess, sys, time
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8770
URL = f'http://localhost:{PORT}/?prueba'
LANGS = sys.argv[1:] or ['pl', 'grc', 'la', 'it']
NEX = int(os.environ.get('GLOSSA_AUDIT_N', '6'))
STUB = r"""
if (window.speechSynthesis) { window.speechSynthesis.speak = u => { setTimeout(() => u.onend && u.onend(), 5); }; }
class FakeSR { start(){} stop(){} abort(){} }
window.webkitSpeechRecognition = FakeSR; window.SpeechRecognition = FakeSR;
"""
AUDIT_JS = r"""
async c => {
  const G = window.GlossaPrueba, K = window.Core, out = {};
  const lec = Store.doc(c).lec;
  for (const l of G.allLessons(c)) lec[l.id] = lec[l.id] || '2026-11-01';
  Store.mark(c); await Store.flush();
  const bank = G.practiceBank(c), R = G.rng(4242), items = [];
  const TYPES = ['sig', 'inv', 'oir', 'hueco', 'orden', 'decir'];
  for (const d of bank.cards) for (const ty of TYPES) for (let r = 0; r < 2; r++) {
    const it = G.makeItem(c, ty, d, bank, R); if (it) items.push(Object.assign({ src: 'tarjeta', card: d }, it));
  }
  for (const s of bank.sents) if (s.key.indexOf('ej:') === 0) {
    const o = G.mkOrden(s.key + ':orden', s.es, s.t); if (o) items.push(Object.assign({ src: 'frase' }, o));
    for (let r = 0; r < 2; r++) { const h = G.mkHueco(c, s, s.key + ':hueco', bank, R); if (h) items.push(Object.assign({ src: 'frase' }, h)); }
  }
  for (const e of bank.exs) items.push(Object.assign({ src: 'lección' }, e));
  // el ensayo de la noche (Hablar › Ensayo de la cena), si el idioma tiene plan con ensayo
  for (const e of G.buildEnsayo(c)) items.push(Object.assign({ src: 'ensayo' }, e));
  for (const r of G.allReadings(c)) (r.preguntas || []).forEach((q, i) => items.push({ src: 'lectura', t: 'mc', k: 'rq:' + r.id + '#' + i, q: q.q, ops: q.ops, ok: q.ok }));

  // --- cómo suena cada cosa (lo que de verdad llega al altavoz) ---
  const strip = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC');
  const onlyWords = s => (String(s).toLowerCase().match(/[\p{L}\p{M}]+/gu) || []).join(' ');
  const plSound = s => onlyWords(s).replace(/ó/g, 'u').replace(/rz/g, 'ż').replace(/ch/g, 'h')
    .split(' ').map(w => w.replace(/dź$/, 'ć').replace(/dz$/, 'c').replace(/dż$/, 'cz').replace(/ż$/, 'sz').replace(/ź$/, 'ś')
      .replace(/b$/, 'p').replace(/d$/, 't').replace(/g$/, 'k').replace(/w$/, 'f').replace(/z$/, 's').replace(/ę$/, 'e')).join(' ');
  const itSound = s => strip(onlyWords(s)).split(' ').map(w => w.replace(/^h/, '')).join(' ');
  const sound0 = { pl: plSound, it: itSound, grc: s => onlyWords(K.greekToSpanish(s)), la: s => onlyWords(K.latinToSpanish(s)) }[c];
  const sound = s => sound0(K.spokenText(c, s)); // lo que llega al altavoz
  const flat = s => strip(sound(s)); // sin el acento: solo cambia dónde va la fuerza
  const mono = s => (flat(s).match(/[aeiouy]+/g) || []).length <= 1;
  // --- significados ---
  // Sentidos de una traducción corta («orden; mundo, universo» → orden · mundo · universo); los paréntesis cuentan.
  const share = (a, b) => K.shareSense(a, b);
  const esOf = new Map(); bank.cards.forEach(d => { const k = K.normSentence(d.t); if (!esOf.has(k)) esOf.set(k, []); esOf.get(k).push(d.es); });
  const head = t => G.dictHead(c, t) || t;
  const probs = {}, avisos = {}, seen = new Set();
  const flag = (kind, it, why, aviso) => {
    const key = kind + '|' + (it.k || '') + '|' + why; if (seen.has(key)) return; seen.add(key);
    const box = aviso ? avisos : probs;
    (box[kind] = box[kind] || []).push({ src: it.src, k: it.k, why, item: { t: it.t, tipo: it.tipo, q: it.q, show: it.show, x: it.x, es: it.es, ops: it.ops, ok: it.ok, w: it.w } });
  };
  const tgtOps = it => it.t === 'oir' || it.t === 'hueco' || it.opsT;
  for (const it of items) {
    if (it.ops) {
      if (!(it.ok >= 0 && it.ok < it.ops.length)) flag('respuesta fuera de las opciones', it, String(it.ok));
      const nk = it.ops.map(o => tgtOps(it) && it.src !== 'lección' ? K.normSentence(o) : String(o).replace(/\s+/g, ' ').trim());
      if (new Set(nk).size !== nk.length) flag('opciones repetidas', it, it.ops.join(' / '));
      if (it.ops.some(o => !String(o).trim())) flag('opción vacía', it, it.ops.join(' / '));
    }
    const ans = it.ops ? it.ops[it.ok] : '';
    if (it.t === 'oir') {
      for (const [j, o] of it.ops.entries()) if (j !== it.ok) {
        if (sound(o) === sound(ans)) flag('«Escucha» con opciones que suenan igual', it, ans + ' = ' + o);
        else if (flat(o) === flat(ans) && (mono(o) || mono(ans))) flag('«Escucha» con monosílabos que solo cambian el acento', it, ans + ' ~ ' + o);
        else if (flat(o) === flat(ans)) flag('«Escucha»: solo cambia dónde va el acento', it, ans + ' ~ ' + o, true);
      }
    }
    if (it.tipo === 'sig') for (const [j, o] of it.ops.entries()) if (j !== it.ok) { const x = share(o, ans); if (x) flag('«Significado» con dos respuestas válidas', it, `${it.show}: «${ans}» y «${o}» (${x})`); }
    if (it.tipo === 'inv') for (const [j, o] of it.ops.entries()) if (j !== it.ok) {
      const x = (esOf.get(K.normSentence(o)) || []).map(e => share(e, it.show)).find(Boolean);
      if (x) flag('«Al revés» con dos respuestas válidas', it, `«${it.show}»: ${ans} y ${o} (${x})`);
      else if (K.normSentence(head(o)) === K.normSentence(head(ans))) flag('«Al revés» con la misma palabra dos veces', it, ans + ' / ' + o);
    }
    if ((it.tipo === 'sig' || it.tipo === 'inv') && it.ops) {
      const shown = it.tipo === 'sig' ? it.show : ans, mean = it.tipo === 'sig' ? ans : it.show;
      const hw = K.normSentence(head(shown));
      if (hw.length >= 4 && c !== 'it' && K.normSentence(mean).split(' ').includes(hw)) flag('la traducción delata la respuesta', it, shown + ' → ' + mean);
    }
    if (it.t === 'hueco') {
      if (!ans || ans.length < 2 || /^[-’']/.test(ans)) flag('«Completa» con un hueco que no es una palabra', it, ans);
      if (G.dictHead(c, it.x)) flag('«Completa» sobre una entrada de diccionario', it, it.x);
    }
    if (it.t === 'orden') {
      const toks = String(it.x).split(' ');
      if (toks.length < 2 || toks.length > 12) flag('«Ordena» demasiado corto o largo', it, toks.length + ' piezas');
      if (G.dictHead(c, it.x)) flag('«Ordena» sobre una entrada de diccionario', it, it.x);
      if (toks.some(tk => !/[\p{L}\p{N}]/u.test(tk))) flag('«Ordena» con piezas sin letras', it, it.x);
      if (/[()/+=\[\]]|…|\.\.\./.test(it.x)) flag('«Ordena» con signos que no son de la frase', it, it.x);
    }
    if (it.t === 'decir') {
      if (/[()/+=\[\]]|…|\.\.\./.test(it.x)) flag('«Dilo» con signos que no se pueden decir', it, it.x);
      if (!G.canWrite(c)) flag('«Dilo» en un idioma sin voz ni escritura', it, it.x);
    }
    if (it.t === 'mc' && !it.tipo && it.q && !String(it.q).trim()) flag('pregunta vacía', it, '');
  }
  const types = {}; items.forEach(it => { const t = it.tipo || it.t; types[t] = (types[t] || 0) + 1; });
  // Muestra para leer a ojo (GLOSSA_AUDIT_MUESTRA=n): n ejercicios al azar de cada tipo
  const muestra = {}, NM = window.__muestra || 0, RM = G.rng(99);
  if (NM) for (const t of Object.keys(types)) {
    const pool = items.filter(it => (it.tipo || it.t) === t);
    for (let i = 0; i < NM && pool.length; i++) { const it = pool.splice(Math.floor(RM() * pool.length), 1)[0];
      (muestra[t] = muestra[t] || []).push([it.src, it.show || it.q || '', it.x || '', it.es || '', it.t === 'hueco' ? String(it.x).split(' ').map((tk, j) => j === it.w ? '___' : tk).join(' ') : '', (it.ops || []).map((o, j) => (j === it.ok ? '✔' : '') + o).join(' | ')].filter(Boolean).join('  ·  ')); }
  }
  return { cards: bank.cards.length, sents: bank.sents.length, items: items.length, types, probs, avisos, muestra };
}
"""

async def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(0.8)
    total = 0
    try:
        async with async_playwright() as p:
            exe = '/opt/pw-browsers/chromium' if os.path.exists('/opt/pw-browsers/chromium') else None
            b = await p.chromium.launch(executable_path=exe) if exe else await p.chromium.launch()
            ctx = await b.new_context()
            await ctx.add_init_script(STUB)
            pg = await ctx.new_page()
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(URL); await pg.wait_for_timeout(1200)
            await pg.evaluate(f"window.__muestra = {int(os.environ.get('GLOSSA_AUDIT_MUESTRA', '0'))}")
            for c in LANGS:
                r = await pg.evaluate(AUDIT_JS, c)
                n = sum(len(v) for v in r['probs'].values())
                total += n
                print(f"\n=== {c}: {r['cards']} tarjetas · {r['sents']} frases · {r['items']} ejercicios {r['types']} · problemas: {n}")
                for kind, lst in sorted(r['probs'].items(), key=lambda kv: -len(kv[1])):
                    print(f'  · {kind}: {len(lst)}')
                    for x in lst[:NEX]: print(f"      [{x['src']}] {x['why']}  ({x['k']})")
                for t, lst in r['muestra'].items():
                    print(f'  ~ muestra {t}:'); [print('      ' + x) for x in lst]
                for kind, lst in sorted(r['avisos'].items(), key=lambda kv: -len(kv[1])):
                    print(f'  (aviso, no cuenta) {kind}: {len(lst)}')
                    for x in lst[:NEX]: print(f"      [{x['src']}] {x['why']}  ({x['k']})")
            if errs: print('ERRORES JS:', errs); total += len(errs)
            await b.close()
    finally:
        srv.terminate()
    print(f'\nPROBLEMAS: {total}')
    sys.exit(1 if total else 0)

asyncio.run(main())
