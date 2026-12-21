# Prueba de humo en navegador: python3 tools/smoke.py  (sirve la app en localhost:8765)
# Simula voz, micrófono y la API de Claude; guarda capturas en .shots/ (móvil 412×915, Fold abierta 884×1104, claro y oscuro).
import asyncio, base64, datetime, json, re, subprocess, sys, time, os
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOTS = os.environ.get('GLOSSA_SHOTS', os.path.join(ROOT, '.shots'))
os.makedirs(SHOTS, exist_ok=True)
URL = 'http://localhost:8765/'
STUB = r"""
window.__stt = 'Dziękuję bardzo';
// el micro de mentira: __stt es lo que oye (con una lista, un trozo por cada vez que vuelve a escuchar sin prisa; si no, solo
// el primero, y en los demás no oye nada); __sttMs, lo que tarda; stop() acaba ya
class FakeSR {
  start(){ this._t = setTimeout(() => this._fin(), window.__sttMs || 60); }
  _fin(){
    if (this._done) return; this._done = true; clearTimeout(this._t);
    const p = (window.Voice && window.Voice.STT.parte) || 0, v = window.__stt, t = Array.isArray(v) ? v[p] : (p ? null : v);
    if (t == null || t === '') { this.onerror && this.onerror({error: 'no-speech'}); this.onend && this.onend(); return; }
    const r = [{transcript: t}]; r.isFinal = true; this.onresult && this.onresult({results: [r], resultIndex: 0}); this.onend && this.onend();
  }
  stop(){ this._fin(); }
  abort(){ if (this._done) return; this._done = true; clearTimeout(this._t); this.onerror && this.onerror({error: 'aborted'}); this.onend && this.onend(); }
}
window.webkitSpeechRecognition = FakeSR; window.SpeechRecognition = FakeSR;
if (window.speechSynthesis) { window.speechSynthesis.speak = u => { (window.__spoken = window.__spoken || []).push(u.text); setTimeout(() => u.onend && u.onend(), 15); }; }
"""
def sse(text):
    ev = [('message_start', {'type': 'message_start', 'message': {'id': 'm', 'type': 'message', 'role': 'assistant', 'content': []}}),
          ('content_block_start', {'type': 'content_block_start', 'index': 0, 'content_block': {'type': 'thinking', 'thinking': ''}}),
          ('content_block_delta', {'type': 'content_block_delta', 'index': 0, 'delta': {'type': 'thinking_delta', 'thinking': 'pensando'}}),
          ('content_block_stop', {'type': 'content_block_stop', 'index': 0}),
          ('content_block_start', {'type': 'content_block_start', 'index': 1, 'content_block': {'type': 'text', 'text': ''}})]
    for i in range(0, len(text), 40):
        ev.append(('content_block_delta', {'type': 'content_block_delta', 'index': 1, 'delta': {'type': 'text_delta', 'text': text[i:i+40]}}))
    ev += [('content_block_stop', {'type': 'content_block_stop', 'index': 1}), ('message_delta', {'type': 'message_delta', 'delta': {'stop_reason': 'end_turn'}}), ('message_stop', {'type': 'message_stop'})]
    return ''.join(f'event: {e}\ndata: {json.dumps(d, ensure_ascii=False)}\n\n' for e, d in ev)
# Respuestas fijas del generador de niveles (algunos ejercicios son inválidos a propósito: la app debe descartarlos)
PLAN = {'titulo': 'Contar historias', 'objetivos': ['Narrar en pasado', 'Usar conectores'],
        'lecciones': [{'titulo': f'Historia {i}', 'foco': 'pasado y conectores'} for i in range(1, 7)],
        'lecturas': [{'titulo': 'Wczoraj', 'foco': 'un día cualquiera'}, {'titulo': 'Wakacje', 'foco': 'las vacaciones'}]}
LESSON = {'titulo': 'Najpierw y potem', 'min': 35, 'intro': 'Cuenta lo que hiciste *en orden*.',
          'vocab': [['nigdy', 'nunca'], ['kartka', 'hoja de papel'], ['parasol', 'paraguas'], ['dom', 'casa (repetida: se descarta en polaco)']],
          'bloques': [{'t': 'p', 'x': 'Usa *najpierw* para empezar.'}, {'t': 'tabla', 'cab': ['Conector', 'Significado'], 'filas': [['najpierw', 'primero'], ['potem']], 'audio': [0, 5]},
                      {'t': 'ej', 'items': [['Najpierw jem śniadanie, potem idę do pracy.', 'Primero desayuno, luego voy al trabajo.']]}, {'t': 'raro', 'x': 'se descarta'}],
          'ejercicios': [{'t': 'mc', 'q': '¿Qué significa *potem*?', 'ops': ['después', 'antes', 'nunca'], 'ok': 0},
                         {'t': 'mc', 'q': 'mal', 'ops': ['a', 'b'], 'ok': 5},
                         {'t': 'oir', 'x': 'najpierw', 'ops': ['potem', 'najpierw', 'nigdy'], 'ok': 0},
                         {'t': 'oir', 'x': 'zawsze', 'ops': ['potem', 'nigdy'], 'ok': 0},
                         {'t': 'orden', 'es': 'Primero como, luego duermo.', 'x': 'Najpierw jem, potem śpię.'},
                         {'t': 'orden', 'es': 'mal', 'x': 'una'},
                         {'t': 'decir', 'es': 'al final', 'x': 'w końcu'}]}
READING = {'titulo': 'Wczoraj', 'nivel': 'B1', 'texto': 'Wczoraj najpierw pracowałem, potem czytałem.', 'traduccion': 'Ayer primero trabajé, luego leí.',
           'glosa': {'wczoraj': 'ayer', 'najpierw': 'primero', 'potem': 'luego'}, 'preguntas': [{'q': '¿Qué hizo primero?', 'ops': ['Trabajó', 'Leyó'], 'ok': 0}], 'notas': 'Pasado en -łem.'}
