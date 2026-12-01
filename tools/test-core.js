// Pruebas de la lógica pura: node tools/test-core.js
const C = require('../js/core.js');
let fails = 0;
const eq = (got, exp, msg) => { if (got !== exp) { fails++; console.log('FALLA', msg, '→', JSON.stringify(got), 'esperado', JSON.stringify(exp)); } };
// latín -> voz española
const lat = { 'Cicerō': 'kíkero', 'Sēneca': 'séneka', 'philosophia': 'filosófia', 'sapientia': 'sapiéntia', 'vīta': 'huíta', 'amīcus': 'amíkus', 'discipulus': 'diskípulus', 'magister': 'maguíster', 'cōgitō': 'kóguito', 'quaerit': 'cuáirit', 'Caesar': 'káisar', 'Iūlius': 'yúlius', 'populusque': 'populúscue', 'servus': 'sérwus', 'syllogismus': 'siloguísmus', 'quomodocunque': 'cuomodokúncue' };
for (const [k, v] of Object.entries(lat)) eq(C.latinWordToSpanish(k), v, 'latín ' + k);
// griego antiguo -> voz española (erasmiana). υ suelta = u (VOICE.md y COMMON2.md); con { upsilon: 'i' }, ψυχή = psijé.
const grc = {
  'λόγος': 'lógos', 'ψυχή': 'psujé', 'φιλοσοφία': 'filosofía', 'Σωκράτης': 'socrátes', 'ἀρετή': 'areté', 'ὁ ἄνθρωπος': 'jo ánzropos',
  'θεός': 'zeós', 'εὐδαιμονία': 'eudaimonía', 'οὐσία': 'usía', 'πάντα ῥεῖ': 'pánta rréi', 'γνῶθι σεαυτόν': 'gnózi seautón',
  // γ nasal y ante e/i; κ con ortografía española
  'ἄγγελος': 'ánguelos', 'ἀνάγκη': 'anánque', 'λόγχη': 'lónje', 'σφίγξ': 'sfínx', 'γένος': 'guénos', 'γίγνομαι': 'guígnomai',
  'κεφαλή': 'quefalé', 'κίνησις': 'quínesis', 'καί': 'cái', 'κόσμος': 'cósmos', 'κύκλος': 'cúclos',
  // espíritus, diptongos, iota suscrita, diéresis
  'ὁ': 'jo', 'ἡ': 'je', 'οἱ': 'joi', 'αἱ': 'jai', 'υἱός': 'juiós', 'οὗτος': 'jútos', 'ὑπό': 'jupó', 'εἶναι': 'éinai', 'νοῦς': 'nús',
  'τῷ λόγῳ': 'tó lógo', 'ψυχῇ': 'psujé', 'ᾄδω': 'ádo', 'Ἀχαΐα': 'ajaía', 'προϊέναι': 'proiénai',
  // consonantes, sin acento, dos acentos, mayúsculas, elisión, puntuación
  'ἄλλος': 'álos', 'Πύρρος': 'púrros', 'ῥήτωρ': 'rrétor', 'ζῷον': 'dsóon', 'ξένος': 'xénos', 'ἐν': 'en', 'εἰς': 'eis', 'οὐκ': 'uc',
  'ἄνθρωπός τις': 'ánzropos tis', 'ΛΟΓΟΣ': 'logos', 'ἀλλ’ ἐγώ': 'al egó', '῾Ο': 'jo',
  'τί ἐστιν;': 'tí estin?', 'τί ἐστιν;': 'tí estin?', 'ἀλλά· οὐ': 'alá, u'
};
for (const [k, v] of Object.entries(grc)) eq(C.greekToSpanish(k), v, 'griego ' + k);
eq(C.greekToSpanish('ψυχή', { upsilon: 'i' }), 'psijé', 'griego υ = i');
eq(C.greekToSpanish('γνῶθι σεαυτόν;'.normalize('NFC')), 'gnózi seautón?', 'griego NFC');
eq(C.greekToSpanish('Πλάτων (Platón)'), 'pláton (platón)', 'griego con texto latino');
// impresos antiguos
eq(C.modernizeLatin('ſecundùm quod conſiderant in eo diuerſos reſpectus'), 'secundum quod considerant in eo diversos respectus', 'antiguo 1');
eq(C.modernizeLatin('vt à primo, & ſimpliciori'), 'ut a primo, et simpliciori', 'antiguo 2');
eq(C.modernizeLatin('habitudinē partis ſyllogiſticæ, nō ſolùm'), 'habitudinem partis syllogisticae, non solum', 'antiguo 3');
eq(C.modernizeLatin('ſiuè per modum prædicati'), 'sive per modum praedicati', 'antiguo 4');
eq(C.modernizeLatin('vltimum elementum, vel'), 'ultimum elementum, vel', 'antiguo 5');
// claves de glosa
eq(C.foldKey('ſecundùm'), C.foldKey('secundum'), 'fold 1');
eq(C.foldKey('diuerſos'), C.foldKey('diversos'), 'fold 2');
eq(C.normKey('Sēnecae'), 'senecae', 'norm');
// comparación de pronunciación
eq(C.similarity('Dziękuję bardzo.', 'dziękuję bardzo'), 1, 'sim exacta');
const s1 = C.similarity('dziekuje bardzo', 'Dziękuję bardzo.'); if (!(s1 > 0.8 && s1 < 1)) { fails++; console.log('FALLA sim sin tildes', s1); }
const s2 = C.similarity('jestem w domu', 'Mam czas.'); if (!(s2 < 0.5)) { fails++; console.log('FALLA sim distinta', s2); }
eq(C.bestMatch(['mam czasu', 'mam czas'], 'Mam czas.').text, 'mam czas', 'mejor alternativa');
// JSON dentro de texto
eq(JSON.stringify(C.extractJSON('Aquí va:\n```json\n{"a": 1}\n```')), '{"a":1}', 'json fence');
eq(JSON.stringify(C.extractJSON('Claro. {"a": [1, 2]} Fin.')), '{"a":[1,2]}', 'json suelto');
eq(C.extractJSON('nada'), undefined, 'json ausente');
// fechas y repaso
eq(C.weekOf('2026-11-02', '2026-10-31'), 1, 'semana antes');
eq(C.weekOf('2026-11-02', '2026-12-24'), 8, 'semana Nochebuena');
eq(C.weekRange('2026-11-02', 5), '30 nov-6 dic', 'rango');
let st = C.schedule(null, 2, 100); eq(st[0], 101, 'srs 1'); st = C.schedule(st, 2, 101); eq(st[0], 104, 'srs 2'); st = C.schedule(st, 0, 104); eq(st[0], 104, 'srs fallo');
eq(C.dayLabel(C.dayNum('2026-11-02'), C.dayNum('2026-10-31')), 'lunes 2 nov', 'día');
console.log(fails ? fails + ' FALLOS' : 'core: todo bien');
// lo escrito en «Dilo»
eq(C.typedMatch('Dzień dobry', 'Dzień dobry!').exact, true, 'escrito exacto');
eq(C.typedMatch('dzien dobry', 'Dzień dobry!').folded, true, 'escrito sin tildes ni ł');
eq(C.typedMatch('Mam na imie', 'Mam na imię.').exact, false, 'escrito sin ogonek no es exacto');
eq(C.typedMatch('Ile kosztuje', 'Ile to kosztuje?').folded, false, 'escrito incompleto');
// entradas de diccionario
eq(JSON.stringify(C.dictForm('grc', 'κόσμος, -ου, ὁ').map(x => x[0])), '["κόσμος","-ου","ὁ"]', 'dict griego nombre');
eq(C.dictForm('grc', 'κόσμος, -ου, ὁ')[2][1], 'artículo: masculino', 'dict griego género');
eq(C.dictForm('grc', 'λύω, λύσω, ἔλυσα')[2][1], 'aoristo (pasado)', 'dict griego verbo');
eq(C.dictForm('grc', 'ἐμοί, μοι'), null, 'dict griego sin forma');
eq(C.dictForm('la', 'puer, puerī (m.)')[2][1], 'masculino', 'dict latín nombre');
eq(C.dictForm('la', 'dīcō, dīcere, dīxī, dictum')[1][1], 'infinitivo', 'dict latín verbo');
eq(C.dictForm('la', 'tolle, lege'), null, 'dict latín sin forma');
eq(C.dictForm('pl', 'dom, domu'), null, 'dict otro idioma');
// lo que se lee en voz alta
eq(C.spokenText('grc', 'κόσμος, -ου, ὁ'), 'ὁ κόσμος', 'voz: nombre griego con artículo');
eq(C.spokenText('grc', 'διδακτός, -ή, -όν'), 'διδακτός', 'voz: adjetivo griego');
eq(C.spokenText('grc', 'παύομαι + genitivo'), 'παύομαι', 'voz: sin «+ genitivo»');
eq(C.spokenText('grc', 'ἀνίσταμαι (aoristo ἀνέστην)'), 'ἀνίσταμαι, ἀνέστην', 'voz: sin palabras españolas');
eq(C.spokenText('la', 'contrā (+ acusativo)'), 'contrā', 'voz: latín sin nota');
eq(C.spokenText('la', 'puer, puerī (m.)'), 'puer, puerī', 'voz: latín sin género');
eq(C.spokenText('pl', 'kupować / kupić'), 'kupować, kupić', 'voz: barra = pausa');
eq(C.spokenText('pl', 'rozumieć (rozumiem, rozumiesz)'), 'rozumieć, rozumiem, rozumiesz', 'voz: paréntesis = pausa');
// suenan igual (con la voz de la app)
eq(C.sameSound('grc', 'δέ', 'δή'), true, 'suena igual: δέ δή');
eq(C.sameSound('grc', 'ἄρα', 'ἆρα'), true, 'suena igual: ἄρα ἆρα');
eq(C.sameSound('grc', 'εἶ', 'εἰ'), true, 'suena igual: monosílabo sin acento');
eq(C.sameSound('grc', 'νόμος', 'νομός'), false, 'no suena igual: cambia el acento');
eq(C.sameSound('pl', 'może', 'morze'), true, 'suena igual: może morze');
eq(C.sameSound('pl', 'czy', 'ci'), false, 'no suena igual: czy ci');
eq(C.sameSound('it', 'anno', 'hanno'), true, 'suena igual: anno hanno');
// significados que se solapan
eq(C.shareSense('justicia; juicio; castigo', 'justicia'), 'justicia', 'sentido compartido');
eq(C.shareSense('Sí, por favor.', 'Más despacio, por favor.'), '', 'frases distintas');
eq(C.shareSense('ir a pie (ahora)', 'ir a pie (habitualmente); andar'), '', 'el paréntesis distingue');
// los ratos de estudio, para Kairós: cada uno con su curso y su hora; seguidos de lo mismo se juntan
{
  const H = 3600000, base = Date.UTC(2026, 11, 1, 8, 0, 0), ahora = base + 4 * H;
  let r = C.addTramo([], { c: 'pl', k: 'lec', i: base, f: base + 180000, s: 180 }, ahora, 60);
  r = C.addTramo(r, { c: 'pl', k: 'lec', i: base + 195000, f: base + 375000, s: 180 }, ahora, 60);
  eq(r.length, 1, 'ratos: uno seguido del otro se juntan');
  eq(r[0].s, 360, 'ratos: juntos suman los segundos');
  eq(r[0].f, base + 375000, 'ratos: y acaban donde acaba el segundo');
  r = C.addTramo(r, { c: 'pl', k: 'tar', i: base + 380000, f: base + 560000, s: 180 }, ahora, 60);
  eq(r.length, 2, 'ratos: otra actividad es otro rato');
  r = C.addTramo(r, { c: 'la', k: 'tar', i: base + 565000, f: base + 745000, s: 180 }, ahora, 60);
  eq(r.length, 3, 'ratos: otro idioma es otro rato');
  r = C.addTramo(r, { c: 'la', k: 'tar', i: base + 2 * H, f: base + 2 * H + 60000, s: 60 }, ahora, 60);
  eq(r.length, 4, 'ratos: tras más de 30 s fuera, otro rato');
  eq(C.addTramo(r, { c: 'la', k: 'tar', i: base, f: base, s: 0 }, ahora, 60).length, 4, 'ratos: sin segundos no hay rato');
  eq(C.addTramo(r, { c: 'la', k: 'tar', i: base + 9000, f: base, s: 30 }, ahora, 60).length, 4, 'ratos: un fin antes del inicio no vale');
  eq(C.addTramo(r, null, ahora + 61 * 24 * H, 60).length, 0, 'ratos: lo de hace más de 60 días se suelta');
  const pay = C.kairosPayload({
    tramos: r, ahoraMs: ahora, dias: 60, version: '7', nombres: { pl: 'Polaco', la: 'Latín' },
    porCurso: { pl: { '2026-12-01': { lec: 360, tar: 180 }, '2026-01-01': { lec: 600 }, 'roto': { lec: 5 } }, la: { '2026-12-01': { tar: 0 } } }
  });
  eq(pay.app, 'Glossa', 'kairós: es de Glossa');
  eq(pay.tramos.length, 4, 'kairós: van los ratos');
  eq(pay.tramos[0].idioma + ' ' + pay.tramos[0].inicio + ' ' + pay.tramos[0].segundos, 'pl 2026-12-01T08:00:00.000Z 360', 'kairós: cada rato con su idioma, su hora y sus segundos');
  eq(JSON.stringify(pay.porDia), '{"pl":{"2026-12-01":540}}', 'kairós: los segundos de cada día, sin lo viejo ni lo roto ni los ceros');
  eq(pay.idiomas.pl, 'Polaco', 'kairós: el nombre de cada idioma');
  eq(pay.formato + ' ' + pay.version, 'glossa-perfil 1', 'kairós: el formato que reconoce Kairós');
  eq(Object.keys(pay).sort().join(','), 'app,exportado,formato,glossa,idiomas,porDia,tramos,version', 'kairós: nada más (ni tarjetas, ni errores, ni conversaciones)');
  eq(Buffer.from(C.base64Utf8('Dzień dobry · ἀρετή'), 'base64').toString('utf8'), 'Dzień dobry · ἀρετή', 'kairós: base64 en UTF-8');
}
console.log(fails ? fails + ' FALLOS' : 'ratos: todo bien');
process.exit(fails ? 1 : 0);