CALLS = []
async def api(route, request):
    if request.method == 'OPTIONS':
        await route.fulfill(status=204, headers={'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'POST'}); return
    body = json.loads(request.post_data); txt = json.dumps(body, ensure_ascii=False)
    CALLS.append({'headers': request.headers, 'body': body})
    if 'PLAN DE UNIDAD' in txt: out = json.dumps(PLAN, ensure_ascii=False)
    elif 'LECCIÓN COMPLETA' in txt: out = 'Aquí está:\n```json\n' + json.dumps(LESSON, ensure_ascii=False) + '\n```'
    elif 'LECTURA DE UNIDAD' in txt: out = json.dumps(READING, ensure_ascii=False)
    elif 'GLOSA QUE FALTA' in txt: out = json.dumps({'pracowałem': 'trabajé (pasado, 1.ª persona)', 'czytałem': 'leí'}, ensure_ascii=False)
    elif 'lectura graduada' in txt:
        out = json.dumps({'titulo': 'Mój brat', 'texto': 'Mam brata. Brat ma psa i kota.', 'glosa': {'mam': 'tengo', 'brata': 'hermano (acusativo)', 'brat': 'hermano', 'ma': 'tiene', 'psa': 'perro (acusativo)', 'i': 'y', 'kota': 'gato (acusativo)'}, 'traduccion': 'Tengo un hermano. Mi hermano tiene un perro y un gato.', 'preguntas': [{'q': '¿Qué tiene el hermano?', 'ops': ['Un perro y un gato', 'Un coche'], 'ok': 0}]}, ensure_ascii=False)
    elif 'Revisa SOLO' in txt:
        out = 'Aquí tienes:\n```json\n' + json.dumps({'resumen': 'Bien para empezar.', 'correcciones': [{'dijiste': 'Mam imię Pablo', 'mejor': 'Mam na imię Pablo', 'explicacion': 'Falta «na».'}], 'palabras': [{'t': 'na imię', 'es': 'de nombre'}]}, ensure_ascii=False) + '\n```'
    elif 'título breve en español' in txt:
        out = json.dumps({'titulo': 'Definición del término', 'texto': 'Varie de definitione termini ſentiunt Authores.', 'glosa': {'varie': 'de distinta manera', 'de': 'sobre', 'definitione': 'definición', 'termini': 'del término', 'ſentiunt': '= sentiunt: opinan', 'authores': '= auctores: autores'}, 'traduccion': 'Los autores opinan de distinta manera sobre la definición del término.', 'notas': 'Fíjate en la ſ.', 'antiguo': True}, ensure_ascii=False)
    elif 'Traduce al español' in txt: out = 'Hola, ¿cómo te llamas?'
    elif 'Palabra en' in txt: out = 'mieć — tener — 1.ª persona del presente'
    elif 'listo' in txt: out = 'listo'
    else: out = 'Cześć! Jak masz na imię?'
    await route.fulfill(status=200, headers={'content-type': 'text/event-stream', 'access-control-allow-origin': '*'}, body=sse(out))

KEY_JS = """() => { const it = document.querySelector('.player .item'); if (!it) return '';
  const q = s => { const e = it.querySelector(s); return e ? e.textContent.trim() : ''; };
  const say = it.querySelector('.listen .say'); return [q('.itype'), q('.show'), q('.q'), q('.cloze'), q('.big-es'), say ? say.dataset.say : ''].join('|'); }"""
SCROLL_JS = '() => Math.round(Math.max(window.scrollY, document.body.scrollTop))'
# Para fallar a propósito: busca el ejercicio en el contenido y devuelve una opción incorrecta
WRONG_JS = """() => { const q = document.querySelector('.player .item .q'); if (!q) return null; const txt = q.textContent.trim();
  for (const c in CONTENT) for (const s of CONTENT[c].semanas || []) for (const l of s.lecciones) for (const e of l.ejercicios)
    if (e.q && e.ops && e.q.replace(/\\*/g, '').trim() === txt) return e.ops.find((o, j) => j !== e.ok);
  return null; }"""
CLICK_OPT_JS = """w => { const b = [...document.querySelectorAll('.player .opt')].find(x => x.querySelector('.ol').textContent === w); if (b) b.click(); return !!b; }"""

async def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8765', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(0.8)
    errors, fails = [], []
    def check(ok, msg):
        if not ok: fails.append(msg)
        print(('  ok · ' if ok else '  FALLA · ') + msg)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(args=['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'])
            ctx = await b.new_context(viewport={'width': 412, 'height': 915}, device_scale_factor=2, permissions=['microphone'])
            await ctx.add_init_script(STUB)
            await ctx.route('https://api.anthropic.com/v1/messages', api)
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errors.append('pageerror: ' + str(e)))
            pg.on('requestfailed', lambda r: print('  (petición fallida: ' + r.url[:90] + ' · ' + str(r.failure) + ')'))
            pg.on('console', lambda m: errors.append('console.' + m.type + ': ' + m.text) if m.type in ('error', 'warning') else None)
            async def click(sel, wait=140):
                await pg.locator(f'{sel} >> visible=true').first.click(); await pg.wait_for_timeout(wait)
            async def text(sel='main'): return (await pg.locator(sel).first.inner_text()).replace('\n', ' | ')
            async def shot(name, full=False): await pg.screenshot(path=f'{SHOTS}/{name}.png', full_page=full)
            async def sy(page=None): return await (page or pg).evaluate(SCROLL_JS)
            async def doc(k): return await pg.evaluate(f"() => JSON.parse(JSON.stringify(Store.doc('{k}')))")
            async def no_jump(loc, label, page=None):
                page = page or pg
                await loc.evaluate('e => e.scrollIntoView({block: "center"})'); await page.wait_for_timeout(250)
                before = await sy(page)
                await loc.click(); await page.wait_for_timeout(350)
                after = await sy(page)
                check(before > 0 and abs(after - before) <= 1, f'sin salto al tocar ({label}): scroll {before} → {after}')
            # Contesta el ejercicio que está en pantalla. mem guarda las respuestas vistas al fallar (como haría él).
            async def answer(mem, wrong_first=False):
                key = await pg.evaluate(KEY_JS)
                item = pg.locator('.player .item')
                if await item.locator('.opt').count():
                    want = mem.get(key) or (await pg.evaluate(WRONG_JS) if wrong_first else None)
                    if not (want and await pg.evaluate(CLICK_OPT_JS, want)):
                        await item.locator('.opt').nth(1 if wrong_first else 0).click()
                    await pg.wait_for_timeout(140)
                    if await pg.locator('.actbar.bad').count():
                        mem[key] = (await item.locator('.opt.ok .ol').inner_text()).strip()
                    return 'opt'
                if await item.locator('.pool .chip').count():
                    js = await item.locator('.pool .chip').evaluate_all('els => els.map(e => +e.dataset.j)')
                    for j in sorted(js): await item.locator(f'.pool .chip[data-j="{j}"]').click(); await pg.wait_for_timeout(50)
                    await click('#main-act'); return 'orden'
                if await item.locator('.big-es').count():
                    if key in mem: await pg.evaluate(f'window.__stt = {json.dumps(mem[key])}')
                    if await pg.locator('[data-act="ex-say"]').count():
                        await click('#main-act', 420)
                        if await pg.locator('.actbar.bad').count(): mem[key] = (await pg.locator('.fb-ans .t').first.inner_text()).strip()
                    else: await click('#main-act')
                    return 'decir'
                return '?'
            async def play_all(mem, limit=80, wrong_first=False):
                n = 0
                while n < limit and await pg.locator('.player .item').count():
                    await answer(mem, wrong_first and n == 0); n += 1
                    if await pg.locator('#main-act[data-act="ex-next"]').count(): await click('#main-act', 120)
                return n

            await pg.goto(URL); await pg.wait_for_timeout(900)
            # El plan express de Nochebuena va encendido del 5 de diciembre a una semana después de Nochebuena. Este
            # recorrido es el del curso de siempre, con el plan apagado (como queda después); el plan se prueba al
            # final, con su propio perfil y su propia fecha.
            await pg.evaluate("async () => { Store.doc('perfil').plan = { off: true }; Store.mark('perfil'); await Store.flush(); }")
            await pg.reload(); await pg.wait_for_timeout(900)
            await shot('01_hoy_movil')
            print('hoy:', (await text())[:170])
            # ---------- Tu ruta ----------
            print('· ruta')
            await click('nav.tabs [data-go="aprender"]')
            check(await pg.locator('.unit.cur').count() == 1, 'la unidad actual está resaltada')
            check('Continuar' in await text('.continuar'), 'botón Continuar a la siguiente lección')
            await shot('02_ruta_movil')
            # ---------- Lección como flujo guiado ----------
            print('· lección paso a paso')
            await click('[data-go="leccion"][data-param="pl1-3"]')
            check(await pg.locator('.stepper .step.on').inner_text() == '1\nAprende' or 'Aprende' in await pg.locator('.stepper .step.on').inner_text(), 'empieza en «Aprende»')
            check(await pg.locator('nav.tabs').count() == 0, 'en la lección no hay barra de pestañas (modo foco)')
            await shot('03_leccion_aprende_movil')
            say_btn = pg.locator('.paso .examples .say').nth(3)
            await no_jump(say_btn, 'audio en Aprende')
            await click('#main-act', 250)
            check('vocab' in pg.url, 'paso 2: vocabulario (' + pg.url.split('#')[1] + ')')
            sp0 = await pg.evaluate('(window.__spoken || []).length')
            await click('[data-act="voc-all"]', 900)
            check(await pg.evaluate('(window.__spoken || []).length') > sp0, 'Escuchar todo reproduce las tarjetas')
            check(await pg.locator('.vcard.playing').count() == 1, 'la tarjeta que suena se resalta')
            await click('[data-act="voc-stop"]')
            await click('.vcard >> nth=2', 150)
            await shot('04_leccion_vocab_movil')
            vr = await pg.evaluate("() => { const v = [...document.querySelectorAll('.vcard')].find(x => /Na razie/.test(x.textContent)); return v && v.querySelector('.glosas') ? v.querySelector('.glosas').innerText.replace(/\\n/g, ' ') : '' }")
            check('ahora' in vr, 'palabra a palabra también en las frases del curso (semana 1): «Na razie» → ' + vr)
            await click('#main-act', 250)
            check(await pg.locator('.player').count() == 1, 'paso 3: reproductor de ejercicios')
            mem = {}
            # primero, un fallo a propósito: corrección, respuesta y vuelve al final
            await answer(mem, wrong_first=True)
            check(await pg.locator('.actbar.bad').count() == 1 and await pg.locator('.opt.ok').count() == 1, 'fallo: se marca y se ve la respuesta correcta')
            await shot('05_practica_fallo_movil')
            await click('#main-act', 120)
            prog = await text('.ply-top')
            # a mitad: comprobar que el progreso se guarda
            await pg.evaluate("window.__stt = 'Dziękuję bardzo'")
            for _ in range(2):
                await answer(mem); await click('#main-act', 120)
            saved = (await doc('pl'))['prog'].get('pl1-3', {})
            check(saved.get('p') == 'practica' and saved.get('pl', {}).get('i', 0) >= 3, f'progreso de la lección guardado (paso {saved.get("p")}, ejercicio {saved.get("pl", {}).get("i")})')
            await pg.evaluate("window.__stt = 'Dziękuję bardzo'")
            n = await play_all(mem)
            check(await pg.locator('.resumen').count() == 1, f'paso 4: resumen tras {n} ejercicios más (los fallos vuelven al final)')
            print('resumen:', (await text('.resumen'))[:150])
            check('pl1-3' in (await doc('pl'))['lec'], 'terminar la práctica marca la lección como hecha')
            await shot('06_resumen_movil')
            # ---------- Retomar donde lo dejaste ----------
            print('· retomar')
            await pg.goto(URL + '#leccion/pl1-4/practica'); await pg.wait_for_timeout(400)
            for _ in range(2): await answer(mem); await click('#main-act', 120)
            before = await text('.ply-top')
            await pg.goto(URL + '#hoy'); await pg.wait_for_timeout(700); await pg.reload(); await pg.wait_for_timeout(900)
            await pg.goto(URL + '#leccion/pl1-4'); await pg.wait_for_timeout(500)
            check(await pg.locator('.player').count() == 1 and await text('.ply-top') == before, f'al volver sigue en Practica, en el mismo punto ({before})')
            # ---------- Ver todo, sin saltos ----------
            print('· ver todo')
            await click('.flowhead [data-go="leccion"]', 300)
            check('todo' in pg.url and await pg.locator('.ex').count() >= 5, 'Ver todo: la lección entera en una página')
            await no_jump(pg.locator('.ex').nth(2).locator('.opt').first, 'opción en Ver todo')
            ex = pg.locator('.ex').nth(0)
            await no_jump(ex.locator('.pool .chip').first, 'ordenar en Ver todo')
            await click('[data-act="back"]', 300)
            check(await pg.locator('.player').count() == 1 and 'Practica' in await text('.step.on'), 'Volver regresa al paso donde estabas (' + pg.url.split('#')[1] + ')')
            await pg.set_viewport_size({'width': 412, 'height': 600}); await pg.wait_for_timeout(200)
            await pg.evaluate('() => window.scrollTo(0, 1e5)'); await pg.wait_for_timeout(200)
            before = await sy(); await pg.locator('.player .opt').last.click(); await pg.wait_for_timeout(350)
            check(before > 0 and await sy() == before, f'sin salto al tocar (reproductor con la pantalla corta): scroll {before} → {await sy()}')
            await pg.set_viewport_size({'width': 412, 'height': 915})
            # ---------- Practicar: tarjetas ----------
            print('· practicar')
            await click('[data-act="close"]', 300)
            await click('nav.tabs [data-go="practicar"]')
            await shot('07_practicar_movil')
            await click('[data-go="repasar"]')
            left0 = await text('.ply-top')
            for i in range(3): await click('[data-act="flip"]'); await click('[data-act="grade"][data-g="2"]')
            await click('[data-act="flip"]'); await click('[data-act="grade"][data-g="0"]')
            left1 = await text('.ply-top')
            await click('[data-act="undo"]')
            check(await pg.locator('.grades').count() == 1, 'Deshacer vuelve a la tarjeta anterior, ya volteada')
            await click('[data-act="grade"][data-g="3"]')
            await click('[data-act="flip"]')
            await shot('08_tarjetas_movil')
            print('tarjetas:', left0, '→', left1, '·', (await text())[:90])
            # ---------- Ejercicios variados ----------
            await click('[data-act="close"]', 300)
            await click('[data-act="ses-new"][data-kind="mezcla"]', 300)
            check(await pg.locator('.player').count() == 1, 'ejercicios variados: sesión nueva')
            tipos = set()
            for _ in range(80):
                if not await pg.locator('.player .item').count(): break
                tipos.add((await pg.locator('.player .itype').inner_text()).strip().lower())
                await answer(mem, wrong_first=len(tipos) == 1 and len(mem) < 2)
                if await pg.locator('#main-act[data-act="ex-next"]').count():
                    if len(tipos) == 3 and not os.path.exists(f'{SHOTS}/09_ejercicios_movil.png'): await shot('09_ejercicios_movil')
                    await click('#main-act', 120)
            check(len(tipos) >= 4, 'tipos variados: ' + ', '.join(sorted(tipos)))
            check(await pg.locator('.resumen').count() == 1, 'la sesión termina con su resumen')
            print('sesión:', (await text('.resumen'))[:160])
            ejs = (await doc('pl'))['ejs']
            check(sum(v['n'] for v in ejs.values()) >= 20, f'resultados guardados por día: {ejs}')
            # ---------- Tus errores ----------
            await click('[data-act="close"]', 300)
            nerr = await pg.locator('.hub .pill').count()
            check(nerr == 1, 'Tus errores muestra cuántos hay: ' + ((await text('.hub .pill')) if nerr else '0'))
            await click('[data-act="ses-new"][data-kind="errores"]', 300)
            m = await play_all(mem)
            check(await pg.locator('.resumen').count() == 1, f'sesión de errores completada ({m} ejercicios)')
            # ---------- Lectura con hoja de palabra ----------
            print('· lectura')
            await pg.goto(URL + '#aprender'); await pg.wait_for_timeout(300)
            await click('[data-go="lectura"][data-param="pl1-r1"]')
            await click('.reading .w >> nth=3'); print('palabra:', await text('.word-sheet'))
            await shot('10_lectura_movil')
            await click('h1.page')  # tocar fuera cierra la hoja
            check(await pg.locator('.word-sheet').count() == 0, 'tocar fuera cierra la hoja')
            await no_jump(pg.locator('.ex .opt').first, 'pregunta de comprensión')
            await click('[data-act="tr-toggle"]'); await click('[data-act="reading-done"]')
            # fallada aquí, vuelve en Tus errores con el texto de la lectura (sin él no se puede contestar)
            await pg.locator('.ex >> nth=1').locator('.opt[data-j="1"]').click(); await pg.wait_for_timeout(200)
            await pg.goto(URL + '#practicar'); await pg.wait_for_timeout(400)
            await click('[data-act="ses-new"][data-kind="errores"]', 300)
            vistos = 0
            while vistos < 30 and await pg.locator('.player .item').count() and not await pg.locator('.player .lect-ctx').count():
                await answer({}); vistos += 1
                if await pg.locator('#main-act[data-act="ex-next"]').count(): await click('#main-act', 120)
            lctx = (await text('.player .lect-ctx')) if await pg.locator('.player .lect-ctx').count() else ''
            check('Mam na imię Ania' in lctx and (await text('.player .itype')).strip().lower() == 'lectura' and 'Moja rodzina' in lctx,
                  'una pregunta de lectura fallada vuelve en Tus errores con su texto')
            await shot('10b_lectura_en_errores_movil')
            await pg.locator('.player .opt[data-j="0"]').click(); await pg.wait_for_timeout(200)
            await pg.goto(URL + '#aprender'); await pg.wait_for_timeout(300)
            # ---------- Ajustes ----------
            print('· ajustes')
            await click('[data-go="ajustes"]')
            check(await pg.locator('#vozpro').is_visible() and await pg.locator('#vozpro select, #vozpro input').count() > 0, 'la tarjeta de voces de calidad (VozPro) se ve en Ajustes')
            await pg.fill('#f-key', 'sk-ant-prueba'); await pg.locator('#f-key').dispatch_event('change'); await pg.wait_for_timeout(150)
            await pg.fill('#f-ella', 'Ania'); await pg.locator('#f-ella').dispatch_event('change')
            await pg.fill('#f-familia', 'Ewa: su madre\nMarek: su padre'); await pg.locator('#f-familia').dispatch_event('change')
            await pg.fill('[data-set="minutos.pl"]', '200'); await pg.locator('[data-set="minutos.pl"]').dispatch_event('change'); await pg.wait_for_timeout(150)
            await click('[data-act="ia-test"]', 500); print('prueba clave:', (await text('.settings'))[-160:].replace(' | ', ' '))
            await pg.locator('#f-nombre').focus(); await pg.keyboard.type('Álv')
            await pg.evaluate("speechSynthesis.dispatchEvent(new Event('voiceschanged'))"); await pg.wait_for_timeout(200)
            check(await pg.evaluate("document.activeElement && document.activeElement.id") == 'f-nombre' and await pg.input_value('#f-nombre') == 'Álv', 'un repintado no quita el foco ni lo que estás escribiendo')
            await pg.locator('#f-nombre').dispatch_event('change')
            await click('nav.tabs [data-go="hoy"]')
            check('/ 200 min' in await text('.hero'), 'minutos al día reparten el plan: ' + (await text('.meter-top')))
            # ---------- Conversación y manos libres ----------
            print('· conversación')
            await click('nav.tabs [data-go="hablar"]'); await click('[data-go="chat"]')
            await click('[data-act="chat-scene"][data-s="padres"]'); await click('[data-act="chat-start"]', 500)
            await pg.fill('#chatin', 'Mam imię Pablo'); await click('.composer button[type="submit"]', 500)
            await click('[data-act="chat-mic"]', 400)
            print('mic → caja:', await pg.input_value('#chatin'))
            await pg.fill('#chatin', '')
            await click('[data-act="chat-review"]', 500)
            await click('[data-act="chat-tr"]', 400)
            print('chat:', (await text())[:200])
            await click('[data-act="rev-card"]')
            await shot('11_chat_movil')
            u0 = await pg.locator('.msg.me').count()
            await pg.evaluate("window.__stt = 'Mam na imię Álvaro'")
            await click('[data-act="hf-start"]', 1600)
            check(await pg.locator('.hf').count() == 1, 'manos libres: panel con botón grande de parar')
            await shot('12_manos_libres_movil')
            u1 = await pg.locator('.msg.me').count()
            check(u1 > u0, f'manos libres: escucha, envía y vuelve a escuchar ({u1 - u0} turnos)')
            await click('[data-act="hf-stop"]', 600)
            u2 = await pg.locator('.msg.me').count(); await pg.wait_for_timeout(700)
            check(await pg.locator('.hf').count() == 0 and await pg.locator('.msg.me').count() == u2, 'Parar detiene la escucha')
            check(await pg.locator('[data-act="chat-review"]').is_enabled(), '«Terminar y corregir» sigue disponible')
            # ---------- Sesión con ella, audio, grabar ----------
            await click('nav.tabs [data-go="hablar"]'); await click('[data-go="pareja"]')
            await pg.fill('#par-notas', 'Wesołych Świąt = ¡Feliz Navidad!\nLa ł suena como u'); await click('form[data-act="par-done"] button[type="submit"]', 300)
            print('tras sesión:', (await text())[:120])
            await click('nav.tabs [data-go="hablar"]'); await click('[data-go="drill"]')
            await pg.evaluate("window.__stt = 'Dzień dobry'")
            await click('[data-act="drill-toggle"]', 1500); print('drill:', (await text('.drillcard')))
            await click('[data-act="drill-toggle"]')
            await click('nav.tabs [data-go="hablar"]'); await click('[data-go="grabar"]')
            await click('[data-act="rec-toggle"]', 700); await click('[data-act="rec-toggle"]', 600)
            print('grabación:', await pg.locator('audio').count())
            await pg.evaluate("window.__stt = 'dom'"); await click('[data-act="rec-check"]', 400)
            # ---------- Lectura generada, latín, texto propio ----------
            await click('nav.tabs [data-go="aprender"]'); await click('[data-act="gen-reading"]', 700)
            print('lectura IA:', (await text())[:110])
            await click('[data-act="courses"]'); await click('.course-row[data-course-set="la"]')
            await pg.goto(URL + '#leccion/la1-8/todo'); await pg.wait_for_timeout(400)
            await shot('13_latin_tipografia_movil')
            await click('[data-act="lesson-done"]')
            check('la1-8' in (await doc('la'))['lec'], '«Marcar como hecha» en Ver todo')
            await pg.goto(URL + '#lectura/la1-r5'); await pg.wait_for_timeout(400); await click('.reading .w >> nth=4')
            print('latín antiguo:', await text('.word-sheet'))
            await click('nav.tabs [data-go="aprender"]'); await click('[data-go="texto"]')
            await pg.fill('#txt', 'Varie de definitione termini ſentiunt Authores.'); await pg.check('#txt-antiguo'); await click('form[data-act="texto-send"] button[type="submit"]', 800)
            print('texto propio:', (await text())[:120])
            await pg.go_back(); await pg.wait_for_timeout(250); print('atrás →', pg.url.split('#')[1])
            # ---------- Empezar un curso en pausa ----------
            print('· cursos en pausa')
            await pg.goto(URL + '#hoy'); await pg.wait_for_timeout(300)
            check('En pausa' in await text(), 'Hoy muestra los cursos en pausa aparte')
            await click('[data-act="courses"]')
            await shot('14_idiomas_movil')
            await click('[data-act="course-start"][data-c="it"]', 300)
            it = (await doc('perfil'))['cursos'].get('it', {})
            today = await pg.evaluate('Core.localDateStr()')
            check(it.get('estado') == 'curso' and it.get('inicio') == today, f'«Empezar» pone el italiano en curso desde hoy ({it})')
            check('Lección' in await text() or 'lección' in await text(), 'el italiano empezado muestra sus tareas del día')
            # una semana sin contenido no rompe nada: se quita la semana 1 de italiano en esta página
            await pg.evaluate("CONTENT.it.semanas = CONTENT.it.semanas.filter(s => s.n !== 1)")
            await pg.goto(URL + '#aprender'); await pg.wait_for_timeout(300)
            await pg.goto(URL + '#hoy'); await pg.wait_for_timeout(300)
            check('se están preparando' in await text() or 'preparando' in await text(), 'semana sin contenido: «se están preparando», sin errores')
            await pg.reload(); await pg.wait_for_timeout(600)
            await shot('15_italiano_empezado_movil')
            await click('nav.tabs [data-go="aprender"]'); await click('nav.tabs [data-go="practicar"]'); await click('nav.tabs [data-go="progreso"]')
            await click('[data-act="courses"]') if await pg.locator('[data-act="courses"] >> visible=true').count() else None
            await click('.course-row[data-course-set="pl"]')
            # ---------- Niveles 2 y 3 con Claude ----------
            print('· generador')
            await pg.goto(URL + '#aprender'); await pg.wait_for_timeout(300)
            await click('[data-act="nivel"][data-n="2"]')
            check(await pg.locator('.locked').count() == 1, 'el nivel 2 está cerrado hasta el 80 % del nivel 1')
            await click('[data-act="abrir-nivel"][data-n="2"]')
            await click('[data-act="unit"][data-u="n2u1"]')
            await click('[data-act="gen-plan"][data-u="n2u1"]', 900)
            check(await pg.locator('.unit[data-u="n2u1"] .row.pend').count() == 8, 'plan de la unidad: 6 lecciones y 2 lecturas por preparar')
            await shot('16_nivel2_plan_movil')
            await click('[data-go="leccion"][data-param="pl-n2u1-1"]', 1500)
            lv = (await doc('pl-niveles'))['u']['n2u1']
            les = lv['lecciones'][0]
            check(await pg.locator('.stepper').count() == 1 and les['id'] == 'pl-n2u1-1', 'la lección se prepara al abrirla y se abre con sus pasos')
            check([e['t'] for e in les['ejercicios']] == ['mc', 'oir', 'orden', 'decir'] and les['ejercicios'][1]['ok'] == 1, 'validación: fuera ejercicios rotos, «oir» corregido: ' + str([e['t'] for e in les['ejercicios']]))
            check([v[0] for v in les['vocab']] == ['nigdy', 'kartka', 'parasol'], 'validación: sin tarjetas repetidas del curso')
            check(les['bloques'][1]['filas'][1] == ['potem', ''] and les['bloques'][1]['audio'] == [0] and len(les['bloques']) == 3, 'validación: tabla arreglada, bloque desconocido fuera')
            await shot('17_nivel2_leccion_movil')
            await pg.goto(URL + '#lectura/pl-n2u1-r1'); await pg.wait_for_timeout(1800)
            rd = (await doc('pl-niveles'))['u']['n2u1']['lecturas'][0]
            check(rd and 'pracowałem' in rd['glosa'], 'lectura: las palabras sin glosa se piden aparte y se guardan')
            check(await pg.locator('.reading').count() == 1, 'la lectura generada se abre con la glosa')
            exp = await pg.evaluate("Object.keys(Store.exportData().data)")
            check('pl-niveles' in exp, 'la copia de seguridad incluye pl-niveles')
            await pg.goto(URL + '#aprender'); await pg.wait_for_timeout(300)
            await click('[data-act="courses"]'); await click('.course-row[data-course-set="la"]')
            await click('[data-act="nivel"][data-n="2"]'); await click('[data-act="abrir-nivel"][data-n="2"]')
            await click('[data-act="unit"][data-u="n2u1"]'); await click('[data-act="gen-plan"][data-u="n2u1"]', 900)
            await click('[data-act="gen-item"]', 1500)
            lat = (await doc('la-niveles'))['u']['n2u1']['lecciones'][0]
            check('decir' not in [e['t'] for e in lat['ejercicios']], 'latín (sin reconocimiento de voz): sin ejercicios «decir»')
            await click('[data-act="courses"]'); await click('.course-row[data-course-set="pl"]')
            # ---------- Progreso ----------
            print('· progreso')
            await pg.wait_for_timeout(600); await pg.reload(); await pg.wait_for_timeout(900)
            await click('nav.tabs [data-go="progreso"]')
            t = await text()
            check(all(k in t.lower() for k in ('%', 'consolidadas', 'minutos al día', 'aciertos', 'errores recientes')), 'progreso: nivel, palabras, aciertos, minutos y errores')
            print('progreso tras recargar:', t[:260])
            await shot('18_progreso_movil', full=True)
            # ---------- Modo oscuro (móvil) ----------
            await pg.emulate_media(color_scheme='dark')
            for name, route in [('20_oscuro_hoy_movil', '#hoy'), ('21_oscuro_ruta_movil', '#aprender'), ('22_oscuro_progreso_movil', '#progreso')]:
                await pg.goto(URL + route); await pg.wait_for_timeout(350); await shot(name)
            await pg.goto(URL + '#leccion/pl1-5/practica'); await pg.wait_for_timeout(400)
            await answer({}, wrong_first=True); await shot('23_oscuro_practica_movil')
            await pg.goto(URL + '#repasar'); await pg.wait_for_timeout(300)
            if await pg.locator('[data-act="flip"]').count(): await click('[data-act="flip"]')
            await shot('24_oscuro_tarjetas_movil')
            await pg.emulate_media(color_scheme='light')
            # ---------- Pantalla grande (Fold abierta) ----------
            await pg.set_viewport_size({'width': 884, 'height': 1104}); await pg.wait_for_timeout(300)
            for name, route in [('30_hoy_fold', '#hoy'), ('31_ruta_fold', '#aprender'), ('32_leccion_fold', '#leccion/pl1-6'), ('34_practicar_fold', '#practicar'), ('36_progreso_fold', '#progreso')]:
                await pg.goto(URL + route); await pg.wait_for_timeout(400); await shot(name)
            await pg.goto(URL + '#leccion/pl1-6/practica'); await pg.wait_for_timeout(400)
            await answer({}); await shot('33_practica_fold')
            # la columna lateral fija de «Ver todo» tiene su propio scroll: tampoco se mueve
            await pg.goto(URL + '#leccion/pl1-7/todo'); await pg.wait_for_timeout(400)
            side = pg.locator('.col-side')
            await side.evaluate('e => { e.scrollTop = e.scrollHeight; }'); await pg.wait_for_timeout(150)
            s0 = await side.evaluate('e => Math.round(e.scrollTop)')
            target = pg.locator('.col-side .ex .opt').last
            box = await target.bounding_box()
            await pg.mouse.click(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2); await pg.wait_for_timeout(350)
            s1 = await side.evaluate('e => Math.round(e.scrollTop)')
            check(s0 > 0 and s0 == s1 and await pg.locator('.col-side .exres').count() >= 1, f'el panel lateral conserva su scroll al contestar ({s0} → {s1})')
            await pg.goto(URL + '#lectura/la1-r5'); await pg.wait_for_timeout(400)
            await click('.reading .w >> nth=6'); await shot('35_lectura_fold')
            await pg.goto(URL + '#chat'); await pg.wait_for_timeout(300)
            await shot('37_chat_fold')
            await pg.goto(URL + '#ajustes'); await pg.wait_for_timeout(300)
            await shot('38_ajustes_fold', full=True)
            await pg.emulate_media(color_scheme='dark')
            for name, route in [('40_oscuro_hoy_fold', '#hoy'), ('41_oscuro_leccion_fold', '#leccion/pl1-6/aprende'), ('42_oscuro_progreso_fold', '#progreso')]:
                await pg.goto(URL + route); await pg.wait_for_timeout(400); await shot(name)
            await pg.emulate_media(color_scheme='light')
            # sin conexión
            sw = await pg.evaluate("navigator.serviceWorker.ready.then(r => !!r.active)")
            await ctx.set_offline(True); await pg.reload(); await pg.wait_for_timeout(800)
            print('service worker:', sw, '· sin conexión:', (await text())[:70])
            await ctx.set_offline(False)
            # llamadas a la API
            h = CALLS[0]['headers'] if CALLS else {}
            print('API llamadas:', len(CALLS), '· cabecera navegador:', h.get('anthropic-dangerous-direct-browser-access'), '· clave:', h.get('x-api-key'), '· modelo:', CALLS[1]['body'].get('model') if len(CALLS) > 1 else None, '· effort:', CALLS[1]['body'].get('output_config') if len(CALLS) > 1 else None)
            gen = [c['body'] for c in CALLS if 'LECCIÓN COMPLETA' in json.dumps(c['body'], ensure_ascii=False)]
            check(bool(gen) and gen[0].get('output_config') == {'effort': 'medium'} and gen[0].get('max_tokens') == 16000, 'generador: modelo principal, effort medium, 16000 tokens')
            # ---------- Fold plegado con Chrome en «Sitio de escritorio»: 980 px de página en una pantalla de 412 ----------
            dk = await b.new_context(viewport={'width': 980, 'height': 2178}, screen={'width': 412, 'height': 915}, has_touch=True, device_scale_factor=1)
            await dk.add_init_script(STUB)
            dp = await dk.new_page()
            dp.on('pageerror', lambda e: errors.append('pageerror (escritorio): ' + str(e)))
            await dp.goto(URL + '#hoy'); await dp.wait_for_timeout(700)
            info = await dp.evaluate("({zoom: document.documentElement.style.zoom, wide: document.documentElement.classList.contains('wide'), tabs: getComputedStyle(document.querySelector('nav.tabs')).display})")
            print('modo escritorio plegado:', info)
            await dp.screenshot(path=f'{SHOTS}/50_hoy_plegado_escritorio.png')
            await dp.goto(URL + '#leccion/pl2-1/todo'); await dp.wait_for_timeout(500)
            await no_jump(dp.locator('.ex').nth(3).locator('.opt, .chip, [data-act="ex-reveal"]').first, 'ampliada («Sitio de escritorio»)', dp)
            await dp.goto(URL + '#aprender'); await dp.wait_for_timeout(300)
            await dp.evaluate('() => window.scrollTo(0, 400)'); await dp.wait_for_timeout(100)
            await dp.locator('[data-go="leccion"] >> visible=true').first.click(); await dp.wait_for_timeout(400)
            check(await sy(dp) == 0, 'ampliada: cambiar de ruta vuelve arriba')
            await dp.screenshot(path=f'{SHOTS}/51_leccion_plegado_escritorio.png')
            # semanas nuevas: una lección y una lectura de cada idioma
            for route in ['#leccion/pl8-2', '#lectura/pl7-r2', '#leccion/la7-7', '#lectura/la8-r1']:
                await pg.goto(URL + route); await pg.wait_for_timeout(450)
                print('ruta', route, '→', (await text())[:100])
            # ---------- Plan express de Nochebuena: perfil nuevo, el día 1 del plan ----------
            print('· plan express')
            xc = await b.new_context(viewport={'width': 412, 'height': 915}, device_scale_factor=2, permissions=['microphone'])
            await xc.add_init_script(STUB)
            await xc.clock.install(time=datetime.datetime(2026, 12, 5, 10, 0, 0)); await xc.clock.resume()
            puts = []
            async def gh(route, request):
                if request.method == 'PUT':
                    body = json.loads(request.post_data)
                    puts.append({'url': request.url, 'auth': request.headers.get('authorization', ''), 'raw': request.post_data,
                                 'json': json.loads(base64.b64decode(body['content']).decode('utf-8'))})
                    await route.fulfill(status=201, headers={'content-type': 'application/json', 'access-control-allow-origin': '*'}, body=json.dumps({'content': {'sha': 'abc%d' % len(puts)}}))
                else:
                    await route.fulfill(status=404, headers={'access-control-allow-origin': '*'}, body='{}')
            await xc.route('https://api.github.com/repos/**', gh)
            xp = await xc.new_page()
            xp.on('pageerror', lambda e: errors.append('pageerror (plan): ' + str(e)))
            xp.on('console', lambda m: errors.append('console.' + m.type + ' (plan): ' + m.text) if m.type in ('error', 'warning') else None)
            async def xtext(sel='main'): return (await xp.locator(sel).first.inner_text()).replace('\n', ' | ')
            async def xclick(sel, wait=160): await xp.locator(f'{sel} >> visible=true').first.click(); await xp.wait_for_timeout(wait)
            async def xdoc(k): return await xp.evaluate(f"() => JSON.parse(JSON.stringify(Store.doc('{k}')))")
            await xp.goto(URL + '?prueba#hoy'); await xp.wait_for_timeout(900)
            hero = await xtext('.hero')
            check(await xp.locator('.hoy-col.xp').count() == 1 and await xp.locator('.hoy-col').count() == 1, 'plan: Hoy enseña solo el polaco, con el plan')
            check('día 1 de 20' in hero.lower() and 'faltan 19 días' in hero.lower(), 'plan: «día 1 de 20» y los días que faltan')
            check(await xp.locator('.xp-steps i').count() == 20 and await xp.locator('.xp-steps i.now').count() == 1, 'plan: una rayita por día, la de hoy marcada')
            check('Empezar el día 1' in await xtext('.xp-intro'), 'plan: la presentación lleva a la lección del día 1')
            await xp.screenshot(path=f'{SHOTS}/60_plan_hoy_movil.png')
            await xclick('.xp-intro [data-act="plan-ok"]:not([data-quedar])', 400)
            check('leccion/plx-1' in xp.url and await xp.locator('.stepper').count() == 1, 'plan: «Empezar» abre la lección del día 1 (' + xp.url.split('#')[1] + ')')
            check(await xp.locator('.paso .pron').count() > 0, 'plan: cómo suena, debajo de las frases de la lección')
            tg = [(await x.inner_text()).replace('\n', ' ') for x in await xp.locator('.paso table .glosas').all()]
            check(len(tg) >= 2 and any('día' in g for g in tg), 'plan: palabra a palabra también en la tabla de la lección (%d; p. ej. «%s»)' % (len(tg), tg[0] if tg else ''))
            await xp.screenshot(path=f'{SHOTS}/61_plan_leccion_movil.png')
            await xclick('#main-act', 300)
            nv, nvp = await xp.locator('.vcard').count(), await xp.locator('.vcard .vp').count()
            vp0 = (await xp.locator('.vcard .vp').first.inner_text()).strip() if nvp else ''
            check(nv > 0 and nv == nvp and any(ch.isupper() for ch in vp0), f'plan: cada tarjeta con su pronunciación ({nvp}/{nv}, p. ej. «{vp0}»)')
            vg = await xp.evaluate("() => [...document.querySelectorAll('.vcard')].map(v => [v.querySelector('.vt').textContent.trim().split(/\\s+/).length, v.querySelector('.glosas') ? v.querySelector('.glosas').innerText.replace(/\\n/g, ' ') : ''])")
            vm = [g for n, g in vg if n > 1]
            check(vm and all(vm) and not any(g for n, g in vg if n == 1) and any('gracias' in g and 'mucho' in g for g in vm),
                  'plan: palabra a palabra debajo de cada frase de la tarjeta (%d de %d; p. ej. «%s»)' % (sum(1 for g in vm if g), len(vm), next((g for g in vm if 'gracias' in g), '')))
            await xp.screenshot(path=f'{SHOTS}/62_plan_vocab_movil.png')
            await xclick('#main-act', 300)
            # play_all y answer contestan en `pg`: el tiempo de esta lección, en la página del plan. El primero, mal; en el
            # primer «Dilo», «No lo sé»: enseña cómo se dice y lo vuelve a poner al final. Lo que sale bien enseña la frase.
            pg_main, pg = pg, xp
            mem, seen, n2, ns, oks, okf, okg = {}, [], 0, None, 0, 0, 0
            while n2 < 80 and await xp.locator('.player .item').count():
                key = await xp.evaluate(KEY_JS); seen.append(key)
                if ns is None and await xp.locator('.player .item .big-es').count() and await xp.locator('[data-act="ex-skip"]').count():
                    await xclick('[data-act="ex-skip"]', 250)
                    ns = {'key': key, 'fb': await xtext('.actbar .fb'), 'gl': await xp.locator('.actbar .fb .glosas .gl').count(), 'skip': await xp.locator('.actbar.skip').count()}
                    mem[key] = (await xp.locator('.actbar .fb-ans .t').first.inner_text()).strip()
                    await xp.screenshot(path=f'{SHOTS}/61b_plan_nolose_movil.png')
                else:
                    await answer(mem, n2 == 0)
                    if await xp.locator('.actbar.ok').count():
                        oks += 1; okf += await xp.locator('.actbar .fb .fb-ans').count() > 0
                        if await xp.locator('.actbar .fb .glosas').count():
                            okg += 1
                            if okg == 1: await xp.screenshot(path=f'{SHOTS}/61c_plan_bien_movil.png')
                n2 += 1
                if await xp.locator('#main-act[data-act="ex-next"]').count(): await click('#main-act', 120)
            pg = pg_main
            check(ns and ns['skip'] and 'Así se dice' in ns['fb'] and 'Te lo vuelvo a poner al final' in ns['fb'] and ns['gl'] >= 2 and seen.count(ns['key']) == 2,
                  'plan: «No lo sé» enseña cómo se dice, palabra a palabra, y lo vuelve a poner al final (%s)' % (ns or {}).get('fb', '')[:110])
            check(oks >= 4 and okf == oks and okg >= 2, f'plan: lo que sale bien enseña la frase en polaco ({okf} de {oks}) y palabra a palabra ({okg})')
            check(await xp.locator('.resumen').count() == 1 and 'plx-1' in (await xdoc('pl'))['lec'], f'plan: la lección del día 1 se termina y queda hecha ({n2} ejercicios)')
            nmal, rs = await xp.locator('.resumen .costo li').count(), await xtext('.resumen')
            check('Lo que te ha costado' in rs and nmal >= 1 and 'Dobry wieczór' in await xtext('.resumen .costo') and await xp.locator('.resumen .costo .glosas').count() >= 1,
                  f'plan: el resumen enseña lo que te ha costado, con la frase, cómo suena y palabra a palabra ({nmal})')
            ma = (await xp.locator('#main-act').inner_text()).strip()
            check(await xp.locator('#main-act[data-act="lesson-rep"]').count() == 1 and ma.startswith('Repasar') and await xp.locator('.actbar [data-go="leccion"][data-param="plx-2"]').count() == 1,
                  f'plan: después de la lección, lo primero es repasar lo que costó; la siguiente, al lado («{ma}»)')
            await xp.screenshot(path=f'{SHOTS}/61d_plan_resumen_movil.png', full_page=True)
            await xclick('#main-act', 400)
            check(xp.url.endswith('#leccion/plx-1/repaso') and await xp.locator('.player .item').count() == 1 and await xp.locator('.stepper').count() == 1,
                  'plan: «Repasar» vuelve a poner lo que costó (' + xp.url.split('#')[1] + ')')
            pg_main, pg = pg, xp
            nr = await play_all(mem)
            pg = pg_main
            rs = await xtext('.resumen') if await xp.locator('.resumen').count() else ''
            check(xp.url.endswith('#leccion/plx-1/resumen') and 'Ya lo has repasado' in rs and nr >= nmal and await xp.locator('#main-act[data-param="plx-2"]').count() == 1
                  and await xp.locator('.resumen [data-act="lesson-rep"]').count() == 1,
                  f'plan: después del repaso, el resumen dice cómo fue y lo primero es la siguiente lección ({nr} ejercicios; {rs[rs.find("Ya lo"):][:60]})')
            await xp.goto(URL + '?prueba#hoy'); await xp.wait_for_timeout(500)
            check(await xp.locator('.xp-steps i.ok').count() == 1 and await xp.locator('.tasks .task.done').count() >= 1, 'plan: en Hoy, el día 1 hecho')
            bh = [(await x.inner_text()).replace('\n', ' ') for x in await xp.locator('.xp-bh').all()]
            noche = await xp.locator('.xp-bh').nth(2).evaluate("h => h.nextElementSibling.innerText")
            check(len(bh) == 3 and bh[0].lower().startswith('por la mañana') and bh[2].endswith('/30 min') and 'Responder a la familia' in noche and 'Hablar a tu ritmo' in noche
                  and await xp.locator('.task-go[data-go="responder"] .task-min').inner_text() == '0/15 min' and await xp.locator('.task-go[data-go="ritmo"] .task-min').inner_text() == '0/15 min'
                  and 'Conversación' not in noche,
                  'plan: Hoy en tres ratos; sin clave de Claude, la noche es «Responder a la familia» y «Hablar a tu ritmo» (%s)' % ' | '.join(bh))
            await xp.screenshot(path=f'{SHOTS}/60b_plan_ratos_movil.png', full_page=True)
            await xp.goto(URL + '?prueba#grabar'); await xp.wait_for_timeout(400)
            check('Mam na imię' in await xtext(), 'plan: «Repite y grábate» empieza por el reto de la semana')
            check(await xp.locator('.grabar-frase .pron').count() == 1 and await xp.locator('.grabar-frase .glosas .gl').count() >= 8,
                  'plan: «Repite y grábate», con cómo suena y palabra a palabra (%d palabras)' % await xp.locator('.grabar-frase .glosas .gl').count())
            await xp.screenshot(path=f'{SHOTS}/63b_plan_grabar_movil.png')
            # lo que oye el micro, frase a frase: «Comprobar pronunciación» lo apunta con su nota
            await xp.evaluate("window.__stt = 'Dobry wieczór mam na imię'"); await xclick('[data-act="rec-check"]', 400)
            hp = [h for h in (await xdoc('pl')).get('hist', []) if h.get('ty') == 'pron']
            check(len(hp) == 1 and hp[0].get('s') == 'grabar' and isinstance(hp[0].get('p'), int) and 0 < hp[0]['p'] < 60 and hp[0].get('x') == 'Dobry wieczór mam na imię'
                  and hp[0].get('a', '').startswith('Dobry wieczór! Mam na imię') and hp[0].get('q', '').startswith('Tu presentación'),
                  'plan: «Comprobar pronunciación» apunta lo que oyó, con su nota (%s)' % json.dumps(hp[-1:], ensure_ascii=False)[:200])
            await xp.goto(URL + '?prueba#escucha'); await xp.wait_for_timeout(300)
            check('Esta semana:' in await xtext() and await xp.locator('[data-act="log-esc"][data-m="10"]').count() == 1, 'plan: la escucha nativa dice qué escuchar esta semana y se apunta de 10 en 10')
            await xp.goto(URL + '?prueba#repasar'); await xp.wait_for_timeout(400)
            check(await xp.locator('.flash .flash-pron').count() == 1, 'plan: la tarjeta enseña cómo suena')
            await xp.screenshot(path=f'{SHOTS}/63_plan_tarjeta_movil.png')
            await xclick('[data-act="flip"]', 250); await xclick('[data-act="grade"][data-g="2"]', 200)
            ht = [h for h in (await xdoc('pl')).get('hist', []) if h.get('ty') == 'tarjeta']
            check(bool(ht) and 300 <= (ht[-1].get('ms') or 0) < 120000, 'plan: la tarjeta apunta lo que tardaste en darle la vuelta (%s ms)' % (ht[-1].get('ms') if ht else None))
            await xp.goto(URL + '?prueba#drill'); await xp.wait_for_timeout(400)
            check(await xp.locator('#dpron').count() == 1, 'plan: escuchar y repetir con la pronunciación')
            await xp.locator('[data-set="escucharme"]').check(); await xp.wait_for_timeout(150)
            como, bl0, ns0 = await xtext('.drill-como'), await xp.locator('#dt.blur').count(), await xp.locator('#dsteps li').count()
            await xp.evaluate("window.__stt = 'Dzień dobry'")
            await xclick('[data-act="drill-toggle"]', 1500)
            paso = await xp.evaluate("() => [...document.querySelectorAll('#dsteps li')].findIndex(li => li.classList.contains('on'))")
            bl1 = await xp.locator('#dt.blur').count() + await xp.locator('#des.blur').count()
            await xp.screenshot(path=f'{SHOTS}/63c_plan_audio_movil.png')
            await xclick('[data-act="drill-toggle"]', 200)
            check(como.startswith('Así va: oyes una frase en español') and 'el micro te dice qué te ha oído' in como and ns0 == 4 and bl0 == 1
                  and paso >= 2 and bl1 == 0 and await xp.locator('#dt.blur').count() == 0 and await xp.locator('#dsteps li.on').count() == 0,
                  'plan: Audio para hablar dice cómo va y en qué paso estás, y enseña la frase después de tu turno (paso %d)' % paso)
            await xp.evaluate("location.hash = '#hablar'"); await xp.wait_for_timeout(250)
            await xp.evaluate("location.hash = '#drill'"); await xp.wait_for_timeout(350)
            check(await xp.locator('#dt.blur').count() == 1 and await xp.locator('#dsteps li.on').count() == 0,
                  'plan: al volver a Audio para hablar, la frase vuelve a estar tapada')
            await xclick('[data-act="drill-mode"][data-m="entender"]', 200)
            await xp.screenshot(path=f'{SHOTS}/63d_plan_audio_entender_movil.png')
            como2 = await xtext('.drill-como')
            check('dices en voz alta qué significa' in como2 and 'el micro no te escucha' in como2 and await xp.locator('#dt.blur').count() == 1 and await xp.locator('#des.blur').count() == 1,
                  'plan: en «Polaco → español» dice que el micro no escucha y no enseña la respuesta antes de tiempo')
            await xclick('[data-act="drill-mode"][data-m="producir"]', 200)
            hd = [h for h in (await xdoc('pl')).get('hist', []) if h.get('ty') == 'drill']
            check(len(hd) >= 1 and hd[0].get('s') == 'audio' and hd[0].get('m') == 'voz' and isinstance(hd[0].get('p'), int) and hd[0].get('a') and hd[0].get('k', '').startswith('frase:'),
                  'plan: Audio para hablar apunta lo que te oyó, frase a frase (%s)' % json.dumps(hd[:1], ensure_ascii=False)[:200])
            prn = (await xdoc('pl')).get('pron') or {}
            check(len(prn) >= 3 and all(v.get('n', 0) >= 1 and v.get('d') == '2026-12-05' for v in prn.values()), 'plan: la nota de cada frase se guarda (%d frases)' % len(prn))
            # ---------- Hablar a tu ritmo y Responder a la familia, con las lecciones de los días 2 a 9 hechas (un rato) ----------
            await xp.evaluate("async () => { const l = Store.doc('pl').lec; for (let d = 2; d <= 9; d++) l['plx-' + d] = '2026-12-05'; Store.mark('pl'); await Store.flush(); }")
            await xp.goto(URL + '?prueba#hablar'); await xp.wait_for_timeout(300)
            hub = await xtext()
            check(0 <= hub.find('Hablar a tu ritmo') < hub.find('Responder a la familia') < hub.find('Audio para hablar'), 'plan: Hablar empieza por lo que va a tu ritmo (Hablar a tu ritmo, Responder a la familia)')
            await xclick('[data-go="ritmo"]', 400)
            pal, rp_ok, dud_r = [], False, []
            for n in range(3):
                await xclick('[data-act="ex-pista"]', 150)
                pista = (await xtext('.pista')) if await xp.locator('.pista').count() else ''
                pal.append(len(pista.split()))
                if n == 1:
                    await xclick('[data-act="ex-skip"]', 250)
                else:
                    # el micro no le ha entendido: no decide él; ve lo que oyó y la respuesta, y dice si le ha salido
                    await xp.evaluate("window.__stt = 'zzz'"); await xclick('#main-act', 420)
                    dud_r.append('No te he entendido del todo' in await xtext() and await xp.locator('[data-act="ex-yo"][data-ok="0"]').count() == 1)
                    await xclick('[data-act="ex-yo"][data-ok="0"]', 300)
                ans = (await xtext('.fb-ans .t')).strip() if await xp.locator('.fb-ans .t').count() else ''
                check(pista and '_' in pista and ans and pista[0] == ans[0] and len(pista.split()) == len(ans.split()), f'Hablar a tu ritmo: la pista son las primeras letras ({pista} → {ans})')
                if n == 0:
                    await xp.evaluate(f'window.__stt = {json.dumps(ans)}'); await xclick('[data-act="ex-rep"]', 420)
                    rp_ok = '¡Bien dicho!' in (await xtext('.heard.rp') if await xp.locator('.heard.rp').count() else '')
                    await xp.screenshot(path=f'{SHOTS}/63e_plan_hablar_ritmo_movil.png')
                await xclick('#main-act[data-act="ex-next"]', 200)
            check(pal == sorted(pal), f'Hablar a tu ritmo: de lo corto a lo largo ({pal} palabras)')
            check(dud_r == [True, True], 'Hablar a tu ritmo: si el micro no te entiende, ves lo que oyó y dices tú si te ha salido («No me salía»)')
            hh = (await xdoc('pl')).get('hist', [])
            hr = [h for h in hh if h.get('s') == 'hablar']
            check(rp_ok and any(h.get('ty') == 'pron' for h in hr) and sum(1 for h in hr if h.get('ty') == 'decir' and h.get('pi') == 1) == 3 and any(h.get('ns') for h in hr),
                  'Hablar a tu ritmo: «Repetirla» y la pista se apuntan (%d intentos)' % len(hr))
            # sin prisa: si te paras a medias, te sigue escuchando y lo junta, y lo que repites o corriges no cuenta. Con pista,
            # no cuenta como sabido: no avanza, vuelve sin pista y queda en Tus errores
            cur4 = "() => { const it = GlossaPrueba.plyActual(); return it ? { x: it.x || '', k: it.k || '', t: it.t } : null; }"
            it4 = await xp.evaluate(cur4)
            for n in range(10):
                if not it4 or (it4.get('t') == 'decir' and len((it4.get('x') or '').split()) >= 2): break
                await xclick('[data-act="ex-skip"]', 220); await xclick('#main-act[data-act="ex-next"]', 220)
                it4 = await xp.evaluate(cur4)
            ws = ((it4 or {}).get('x') or '').split()
            if it4 and it4.get('t') == 'decir' and len(ws) >= 2:
                cnt0 = await xtext('.ply-top .num')
                await xclick('[data-act="ex-pista"]', 150)
                await xp.evaluate("window.__sttMs = 700")
                await xp.evaluate(f"window.__stt = {json.dumps([ws[0], ws[0] + ' ' + ' '.join(ws[1:])])}")
                await xclick('#main-act', 250)
                listo = await xp.locator('#main-act[data-act="ex-listo"]').count() == 1 and 'Te escucho sin prisa' in await xtext()
                await xp.screenshot(path=f'{SHOTS}/63f_dilo_sin_prisa_movil.png')
                await xp.wait_for_timeout(1900)
                await xp.evaluate("window.__sttMs = 0")
                t4 = await xtext()
                fal = (await xdoc('pl')).get('fallos', {})
                await xp.screenshot(path=f'{SHOTS}/63g_dilo_pista_corregido_movil.png')
                check(listo, 'Dilo: mientras te escucha, «Listo», y te dice que te espera')
                check('¡Bien dicho!' in t4 and 'No cuenta lo que repetiste' in t4, 'Dilo: si te paras a medias, lo junta, y lo que repites no cuenta (%s)' % t4[:200])
                check('Con pista no cuenta como sabido' in t4 and (fal.get(it4['k']) or {}).get('pi') == 1 and (await xtext('.ply-top .num')) == cnt0,
                      'Dilo: con pista no cuenta: no avanza, vuelve sin pista y queda en Tus errores (%s)' % json.dumps(fal.get(it4['k']), ensure_ascii=False))
                await xclick('#main-act[data-act="ex-next"]', 200)
            else:
                check(False, 'Dilo: no hay frase de dos palabras para probar el micro sin prisa (%s)' % it4)
            # Responder a la familia, guiado: de oído (el texto, plegado) eliges qué te dicen; después eliges qué contestar y
            # lo dices o lo escribes, con la corrección palabra a palabra
            await xp.goto(URL + '?prueba#responder'); await xp.wait_for_timeout(500)
            q0 = await xp.locator('.player .item .listen .say').first.get_attribute('data-say') if await xp.locator('.player .item .listen .say').count() else ''
            check(await xp.locator('.ct-intro').count() == 1 and re.search(r'te (pregunta|dice)$', (await xtext('.item .itype')).strip().lower()) and q0 and not await xp.locator('.item .ver-t').is_visible(),
                  'Responder a la familia: quién te lo dice, de oído y sin el texto a la vista (%s)' % q0)
            await xclick('.item .ver-texto > summary', 150)
            check(await xp.locator('.item .ver-t').is_visible() and await xp.locator('.item .ver-texto .glosas .gl').count() >= 2, 'Responder a la familia: «Ver el texto» lo despliega, con palabra a palabra')
            async def resp_de(q): return await xp.evaluate("t => CONTENT.pl.express.responder.preguntas.find(p => p.q[0] === t)", q)
            pq = await resp_de(q0)
            await xp.locator('.player .opt', has_text=pq['q'][1]).first.click(); await xp.wait_for_timeout(250)
            check(await xp.locator('.actbar.ok').count() == 1, 'Responder a la familia: eliges qué te han dicho')
            await xclick('#main-act[data-act="ex-next"]', 300)
            check((await xtext('.item .itype')).strip().lower() == 'contesta' and not await xp.locator('.item .ver-t').is_visible(), 'Responder a la familia: después, contestar (lo que te dicen, plegado)')
            if await xp.locator('[data-act="ct-elige"]').count():
                check(await xp.locator('#main-act[aria-disabled="true"]').count() == 1, 'Responder a la familia: primero eliges en español qué contestar')
                await xclick('[data-act="ct-elige"][data-j="0"]', 250)
            await xp.evaluate("window.__stt = 'Dziękuję bardzo'"); await xclick('#main-act', 450)
            dud = await xtext('.actbar') if await xp.locator('.actbar').count() else ''
            check('Lo he dicho bien' in dud and 'Te he oído: «Dziękuję bardzo»' in dud and await xp.locator('.actbar .cws .cw').count() >= 1,
                  'Responder a la familia: si el micro no te entiende, ves lo que oyó palabra a palabra y decides tú (%s)' % dud[:120])
            r0 = (await xtext('.actbar .fb-ans .t')).strip()
            await xp.evaluate(f'window.__stt = {json.dumps(r0)}'); await xclick('.actbar [data-act="ex-say"]', 450)
            check(await xp.locator('.actbar.ok').count() == 1, 'Responder a la familia: «Otra vez» y te sale (%s)' % r0)
            await xclick('[data-act="ex-rep"]', 450)
            check('¡Bien dicho!' in (await xtext('.heard.rp') if await xp.locator('.heard.rp').count() else ''), 'Responder a la familia: «Repetirla» dice cómo te ha salido')
            await xp.screenshot(path=f'{SHOTS}/63f_plan_responder_movil.png', full_page=True)
            await xclick('#main-act[data-act="ex-next"]', 300)
            # la siguiente: «No lo sé»; la otra, por escrito
            hecho_ns = hecho_esc = volver = False
            for _ in range(60):   # una ronda son 6 preguntas, con lo que vuelve: según cuáles salgan, más de 30 pasos
                if await xp.locator('.resumen').count(): break
                if await xp.locator('[data-act="ct-elige"]').count(): await xclick('[data-act="ct-elige"][data-j="0"]', 200); continue
                if await xp.locator('.player .opt').count(): await xclick('.player .opt >> nth=0', 200)
                elif volver and await xp.locator('[data-act="ex-mode"]').count():
                    await xclick('[data-act="ex-mode"]', 200); volver = False; continue   # otra vez a hablar
                elif not hecho_ns:
                    await xclick('[data-act="ex-skip"]', 250); hecho_ns = True
                    check('Así se dice' in await xtext('.actbar') and 'al final' in await xtext('.actbar'), 'Responder a la familia: «No lo sé» enseña cómo contestar y vuelve al final')
                elif not hecho_esc:
                    await xclick('[data-act="ex-mode"]', 200)
                    await xp.fill('input[data-typed]', 'Dziękuję'); await xclick('#main-act[data-act="ex-write"]', 300)
                    check('Has escrito: «Dziękuję»' in await xtext('.actbar'), 'Responder a la familia: también por escrito, con la corrección')
                    await xclick('#main-act[data-act="ex-next"]', 250); hecho_esc = volver = True; continue
                else: await xclick('[data-act="ex-skip"]', 200)
                await xclick('#main-act[data-act="ex-next"]', 220)
            check(await xp.locator('.resumen').count() == 1 and 'Tu chuleta' in await xtext('.resumen') and await xp.locator('.resumen .costo li').count() >= 4 and re.search(r'^\d+ de \d+$', (await xtext('.resumen .score')).strip()),
                  'Responder a la familia: al acabar, tu chuleta (%s)' % (await xtext('.resumen .done-card') if await xp.locator('.resumen').count() else ''))
            await xp.screenshot(path=f'{SHOTS}/63g_plan_responder_chuleta_movil.png', full_page=True)
            hf = [h for h in (await xdoc('pl')).get('hist', []) if h.get('s') == 'contesta']
            check(any(h.get('ty') == 'entender' for h in hf) and any(h.get('ty') == 'resp' and h.get('m') == 'escrito' and 'p' not in h for h in hf) and any(h.get('ty') == 'resp' and h.get('m') == 'voz' and isinstance(h.get('p'), int) for h in hf)
                  and any(h.get('ty') == 'pron' for h in hf) and any(h.get('ty') == 'resp' and h.get('ns') for h in hf) and (await xdoc('perfil'))['ajustes'].get('escribir') is False,
                  'Responder a la familia: lo que entiendes, lo que contestas y lo que repites se apuntan (%d)' % len(hf))
            # ---------- Leer: las lecturas del plan, desde Practicar y desde Hoy (con los días 1 a 9 hechos: 8 por delante) ----------
            await xp.goto(URL + '?prueba#practicar'); await xp.wait_for_timeout(300)
            leer = await xtext('.leer-card') if await xp.locator('.leer-card').count() else ''
            check('Wiadomość' in leer and 'del día 3 del plan' in leer, 'Practicar: «Leer» propone la lectura del plan que toca (%s)' % leer[:140])
            await xclick('.leer-card [data-go="lectura"]', 400)
            check('lectura/plx-r1' in xp.url and 'lectura del plan · día 3' in (await xtext()).lower() and await xp.locator('.reading .w').count() >= 25,
                  'Leer: abre la lectura del plan, con cada palabra para tocar (%s)' % xp.url.split('#')[-1])
            await xclick('.reading .w >> nth=1', 250)
            ws = await xtext('.word-sheet') if await xp.locator('.word-sheet').count() else ''
            check('cariño' in ws, 'Leer: tocar una palabra dice qué significa (kochanie → %s)' % ws[:60])
            await xclick('h1.page', 200)
            check(await xp.locator('.ex .opt').count() >= 9, 'Leer: con sus tres preguntas de comprensión')
            await xp.screenshot(path=f'{SHOTS}/63h_plan_lectura_movil.png', full_page=True)
            await xclick('[data-act="reading-done"]', 300)
            fin = re.sub(r'\s*\|\s*', ' ', await xtext('.endbar')) if await xp.locator('.endbar').count() else ''   # el botón es flex: sus partes salen en líneas
            check(((await xdoc('pl')).get('lee') or {}).get('plx-r1') and 'Siguiente: Pierwsza rozmowa' in fin, 'Leer: al terminarla, la siguiente del plan (%s)' % fin[:100])
            await xp.goto(URL + '?prueba#hoy'); await xp.wait_for_timeout(300)
            mas = re.sub(r'\s*\|\s*', ' ', await xtext('.xp-mas')) if await xp.locator('.xp-mas').count() else ''
            check('8 lecciones por delante' in mas and 'Hablar a tu ritmo' in mas and 'Leer: Pierwsza rozmowa' in mas and 'mejor repasar, hablar y leer que adelantar' in await xtext(),
                  'Hoy: si vas por delante, hablar y leer en vez de adelantar (%s)' % mas[:160])
            await xp.screenshot(path=f'{SHOTS}/63i_plan_hoy_por_delante_movil.png', full_page=True)
            check('Piezas' in mas, 'Hoy: si vas por delante, también las piezas')
            # ---------- Piezas: Practicar › Piezas, sus fichas y su ejercicio; las piezas en el palabra a palabra ----------
            await xp.goto(URL + '?prueba#practicar'); await xp.wait_for_timeout(300)
            pzc = re.sub(r'\s*\|\s*', ' ', await xtext('.piezas-card')) if await xp.locator('.piezas-card').count() else ''
            check('14 fichas' in pzc, 'Practicar: la tarjeta de Piezas (%s)' % pzc[:120])
            await xclick('.piezas-card [data-go="piezas"]', 350)
            nfi, s0 = await xp.locator('.ficha').count(), (await xp.locator('.ficha > summary').first.inner_text()) if await xp.locator('.ficha').count() else ''
            check('#piezas' in xp.url and nfi == 14 and 'Lo que va delante' in s0 and await xp.locator('.ficha > summary:has-text("día 17")').count() == 2,
                  'Piezas: las fichas, primero las de lo último que has visto y al final las que aún no (%d, %s)' % (nfi, s0[:60]))
            await xclick('.ficha[data-key="pz-w-z-do"] > summary', 250)
            check(await xp.locator('.ficha[data-key="pz-w-z-do"][open] .ficha-filas li').count() == 5 and await xp.locator('.ficha[data-key="pz-w-z-do"] .say').count() == 5,
                  'Piezas: una ficha se abre con sus ejemplos, cada uno con su audio')
            await xp.screenshot(path=f'{SHOTS}/65_piezas_movil.png', full_page=True)
            await xclick('.ficha[data-key="pz-w-z-do"] [data-act="ses-new"]', 400)
            check('#piezasej' in xp.url and (await xtext('.player .itype')).strip().lower() == 'piezas' and '0/5' in await xtext('.ply-top'),
                  'Piezas: «Practicar esta» hace sus 5 preguntas (%s)' % xp.url.split('#')[-1])
            await xclick('.opt[data-act="ex-pick"]:not([data-j="0"])', 300)
            fb = await xtext('.fb')
            f_pz = [k for k, v in ((await xdoc('pl')).get('fallos') or {}).items() if k.startswith('pz:w-z-do#') and v.get('t') == 'piezas']
            check('No es eso' in fb and await xp.locator('.fb .fb-nota').count() == 1 and len(f_pz) == 1,
                  'Piezas: al fallar, la explicación, y queda en Tus errores (%s)' % fb[:120])
            await xclick('#main-act', 250)
            porque = gp = abierto = False
            for _ in range(10):
                if await xp.locator('.resumen').count(): break
                await xclick('.opt[data-act="ex-pick"][data-j="0"]', 300)
                if await xp.locator('.fb .porque li').count() and not porque:
                    porque = True
                    abierto = await xp.locator('.fb details.porque[open]').count() == 1
                    gp = await xp.locator('.fb .glosas .gp').count() > 0 and '·' in await xtext('.fb .glosas')
                    await xp.screenshot(path=f'{SHOTS}/65b_piezas_como_se_forma_movil.png', full_page=True)
                    await xclick('.fb details.porque > summary', 250)
                    cerrado = (await xdoc('perfil'))['ajustes'].get('porque') is False
                    await xclick('.fb details.porque > summary', 250)
                    check(cerrado and (await xdoc('perfil'))['ajustes'].get('porque') is True, 'Piezas: «Cómo se forma» recuerda si lo dejas plegado o abierto')
                await xclick('#main-act', 250)
            check(porque and abierto and gp, 'Piezas: al contestar, las piezas en el palabra a palabra y «Cómo se forma» abierto')
            check(await xp.locator('.resumen').count() == 1 and '4 de 5' in await xtext('.resumen .score'), 'Piezas: al acabar, 4 de 5 a la primera')
            hz = [h for h in (await xdoc('pl')).get('hist', []) if h.get('ty') == 'piezas' and h.get('s') == 'piezas']
            check(len(hz) >= 6 and all(h.get('k', '').startswith('pz:w-z-do#') for h in hz), 'Piezas: cada respuesta se apunta (%d)' % len(hz))
            # lo fallado vuelve en Tus errores (con solo ese fallo, es lo primero)
            fallos0 = (await xdoc('pl')).get('fallos') or {}
            await xp.evaluate("async (k) => { const d = Store.doc('pl'); d.fallos = { [k]: d.fallos[k] }; Store.mark('pl'); await Store.flush(); }", f_pz[0])
            await xp.goto(URL + '?prueba#practicar'); await xp.wait_for_timeout(300)
            await xclick('[data-act="ses-new"][data-kind="errores"]', 400)
            check('#errores' in xp.url and (await xtext('.player .itype')).strip().lower() == 'piezas', 'Piezas: lo fallado vuelve en Tus errores')
            await xp.evaluate("async (f) => { const d = Store.doc('pl'); d.fallos = f; Store.mark('pl'); await Store.flush(); }", fallos0)
            # el palabra a palabra con las piezas, y Ajustes para quitarlas
            await xp.goto(URL + '?prueba#leccion/plx-3/todo'); await xp.wait_for_timeout(400)
            gps = [t.strip() for t in await xp.locator('.vocab .glosas .gp').all_inner_texts()]
            check('Jest·em' in gps and 'prep.' in gps and 'Mieszka·m' in gps, 'Piezas: debajo del palabra a palabra, las piezas y el tipo (%s)' % ', '.join(x for x in gps if x)[:120])
            await xp.screenshot(path=f'{SHOTS}/65c_piezas_palabra_a_palabra_movil.png', full_page=True)
            await xp.goto(URL + '?prueba#ajustes'); await xp.wait_for_timeout(300)
            await xp.locator('input[data-set="piezas"]').first.uncheck(); await xp.wait_for_timeout(200)
            await xp.goto(URL + '?prueba#leccion/plx-3/todo'); await xp.wait_for_timeout(400)
            check(await xp.locator('.vocab .glosas .gl').count() > 0 and await xp.locator('.glosas .gp').count() == 0 and (await xdoc('perfil'))['ajustes'].get('piezas') is False,
                  'Piezas: se quitan en Ajustes')
            await xp.goto(URL + '?prueba#ajustes'); await xp.wait_for_timeout(300)
            await xp.locator('input[data-set="piezas"]').first.check(); await xp.wait_for_timeout(200)
            await xp.goto(URL + '?prueba#aprender'); await xp.wait_for_timeout(300)
            if not await xp.locator('.unit[data-u="n0u1"] .unit-body').count(): await xclick('.unit-head[data-u="n0u1"]', 250)
            apr = await xtext('.unit[data-u="n0u1"]') if await xp.locator('.unit[data-u="n0u1"]').count() else ''
            check(0 <= apr.find('Presentarte en 30 segundos') < apr.find('Wiadomość') < apr.find('Reaccionar') and '2 lecturas' in apr,
                  'Aprender: cada lectura del plan va detrás de la lección de su día (%s)' % apr[:160])
            await xp.evaluate("async () => { delete Store.doc('pl').lee['plx-r1']; Store.mark('pl'); await Store.flush(); }")
            await xp.evaluate("async () => { const l = Store.doc('pl').lec; for (let d = 2; d <= 9; d++) delete l['plx-' + d]; Store.mark('pl'); await Store.flush(); }")
            await xp.goto(URL + '?prueba#progreso'); await xp.wait_for_timeout(400)
            check('Control de la semana 1 del plan' in await xtext(), 'plan: Progreso enseña el control de la semana del plan')
            await xp.locator('[data-act="ctrl"][data-w="x1"]').first.check(); await xp.wait_for_timeout(200)
            check(((await xdoc('pl'))['ctrl'].get('x1') or [False])[0] is True, 'plan: el control se guarda en su semana (x1)')
            await xp.screenshot(path=f'{SHOTS}/64_plan_progreso_movil.png', full_page=True)
            for route in ['#leccion/plx-12/todo', '#leccion/plx-20', '#aprender', '#pareja']:
                await xp.goto(URL + '?prueba' + route); await xp.wait_for_timeout(400)
                print('  ruta', route, '→', (await xtext())[:90])
            await xp.screenshot(path=f'{SHOTS}/65_plan_pareja_movil.png')
            # subir: nombres y claves puestos; los dos ficheros, sin ellos
            await xp.goto(URL + '?prueba#ajustes'); await xp.wait_for_timeout(400)
            for sel, val in [('#f-nombre', 'Álvaro'), ('#f-ella', 'Ania'), ('#f-familia', 'Ewa: su madre\nMarek: su padre'), ('#f-key', 'sk-ant-prueba')]:
                await xp.fill(sel, val); await xp.locator(sel).dispatch_event('change'); await xp.wait_for_timeout(120)
            await xp.fill('[data-set="kairos.token"]', 'ghp_prueba'); await xp.locator('[data-set="kairos.token"]').dispatch_event('change'); await xp.wait_for_timeout(200)
            await xclick('[data-act="kairos-subir"]', 1200)
            # poner el token ya sube una vez; «Subir ahora» vuelve a subir
            rutas = sorted(set(x['url'].split('/contents/')[1] for x in puts))
            check(rutas == ['perfil/aprendizaje.json', 'perfil/expediente.json'] and all(x['auth'] == 'Bearer ghp_prueba' for x in puts), 'plan: se suben los dos ficheros (%s; %d subidas)' % (', '.join(rutas), len(puts)))
            ap = next((x for x in puts if x['url'].endswith('aprendizaje.json')), None)
            if ap:
                j, raw = ap['json'], json.dumps(ap['json'], ensure_ascii=False)
                pl = j['idiomas'].get('pl', {})
                check(j.get('formato') == 'glossa-aprendizaje' and (j.get('plan') or {}).get('dia') == 1 and (j.get('plan') or {}).get('hechas') == 1
                      and (j.get('plan') or {}).get('idioma') == 'pl' and (j.get('plan') or {}).get('titulo') == 'Plan Nochebuena', 'aprendizaje.json: formato y plan (día 1, 1 hecha, de qué idioma)')
                check(any(l['id'] == 'plx-1' and re.fullmatch(r'\d+/\d+', l.get('repaso') or '') for l in pl.get('lecciones', {}).get('hechas', [])) and len(pl.get('intentos', [])) >= 5, f"aprendizaje.json: lecciones hechas e intentos ({len(pl.get('intentos', []))})")
                its, prs = pl.get('intentos', []), pl.get('pronunciacion', [])
                check(any(i.get('segundos') for i in its if i.get('donde') == 'leccion') and any(i.get('segundos') for i in its if i.get('tipo') == 'tarjeta')
                      and any(isinstance(i.get('parecido'), int) for i in its if i.get('tipo') == 'dilo' and i.get('como') == 'voz')
                      and {'dilo de oído', 'pronuncia', 'responde', 'entender'} <= {i.get('tipo') for i in its} and all(i.get('pregunta') for i in its if i.get('donde') == 'leccion')
                      and any(i.get('pista') is True and i.get('donde') == 'hablar' for i in its) and any(i.get('tipo') == 'responde' and i.get('donde') == 'contesta' for i in its),
                      'aprendizaje.json: intentos con su pregunta, lo que tardaste y lo que oyó el micro')
                check(len(prs) >= 3 and all(isinstance(x.get('media'), int) and x.get('frase') for x in prs) and prs == sorted(prs, key=lambda x: x['media']),
                      'aprendizaje.json: la pronunciación de cada frase, de la peor a la mejor (%s)' % ' · '.join(f"{x['frase'][:24]} {x['media']}" for x in prs[:4]))
                check(any(i.get('noLoSe') is True and i.get('ok') is False and not i.get('dijiste') for i in its) and (j.get('ajustes') or {}).get('palabraAPalabra') is True,
                      'aprendizaje.json: «No lo sé» queda en los intentos, y dice si va el palabra a palabra')
                tj = pl.get('tarjetas') or {}
                lq = tj.get('loQueSabes') or {}
                check(set(lq) == {'salen', 'casi', 'cuestan', 'sinDecir'} and lq['salen'] + lq['casi'] + lq['cuestan'] == tj.get('vistas') and all(t.get('grupo') in ('sale', 'casi', 'cuesta') for t in tj.get('lista', [])),
                      'aprendizaje.json: Lo que sabes, con el grupo de cada tarjeta (%s)' % json.dumps(lq))
                bad = [w for w in ('ghp_prueba', 'sk-ant', 'Álvaro', 'Ania', 'Ewa', 'Marek') if w in raw]
                check(not bad, 'aprendizaje.json: sin claves, sin token y con los nombres tachados' + (' (se cuela: ' + ', '.join(bad) + ')' if bad else ''))
            ex = next((x for x in reversed(puts) if x['url'].endswith('expediente.json')), None)
            if ex:
                j = ex['json']; r = j.get('resumen') or {}; sg = r.get('siguiente') or {}; pd = (j.get('plan') or {}).get('dias') or []
                check(r.get('version') == 1 and r.get('unidad') == 'lecciones' and r.get('hechas') == 1 and r.get('total') == 20 and r.get('hoy') == 1
                      and sg.get('id') == 'plx-2' and sg.get('ruta') == '#leccion/plx-2' and sg.get('titulo', '').startswith('Día 2 · ')
                      and sg.get('donde') == 'Polaco · Plan Nochebuena', 'expediente.json: el «Te toca» de Kairós (%s)' % json.dumps(sg, ensure_ascii=False))
                check(len(pd) == 20 and pd[0]['fecha'] == '2026-12-05' and pd[0]['hecha'] == '2026-12-05' and pd[19]['fecha'] == '2026-12-24'
                      and pd[19]['hecha'] is None and pd[19]['min'] == 10 and pd[17]['min'] == 15, 'expediente.json: el plan día a día, con su fecha y lo hecho')
                pb, d1, d2 = (j.get('plan') or {}).get('bloques') or [], (pd[0] if pd else {}).get('bloques') or [], (pd[1] if len(pd) > 1 else {}).get('bloques') or []
                check([x.get('id') for x in pb] == ['manana', 'dia', 'noche'] and sum(x.get('min', 0) for x in pb) == 75 and [x.get('id') for x in d1] == ['manana', 'dia', 'noche']
                      and [x.get('id') for x in (pd[19].get('bloques') or [])] == ['manana', 'dia'] and 'Conocer a sus padres' in d1[2].get('que', '')
                      and d1[0].get('que', '').startswith('Saludar y dar las gracias (lección de 15 min)') and all(isinstance(x.get('listo'), bool) and isinstance(x.get('hecho'), int) for x in d1)
                      and d2[0].get('hecho') == 0 and d2[0].get('listo') is False,
                      'expediente.json: los tres ratos de cada día, con lo que toca y lo hecho (%s)' % json.dumps(d1, ensure_ascii=False)[:160])
                check(len(pb) == 3 and (j.get('plan') or {}).get('idioma') == 'Polaco' and pb[0].get('rutina') == 'Lección y tarjetas de polaco' and pb[0].get('hora') == '9:45'
                      and pb[1].get('rutina') == 'Escuchar polaco' and 'hora' not in pb[1] and pb[2].get('hora') == '21:30' and pb[2].get('detalle', '').startswith('responder a la familia'),
                      'expediente.json: cada rato dice cómo se llama su rutina y a qué hora va, para «Tu plan de estudio» de Kairós')
            if ap:
                pbl = (ap['json'].get('plan') or {}).get('bloques') or []
                check([x.get('id') for x in pbl] == ['manana', 'dia', 'noche'] and all(isinstance(x.get('hoy'), int) for x in pbl)
                      and [x.get('act') for x in pbl] == [['lec', 'rep'], ['aud', 'esc'], ['con', 'res', 'rit', 'hab', 'par']] and [x.get('listo') for x in pbl] == [20, 15, 25]
                      and pbl[1].get('que') == 'Escuchar' and pbl[2].get('titulo') == 'Por la noche',
                      'aprendizaje.json: cada rato, con lo que cuenta en él, cuándo está hecho y los minutos de hoy')
                check((ap['json'].get('ajustes') or {}).get('conClaveDeClaude') is True, 'aprendizaje.json: dice que la clave de Claude está puesta, sin la clave')
                check((ap['json'].get('ajustes') or {}).get('escucharme') is True and (ap['json'].get('ajustes') or {}).get('microDisponible') is True, 'aprendizaje.json: dice si el micro puede oírte (escucharme, microDisponible)')
            st = await xtext('.settings') if await xp.locator('.settings').count() else await xtext()
            check('Kairós: subido' in st and 'Claude: subido' in st, 'Ajustes: estado de los dos ficheros')
            # con la clave, la noche trae la conversación con la escena de la semana
            await xp.goto(URL + '?prueba#hoy'); await xp.wait_for_timeout(400)
            await xclick('.task-go[data-go="chat"]', 400)
            check('chat/padres' in xp.url and await xp.locator('.chip.on[data-s="padres"]').count() == 1, 'plan: con clave, «Conversación» abre la escena de la semana (Conocer a sus padres)')
            await xp.goto(URL + '?prueba#ajustes'); await xp.wait_for_timeout(300)
            await xp.locator('[data-set="pron"]').uncheck(); await xp.wait_for_timeout(200)
            await xp.locator('[data-set="palabras"]').uncheck(); await xp.wait_for_timeout(200)
            await xp.goto(URL + '?prueba#leccion/plx-2/vocab'); await xp.wait_for_timeout(400)
            check(await xp.locator('.vcard').count() > 0 and await xp.locator('.vcard .vp').count() == 0, 'plan: la pronunciación se puede quitar')
            check(await xp.locator('.vcard').count() > 0 and await xp.locator('.glosas').count() == 0 and (await xdoc('perfil'))['ajustes'].get('palabras') is False, 'plan: el palabra a palabra se puede quitar')
            await xp.goto(URL + '?prueba#ajustes'); await xp.wait_for_timeout(300)
            await xp.locator('[data-set="pron"]').check(); await xp.wait_for_timeout(150)
            await xp.locator('[data-set="palabras"]').check(); await xp.wait_for_timeout(150)
            # cuatro días después, con solo el día 1 hecho: va retrasado
            await xc.clock.set_system_time(datetime.datetime(2026, 12, 8, 10, 0, 0))
            await xp.goto(URL + '?prueba#hoy'); await xp.wait_for_timeout(300); await xp.reload(); await xp.wait_for_timeout(800)
            t4 = await xtext()
            check('día 4 de 20' in t4.lower() and 'por detrás' in t4, 'plan: el día 4 avisa del retraso')
            await xp.emulate_media(color_scheme='dark'); await xp.screenshot(path=f'{SHOTS}/66_plan_oscuro_hoy_movil.png'); await xp.emulate_media(color_scheme='light')
            await xp.set_viewport_size({'width': 884, 'height': 1104}); await xp.wait_for_timeout(300)
            await xp.screenshot(path=f'{SHOTS}/67_plan_hoy_fold.png')
            await xp.goto(URL + '?prueba#leccion/plx-2/vocab'); await xp.wait_for_timeout(400); await xp.screenshot(path=f'{SHOTS}/68_plan_vocab_fold.png')
            await xp.set_viewport_size({'width': 412, 'height': 915})
            # ---------- Los últimos días (el 21, con las lecciones del plan hechas): el ensayo de la cena, lo primero ----------
            await xc.clock.set_system_time(datetime.datetime(2026, 12, 21, 10, 0, 0))
            await xp.evaluate("async () => { const l = Store.doc('pl').lec; for (let d = 1; d <= 20; d++) l['plx-' + d] = '2026-12-20'; Store.mark('pl'); await Store.flush(); }")
            await xp.goto(URL + '?prueba#hoy'); await xp.wait_for_timeout(300); await xp.reload(); await xp.wait_for_timeout(800)
            eh = re.sub(r'\s*\|\s*', ' ', await xtext('.ensayo-hoy')) if await xp.locator('.ensayo-hoy').count() else ''
            tk = [await t.get_attribute('data-go') for t in await xp.locator('.task-go').all()]
            check('Ensayo de la cena' in eh and 'Responder a la familia' in eh and 'ya no te hacen falta' in eh, 'Hoy, los últimos días: primero el ensayo de la cena y responder (%s)' % eh[:160])
            check('ensayo' in tk and 'ritmo' not in tk and await xp.locator('.task-go[data-go="leccion"][data-param="plx-20"]').count() == 1,
                  'Hoy, los últimos días: por la noche, el ensayo; «Lección del día», la chuleta (%s)' % tk)
            await xp.screenshot(path=f'{SHOTS}/66b_plan_hoy_ultimos_dias_movil.png', full_page=True)
            await xp.goto(URL + '?prueba#hablar'); await xp.wait_for_timeout(300)
            check(await xp.locator('.menu .menu-item').first.get_attribute('data-go') == 'ensayo', 'Hablar: el ensayo de la cena, lo primero mientras va el plan')
            await xclick('[data-go="ensayo"]', 450)
            it5 = await xp.evaluate("() => GlossaPrueba.plyActual()")
            e0 = await xp.evaluate("() => CONTENT.pl.express.ensayo.momentos[0]")
            check(it5 and it5.get('x') == e0['frases'][0][0] and (await xtext('.item .itype')).strip().lower() == e0['que'].lower() and (await xtext('.item .momento')).strip() == e0['frases'][0][2] and e0['frases'][0][1] in await xtext('.item'),
                  'Ensayo: la noche en orden, con el momento y lo que quieres decir (%s)' % json.dumps(it5, ensure_ascii=False)[:160])
            await xp.screenshot(path=f'{SHOTS}/63j_ensayo_movil.png')
            await xp.evaluate(f"window.__stt = {json.dumps(it5['x'])}"); await xclick('#main-act', 500)
            check('¡Bien dicho!' in await xtext('.actbar'), 'Ensayo: lo dices y te corrige')
            await xclick('#main-act[data-act="ex-next"]', 250)
            it6 = await xp.evaluate("() => GlossaPrueba.plyActual()")
            await xclick('[data-act="ex-skip"]', 250)
            check('enseguida' in await xtext('.actbar'), 'Ensayo: lo que no sale te lo vuelve a poner enseguida')
            await xclick('#main-act[data-act="ex-next"]', 250)
            vuelve = False
            for n in range(5):
                itn = await xp.evaluate("() => GlossaPrueba.plyActual()")
                if not itn: break
                if itn.get('x') == it6.get('x'): vuelve = True; break
                await xp.evaluate(f"window.__stt = {json.dumps(itn.get('x'))}"); await xclick('#main-act', 450)
                if await xp.locator('#main-act[data-act="ex-next"]').count(): await xclick('#main-act[data-act="ex-next"]', 220)
            hn = [h for h in (await xdoc('pl')).get('hist', []) if h.get('s') == 'ensayo']
            check(vuelve and len(hn) >= 3 and any(h.get('ns') for h in hn) and ((await xdoc('pl')).get('fallos', {}).get(it6['k']) or {}).get('ns') == 1,
                  'Ensayo: lo que no sale vuelve a las pocas frases, y todo se apunta (%d intentos)' % len(hn))
            await xp.goto(URL + '?prueba#drill'); await xp.wait_for_timeout(400)
            check((await xp.locator('#dt').inner_text()).strip() == e0['frases'][0][0], 'Audio para hablar, los últimos días: empieza por la noche en orden')
            await xp.goto(URL + '?prueba#ajustes'); await xp.wait_for_timeout(300)
            await xp.locator('[data-set="plan.on"]').uncheck(); await xp.wait_for_timeout(200)
            await xp.goto(URL + '?prueba#hoy'); await xp.wait_for_timeout(400)
            check(await xp.locator('.hoy-col.xp').count() == 0 and ((await xdoc('perfil'))['plan'].get('pl-nochebuena') or {}).get('off') is True, 'plan: se apaga en Ajustes y Hoy vuelve a ser el de siempre')
            await xc.close()
            # ---------- Un plan de otro idioma: el mismo motor y, donde el plan no dice nada, lo general ----------
            # Un plan de griego de dos días, de prueba, pegado al final de courses/grc.js (en Glossa aún no hay ninguno).
            # En este perfil el griego no se ha empezado: el plan lo empieza.
            print('· plan de otro idioma')
            gc = await b.new_context(viewport={'width': 412, 'height': 915}, service_workers='block')
            await gc.add_init_script(STUB)
            await gc.clock.install(time=datetime.datetime(2027, 2, 1, 10, 0, 0)); await gc.clock.resume()
            PLAN_GRC = ("window.CONTENT.grc.express = { id: 'grc-prueba', titulo: 'Plan de prueba', lema: 'Dos días', desde: '2027-02-01', hasta: '2027-02-02', dias: 2, minutos: 30,"
                        " bloques: [{ id: 'manana', titulo: 'Por la mañana', que: 'Lección y tarjetas', min: 20, listo: 15, act: ['lec', 'rep'], tareas: [['lec', 'Lección del día', 15, 'leccion'], ['rep', 'Tarjetas', 5, 'repasar']] },"
                        " { id: 'noche', titulo: 'Por la noche', que: 'Hablar', min: 10, listo: 10, act: ['con', 'hab'], rutina: 'Hablar griego', hora: '21:00', tareas: [['con', 'Conversación', 10, 'chat']] }],"
                        " semanas: [{ n: 1, titulo: 'Saludar', dias: [1, 2], escena: 'filosofia', hablar: 'Saluda y preséntate.', meta: 'Saludar sin mirar.', controles: ['Saludo sin mirar'],"
                        " lecciones: [{ id: 'grcx-1', dia: 1, titulo: 'Saludar', min: 15, intro: 'Hola.', bloques: [], vocab: [['χαῖρε', 'hola']], ejercicios: [] },"
                        " { id: 'grcx-2', dia: 2, titulo: 'Despedirse', min: 15, intro: 'Adiós.', bloques: [], vocab: [['ἔρρωσο', 'adiós']], ejercicios: [] }] }] };")
            async def con_plan(route):
                r = await route.fetch(); await route.fulfill(response=r, body=(await r.text()) + '\n' + PLAN_GRC)
            await gc.route('**/courses/grc.js', con_plan)
            gputs = []
            async def ggh(route, request):
                if request.method == 'PUT':
                    body = json.loads(request.post_data)
                    gputs.append({'url': request.url, 'json': json.loads(base64.b64decode(body['content']).decode('utf-8'))})
                    await route.fulfill(status=201, headers={'content-type': 'application/json', 'access-control-allow-origin': '*'}, body=json.dumps({'content': {'sha': 'g%d' % len(gputs)}}))
                else:
                    await route.fulfill(status=404, headers={'access-control-allow-origin': '*'}, body='{}')
            await gc.route('https://api.github.com/repos/**', ggh)
            gp = await gc.new_page()
            gp.on('pageerror', lambda e: errors.append('pageerror (plan de otro idioma): ' + str(e)))
            # (sin service worker, para que la ruta de prueba sirva courses/grc.js; el aviso de que está bloqueado no es un error)
            gp.on('console', lambda m: errors.append('console.' + m.type + ' (plan de otro idioma): ' + m.text) if m.type in ('error', 'warning') and 'Service Worker registration blocked' not in m.text else None)
            async def gtext(sel='main'): return (await gp.locator(sel).first.inner_text()).replace('\n', ' | ')
            await gp.goto(URL + '?prueba#hoy'); await gp.wait_for_timeout(900)
            gh0 = (await gtext('.hero')).lower()
            check(await gp.locator('.hoy-col.xp[data-course="grc"]').count() == 1 and await gp.locator('.hoy-col').count() == 1 and 'griego antiguo · plan de prueba · día 1 de 2' in gh0
                  and 'falta 1 día para acabar el plan' in gh0, 'otro idioma: Hoy enseña su plan, con lo general donde el plan no dice nada (%s)' % gh0[:120])
            gi = await gtext('.xp-intro')
            check('Tu plan de griego antiguo.' in gi and 'polaco, latín e italiano siguen donde los dejaste' in gi and 'Empezar el día 1' in gi, 'otro idioma: la presentación, con lo general (%s)' % gi[:160])
            gbh = [(await x.inner_text()).replace('\n', ' ') for x in await gp.locator('.xp-bh').all()]
            gn = await gp.locator('.xp-bh').nth(1).evaluate("h => h.nextElementSibling.innerText") if len(gbh) > 1 else ''
            check(len(gbh) == 2 and 'Repite y grábate' in gn and 'Conversación' not in gn, 'otro idioma: sus dos ratos; sin clave, la conversación es «Repite y grábate» (%s)' % ' | '.join(gbh))
            await gp.screenshot(path=f'{SHOTS}/69_plan_otro_idioma_hoy.png', full_page=True)
            await gp.goto(URL + '?prueba#ajustes'); await gp.wait_for_timeout(400)
            ga = await gtext('.settings')
            check('Plan de prueba' in ga and 'Hoy solo enseña griego antiguo' in ga and await gp.locator('[data-set="plan.on"]:checked').count() == 1, 'otro idioma: Ajustes enseña su plan, encendido')
            await gp.fill('[data-set="kairos.token"]', 'ghp_prueba'); await gp.locator('[data-set="kairos.token"]').dispatch_event('change'); await gp.wait_for_timeout(200)
            await gp.locator('[data-act="kairos-subir"] >> visible=true').first.click(); await gp.wait_for_timeout(1200)
            gx = next((x for x in reversed(gputs) if x['url'].endswith('expediente.json')), None)
            gpl = (gx['json'].get('plan') or {}) if gx else {}
            gsig = ((gx['json'].get('resumen') or {}).get('siguiente') or {}) if gx else {}
            gdias, gbl = gpl.get('dias') or [], gpl.get('bloques') or []
            check(gpl.get('idioma') == 'Griego antiguo' and gpl.get('id') == 'grc-prueba' and [x.get('id') for x in gbl] == ['manana', 'noche'] and gbl[1].get('rutina') == 'Hablar griego'
                  and gbl[1].get('hora') == '21:00' and 'rutina' not in gbl[0] and len(gdias) == 2 and [x.get('id') for x in gdias[1].get('bloques') or []] == ['manana', 'noche']
                  and gdias[0]['bloques'][1].get('que') == 'Repite y grábate: las frases de estos días' and gsig.get('id') == 'grcx-1' and gsig.get('donde') == 'Griego antiguo · Plan de prueba',
                  'otro idioma: Kairós recibe su plan, con sus ratos y el «Te toca» (%s)' % json.dumps(gpl, ensure_ascii=False)[:200])
            gap = next((x for x in reversed(gputs) if x['url'].endswith('aprendizaje.json')), None)
            gpi = (gap['json'].get('plan') or {}) if gap else {}
            check(gpi.get('idioma') == 'grc' and gpi.get('nombre') == 'Griego antiguo' and gpi.get('titulo') == 'Plan de prueba' and gpi.get('activo') is True
                  and [(x.get('id'), x.get('act'), x.get('listo')) for x in gpi.get('bloques') or []] == [('manana', ['lec', 'rep'], 15), ('noche', ['con', 'hab'], 10)],
                  'otro idioma: lo que sube para Claude dice qué plan va (%s)' % json.dumps(gpi, ensure_ascii=False)[:160])
            await gp.goto(URL + '?prueba#ajustes'); await gp.wait_for_timeout(300)
            await gp.locator('[data-set="plan.on"]').uncheck(); await gp.wait_for_timeout(200)
            await gp.goto(URL + '?prueba#hoy'); await gp.wait_for_timeout(400)
            check(await gp.locator('.hoy-col.xp').count() == 0 and (await gp.evaluate("() => JSON.parse(JSON.stringify(Store.doc('perfil').plan))")).get('grc-prueba', {}).get('off') is True,
                  'otro idioma: se apaga en Ajustes, en lo suyo')
            await gc.close()
            await b.close()
    finally:
        srv.terminate()
    errs = [e for e in errors if 'favicon' not in e]
    print('COMPROBACIONES FALLIDAS:', len(fails))
    for f in fails: print('  ', f)
    print('ERRORES:', len(errs) + len(fails))
    for e in errs[:20]: print('  ', e)
asyncio.run(main())
