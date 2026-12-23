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
// el polaco que oye el micro: cifras en letras (también días y horas), tildes, rz/ż, ó/u, ch/h
eq(C.bestMatch(['1'], 'jeden', 'pl').score, 1, 'micro: «1» es jeden');
eq(C.simOido('24 grudnia', 'dwudziestego czwartego grudnia', 'pl'), 1, 'micro: los días en cifras');
eq(C.simOido('o 6', 'O szóstej?', 'pl'), 1, 'micro: las horas en cifras');
eq(C.simOido('jest 2', 'Jest druga.', 'pl'), 1, 'micro: «jest druga»');
eq(C.simOido('żeka', 'rzeka', 'pl'), 1, 'micro: rz y ż suenan igual');
eq(C.simOido('dziekuje bardzo', 'Dziękuję bardzo.', 'pl'), 1, 'micro: sin tildes');
if (!(C.simOido('dziekuje bardzo', 'Dziękuję bardzo.') < 1)) { fails++; console.log('FALLA micro: sin idioma, las tildes cuentan'); }
eq(C.plFold('Chór już mówi'), 'hur juz muwi', 'plFold');
eq(C.plVariantes('sin cifras').length, 1, 'plVariantes: sin cifras, tal cual');
// palabra a palabra, lo que dijiste frente a la frase
{
  const A = (d, o, como) => C.alinear(d, o, 'pl', como).palabras.map(x => x.w + ':' + x.est + (x.est !== 'ok' && x.dijo ? '(' + x.dijo + ')' : '')).join(' ');
  eq(A('Ide na Krakow', 'Idę do Krakowa.', 'escrito'), 'Idę:ok do:mal(na) Krakowa:casi(Krakow)', 'escrito: se admite e por ę, no se ignora la terminación');
  const escrito = (d, o) => C.alinear(d, o, 'pl', 'escrito');
  const viaje = 'Dobrze, dziękuję. Jestem trochę zmęczony.';
  const parcial = escrito('dobrze dziekuje jestem troche smeczony', viaje);
  eq(parcial.palabras.filter(p => p.est === 'ok').length, 4, 'cuatro palabras acertadas aunque falten signos');
  eq(C.porPracticar(parcial).join(), 'zmęczony', 'repasar solo la palabra que cuesta');
  eq(C.porPracticar(escrito('Dobrze dziekuje jestem troche zmeczony', viaje)).length, 0, 'sin repaso por diacríticos');
  eq(C.porPracticar(escrito('Dobrze jestem zmeczony', viaje)).join(), 'dziękuję,trochę', 'dos omisiones');
  eq(C.porPracticar(escrito('Kawa', 'Kawa i herbata i sok')).join(), 'i,herbata,sok', 'sin duplicados');
  eq(C.porPracticar(escrito('Nie wiem', viaje)).length, 0, 'sin coincidencias, se repite la frase');
  eq(C.porPracticar(escrito('Ania przyjedzie mnie na po lotnisko', 'Ania przyjedzie po mnie na lotnisko.')).length, 0, 'el orden no es vocabulario');
  eq(A('zolty lodz', 'Żółty Łódź', 'escrito'), 'Żółty:ok Łódź:ok', 'teclado español');
  eq(A('idę', 'Idę', 'escrito'), 'Idę:ok', 'Unicode descompuesto');
  eq(escrito('może', 'morze').palabras[0].est === 'ok', false, 'rz y ż no son intercambiables al escribir');
  eq(C.alinear('citta', 'città', 'it', 'escrito').palabras[0].est, 'casi', 'el criterio italiano no cambia');
  eq(A('lece do krakowa', 'Lecę do Krakowa.', 'voz'), 'Lecę:ok do:ok Krakowa:ok', 'alinear: al hablar, las tildes las pone el micro');
  eq(A('pierwszy raz jem kapustę', 'Pierwszy raz jem karpia.', 'voz'), 'Pierwszy:ok raz:ok jem:ok karpia:mal(kapustę)', 'alinear: la palabra que falla');
  eq(A('', 'Gdzie jest przystanek?', 'voz'), 'Gdzie:falta jest:falta przystanek:falta', 'alinear: nada dicho');
  const r = C.alinear('Ania przyjedzie mnie na po lotnisko', 'Ania przyjedzie po mnie na lotnisko.', 'pl', 'escrito');
  eq(r.palabras[2].est + ' ' + r.sobran.join(' '), 'falta po', 'alinear: el orden, lo que falta y lo que sobra');
  eq(A('jestem z 24 grudnia', 'Jestem z dwudziestego czwartego grudnia.', 'voz'), 'Jestem:ok z:ok dwudziestego:ok czwartego:ok grudnia:ok', 'alinear: las cifras');
}
// al hablar uno se corrige: lo dicho de más (repetir, empezar una palabra y volver a decirla, dudar, volver a empezar la
// frase) no cuenta; vale el intento que mejor sale
{
  eq(C.simOido('gdzie gdzie jest dworzec', 'Gdzie jest dworzec?', 'pl'), 1, 'micro: una palabra repetida no cuenta');
  eq(C.simOido('wszystko było pyszny pyszne', 'Wszystko było pyszne!', 'pl'), 1, 'micro: si te corriges, vale lo último');
  eq(C.simOido('wszystko było wszystko było pyszne', 'Wszystko było pyszne!', 'pl'), 1, 'micro: si vuelves a empezar la frase');
  eq(C.simOido('yyy dziękuję', 'Dziękuję.', 'pl'), 1, 'micro: las muletillas no cuentan');
  eq(C.simOido('jedziemy jedziemy autobusem jedziemy autobusem', 'Jedziemy autobusem.', 'pl'), 1, 'micro: varias veces');
  const otra = C.simOido('dobranoc wszystkim', 'Gdzie jest dworzec?', 'pl');
  if (!(otra < 0.6)) { fails++; console.log('FALLA micro: otra frase sigue sin valer', otra); }
  eq(C.alinear('wszystko było pyszny pyszne', 'Wszystko było pyszne!', 'pl', 'voz').repes.join(' '), 'pyszny', 'alinear: lo que corriges, aparte');
  eq(C.alinear('Jedziemy jedziemy autobusem', 'Jedziemy autobusem.', 'pl', 'escrito').repes.length, 0, 'alinear: al escribir, lo de más sobra');
  eq([C.llegaAlFinal('gdzie', 'Gdzie jest dworzec?', 'pl'), C.llegaAlFinal('gdzie jest', 'Gdzie jest dworzec?', 'pl'), C.llegaAlFinal('gdzie jest dworca', 'Gdzie jest dworzec?', 'pl')].join(' '), 'false false true', 'micro: si te paras a medias, te sigue escuchando');
  // lo que se le escapa a un hispanohablante, explicado
  const N = (d, o) => C.notasPl(d, o, 'voz').join(' | ');
  if (!/de tú \(«chcesz»\)/.test(N('czy chcesz herbaty', 'Czy Pani chce herbaty?'))) { fails++; console.log('FALLA notas: tú y usted', N('czy chcesz herbaty', 'Czy Pani chce herbaty?')); }
  if (!/de tú/.test(N('mam coś dla ciebie', 'Mam coś dla Pana.'))) { fails++; console.log('FALLA notas: tú y usted (dla ciebie)'); }
  if (!/«Pani» y «Pan» son de usted/.test(N('a pan', 'A ty?'))) { fails++; console.log('FALLA notas: al revés'); }
  if (!/jechać/.test(N('idziemy samochodem', 'Jedziemy samochodem.'))) { fails++; console.log('FALLA notas: jechać'); }
  if (!/«do» con ciudades/.test(N('lecimy na Warszawę', 'Lecimy do Warszawy.'))) { fails++; console.log('FALLA notas: do'); }
  eq(C.notasPl('jedziemy w autobusie', 'Jedziemy autobusem.', 'voz').length, 1, 'notas: el transporte, una vez');
  if (!/masculino/.test(N('byłam zmęczona', 'Byłem zmęczony.'))) { fails++; console.log('FALLA notas: masculino'); }
  eq(N('dziękuję bardzo', 'Dziękuję bardzo.'), '', 'notas: nada si está bien');
}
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
  const conPlan = C.kairosPayload({
    tramos: r, ahoraMs: ahora, dias: 60,
    resumen: { version: 1, calculado: '2026-12-05T10:00:00.000Z', unidad: 'lecciones', hechas: 2, total: 20, siguiente: { id: 'plx-3', titulo: 'Día 3 · Presentarte', donde: 'Polaco · Plan Nochebuena', ruta: '#leccion/plx-3' } },
    plan: { id: 'pl-nochebuena', desde: '2026-12-05', hasta: '2026-12-24', dias: [{ dia: 1, fecha: '2026-12-05', id: 'plx-1', titulo: 'Saludar', min: 15, hecha: '2026-12-05' }] }
  });
  eq(conPlan.resumen.siguiente.ruta + ' ' + conPlan.plan.dias[0].fecha, '#leccion/plx-3 2026-12-05', 'kairós: el resumen («Te toca») y el plan día a día van tal cual');
  eq('resumen' in pay || 'plan' in pay, false, 'kairós: sin resumen ni plan no se inventa nada');
  eq(Buffer.from(C.base64Utf8('Dzień dobry · ἀρετή'), 'base64').toString('utf8'), 'Dzień dobry · ἀρετή', 'kairós: base64 en UTF-8');
}
// polaco: cómo suena, con letras españolas (sílabas con guiones, la fuerte en mayúsculas)
{
  const pron = {
    'Dziękuję bardzo.': 'dyen-KU-ye BAR-dzo', 'Przepraszam.': 'pshe-PRA-sham', 'Dzień dobry!': 'dyeñ DO-bri', 'Dobry wieczór!': 'DO-bri VIE-chur',
    'Wesołych Świąt!': 've-SO-wij shfiont', 'Jestem z Hiszpanii.': 'YES-tem s jish-PA-ñi', 'Gdzie jest łazienka?': 'gdye yest wa-ZHEN-ka',
    'Możesz powtórzyć?': 'MO-zhesh pof-TU-zhich', 'Wszystkiego najlepszego!': 'fshist-KIE-go nai-lep-SHE-go', 'Smacznego!': 'smach-NE-go',
    'Na zdrowie!': 'na ZDRO-vie', 'Nie rozumiem.': 'ñe ro-ZU-miem', 'Miło mi.': 'MI-wo mi', 'Jak długo?': 'yak DWU-go',
    'słabo': 'SUA-bo', 'opłatek': 'o-PUA-tek', 'chleb': 'jlep', 'Kraków': 'KRA-kuf', 'także': 'TAG-zhe', 'kwiat': 'kfiat', 'trzy': 'tshi',
    'w Polsce': 'f POLS-tse', 'w domu': 'v DO-mu', 'babcia': 'BAP-cha', 'ciocia': 'CHO-cha', 'Wigilia': 'vi-GUI-lia', 'mogę': 'MO-gue',
    'muzyka': 'MU-zi-ka', 'Poznaliśmy się.': 'poz-NA-lish-mi she', 'jesteście': 'yes-TESH-che', 'pięćdziesiąt': 'pien-DYE-shont',
    'Napijesz się herbaty?': 'na-PI-yesh she jer-BA-ti', 'Czego się napijesz?': 'CHE-go she na-PI-yesh', 'Żebyśmy za rok znowu byli razem!': 'ZHE-bish-mi za rok ZNO-vu BI-li RA-zem',
    'Gdybyśmy': 'GDI-bish-mi', 'Zrobiłaby': 'zro-BI-wa-bi', 'Mam … lat.': 'mam… lat',
    'restauracja': 'res-tau-RA-tsia', 'nauczył': 'na-U-chiu', 'Mam na imię…': 'mam na I-mie…', 'Tak, oczywiście!': 'tak, o-chi-VISH-che',
    'Barszcz': 'barshch', 'Szczęśliwego Nowego Roku!': 'shchen-shli-VE-go no-VE-go RO-ku', 'Dziękuję, już nie mogę.': 'dyen-KU-ye, yush ñe MO-gue'
  };
  for (const [k, v] of Object.entries(pron)) eq(C.plPron(k), v, 'polaco ' + k);
  eq(C.plPron(''), '', 'polaco vacío');
}
// lo que se sube para Claude: cómo vas (perfil/aprendizaje.json)
{
  const ahora = Date.UTC(2026, 11, 10, 18, 0, 0), hoy = '2026-12-10', hoyN = C.dayNum(hoy);
  const pay = C.aprendizajePayload({
    hoy, ahoraMs: ahora, version: '9', zona: 'Europe/Madrid', racha: 3, ajustes: { pron: true }, plan: { id: 'pl-nochebuena', dia: 6 },
    idiomas: [{
      id: 'pl', nombre: 'Polaco', estado: 'curso', inicio: '2026-11-02',
      lecciones: [
        { id: 'plx-1', titulo: 'Saludar', hecha: '2026-12-06', dia: 1, res: { n: 8, ok: 6, mal: [2, 5], rep: { n: 2, ok: 1 } } },
        { id: 'plx-2', titulo: 'No entiendo', hecha: '2026-12-05' },
        { id: 'plx-3', titulo: 'Presentarte', hecha: '', paso: 'practica' },
        { id: 'plx-4', titulo: 'La familia', hecha: '', paso: 'aprende' }
      ],
      siguiente: { id: 'plx-3', titulo: 'Presentarte' },
      tarjetas: [
        { t: 'Dziękuję.', es: 'Gracias.', src: 'Saludar', st: [hoyN, 3, 250, 2, 0, hoyN - 3] },
        { t: 'Przepraszam.', es: 'Perdón.', src: 'Saludar', st: [hoyN + 5, 6, 210, 3, 2, hoyN - 1] },
        { t: 'Czym się zajmujesz?', es: '¿A qué te dedicas?', src: 'Preguntas', rec: true, st: null }
      ],
      nuevasHoy: 4, nuevasDia: 10,
      ejs: { '2026-12-09': { n: 10, ok: 7, t: { sig: [4, 4], decir: [6, 3] } }, '2026-11-01': { n: 5, ok: 5 } },
      rev: { '2026-12-09': [5, 1, 1, 2, 1] },
      fallos: { 'card:plx-1:0:decir': { n: 3, d: '2026-12-09', q: 'Gracias', a: 'Dziękuję.', x: 'dzienkuje' }, 'ex:plx-2#1': { n: 1, d: '2026-12-08', q: '¿Qué?', a: 'Co?' } },
      min: { '2026-12-09': { lec: 600, rep: 300 }, '2026-12-01': { lec: 120 }, '2026-10-01': { lec: 60 } },
      err: [{ d: '2026-12-08', dijiste: 'Ja jestem', mejor: 'Jestem', exp: 'Sin «ja».', src: 'Conversación' }],
      hist: [{ t: ahora - 60000, k: 'card:plx-1:0:decir', ty: 'decir', ok: 0, x: 'dzienkuje', q: 'Gracias', a: 'Dziękuję.', m: 'voz', s: 'mezcla', ms: 6240, p: 40 }, { t: ahora, k: 'ex:plx-2#1', ty: 'oir', ok: 1 }, null,
        { t: ahora, k: 'frase:dzień dobry', ty: 'drill', ok: 1, s: 'audio', m: 'voz', p: 0, a: 'Dzień dobry!', x: 'jeden' }],
      pron: { 'dzień dobry': { t: 'Dzień dobry!', n: 2, ok: 1, s: 100, u: 0, d: '2026-12-10', x: 'jeden' }, 'dziękuję': { t: 'Dziękuję.', n: 3, ok: 1, s: 150, u: 40, d: '2026-12-09', x: 'dzienkuje' }, roto: null, 'tak': { t: 'Tak.', n: 0 }, 'nie': { t: 'Nie.', n: 1, ok: 0, s: 20, u: 20 } },
      par: { ultima: '2026-12-08', n: 2 }, ctrl: {}
    }]
  });
  const pl = pay.idiomas.pl;
  eq(pay.formato + ' ' + pay.version + ' ' + pay.exportado, 'glossa-aprendizaje 1 2026-12-10T18:00:00.000Z', 'aprendizaje: formato y fecha');
  eq(Object.keys(pay).sort().join(','), 'ajustes,app,exportado,formato,glossa,hoy,idiomas,plan,racha,version,zona', 'aprendizaje: solo esto arriba');
  eq(pl.lecciones.hechas.map(l => l.id).join(','), 'plx-2,plx-1', 'aprendizaje: lecciones hechas, por fecha');
  eq(pl.lecciones.hechas[1].aciertos + ' ' + pl.lecciones.hechas[1].dia, '6/8 1', 'aprendizaje: con sus aciertos y su día del plan');
  eq(pl.lecciones.hechas[1].repaso + ' ' + pl.lecciones.hechas[0].repaso + ' ' + ('mal' in pl.lecciones.hechas[1]), '1/2 undefined false', 'aprendizaje: y cómo fue el repaso de lo que costó, si lo hizo');
  eq(pl.lecciones.aMedias.map(l => l.id + ':' + l.paso).join(','), 'plx-3:practica', 'aprendizaje: a medias (sin las no empezadas)');
  eq(pl.tarjetas.vistas + ' ' + pl.tarjetas.sinEstrenar + ' ' + pl.tarjetas.pendientesHoy + ' ' + pl.tarjetas.conFallos, '2 1 1 1', 'aprendizaje: tarjetas');
  eq(pl.tarjetas.lista[0].t + ' ' + pl.tarjetas.lista[0].fallos + ' ' + pl.tarjetas.lista[0].vence, 'Przepraszam. 2 2026-12-15', 'aprendizaje: primero las que más fallas');
  eq(pl.ejercicios.aciertos7.pct + ' ' + pl.ejercicios.aciertos30.n, '70 10', 'aprendizaje: aciertos de 7 y 30 días');
  eq(JSON.stringify(pl.ejercicios.porTipo30.dilo), '{"n":6,"ok":3,"pct":50}', 'aprendizaje: aciertos por tipo');
  eq(JSON.stringify(pl.repasos['2026-12-09']), '{"n":5,"otraVez":1,"dificil":1,"bien":2,"facil":1}', 'aprendizaje: cómo puntúas las tarjetas');
  eq(pl.fallos[0].tipo + ' ' + pl.fallos[0].veces + ' ' + pl.fallos[0].dijiste, 'dilo 3 dzienkuje', 'aprendizaje: fallos con lo que dijiste');
  eq(pl.fallos[1].tipo, 'lección', 'aprendizaje: fallo de una lección');
  eq(pl.intentos.length + ' ' + pl.intentos[0].dijiste + ' ' + pl.intentos[0].como + ' ' + pl.intentos[1].ok, '3 dzienkuje voz true', 'aprendizaje: intentos');
  eq(pl.intentos[0].segundos + ' ' + pl.intentos[0].parecido + ' ' + ('segundos' in pl.intentos[1]) + ' ' + ('parecido' in pl.intentos[1]), '6.2 40 false false', 'aprendizaje: lo que tardaste y cuánto se parecía');
  eq([pl.intentos[2].tipo, pl.intentos[2].donde, pl.intentos[2].parecido, pl.intentos[2].dijiste].join(' | '), 'dilo de oído | audio | 0 | jeden', 'aprendizaje: lo que oyó el micro en Audio para hablar');
  eq(pl.pronunciacion.map(x => x.frase + ' ' + x.intentos + '/' + x.bien + ' ' + x.media + ' ' + x.ultima + ' ' + (x.dijiste || '')).join(' · '),
    'Nie. 1/0 20 20  · Dziękuję. 3/1 50 40 dzienkuje · Dzień dobry! 2/1 50 0 jeden', 'aprendizaje: pronunciación por frase, de la peor a la mejor (y a igual nota, la más intentada)');
  eq(pl.pronunciacion[0].fecha, null, 'aprendizaje: pronunciación sin fecha');
  eq(pl.minutos.ultimos7 + ' ' + pl.minutos.ultimos14 + ' ' + pl.minutos.total, '15 17 18', 'aprendizaje: minutos');
  eq(Object.keys(pl.minutos.porDia).join(','), '2026-12-01,2026-12-09', 'aprendizaje: minutos por día, 60 días');
  eq(pl.resumen.diasConEstudio14 + ' ' + pl.resumen.aciertos7 + ' ' + pl.resumen.fallosAbiertos, '2 70 2', 'aprendizaje: resumen');
  eq(pl.correcciones[0].mejor, 'Jestem', 'aprendizaje: correcciones de las conversaciones');
  const txt = JSON.stringify(pay);
  eq(/key|token|clave de|vozpro|nombre":"[^P]/i.test(txt.replace(/"clave":"[^"]*"/g, '')), false, 'aprendizaje: ni claves ni tokens');
  // ordenar: el orden de la frase, sus alternativas y, en polaco, «się» con un átono en cualquier orden
  eq([C.ordenVale('pl', 'Jak się to mówi po polsku?', 'Jak to się mówi po polsku?'), C.ordenVale('pl', 'jak to się mówi po polsku', 'Jak to się mówi po polsku?'),
    C.ordenVale('pl', 'Jak mówi się to po polsku?', 'Jak to się mówi po polsku?'), C.ordenVale('la', 'se to', 'to se'),
    C.ordenVale('pl', 'Żebyśmy za rok byli znowu razem!', 'Żebyśmy za rok znowu byli razem!', ['Żebyśmy za rok byli znowu razem!']), C.ordenVale('pl', '', 'Tak')].join(' '),
    'true true false false true false', 'ordenVale: alternativas y átonos');
  // nombres tachados: el tuyo, el de ella y los de su familia, con o sin tilde y declinados
  const T = (t, pares) => C.tacharNombres(t, pares);
  const P3 = [['Álvaro', '[tú]'], ['Ania', '[ella]'], ['Ewa', '[familia]'], ['Marek', '[familia]']];
  eq(T('Mam na imię Alvaro. Kocham Anię, a mama Ani to Ewa.', P3), 'Mam na imię [tú]. Kocham [ella], a mama [ella] to [familia].', 'tachar: nombre, ella (declinado) y familia');
  eq(T('Z Markiem i Ewą, u Marka. ÁLVARO!', P3), 'Z [familia] i [familia], u [familia]. [tú]!', 'tachar: formas polacas y mayúsculas');
  eq(T('Ewentualnie aniołek, marchewka i Anielka.', P3), 'Ewentualnie aniołek, marchewka i Anielka.', 'tachar: no toca otras palabras');
  eq(JSON.stringify(T({ a: ['Ania'], b: { c: 'Ewa', n: 3 } }, P3)), '{"a":["[ella]"],"b":{"c":"[familia]","n":3}}', 'tachar: a cualquier profundidad');
  eq(T('Ania', [['', '[tú]'], ['A', '[x]']]), 'Ania', 'tachar: sin nombres no hace nada');
  const pay2 = C.aprendizajePayload({ hoy: '2026-12-10', ahoraMs: Date.parse('2026-12-10T18:00:00Z'), tachar: [['Ania', '[ella]']],
    idiomas: [{ id: 'pl', nombre: 'Polaco', hist: [{ t: Date.parse('2026-12-10T17:00:00Z'), k: 'x', ty: 'decir', ok: false, x: 'Kocham Anię', a: 'Kocham cię' }], err: [{ dijiste: 'Ania jest ladna', mejor: 'Ania jest ładna' }],
      pron: { 'kocham cię anię': { t: 'Kocham cię, Anię', n: 1, ok: 0, s: 30, u: 30, d: '2026-12-10', x: 'Kocham Ani' } } }] });
  eq(pay2.idiomas.pl.intentos[0].dijiste + ' | ' + pay2.idiomas.pl.correcciones[0].mejor, 'Kocham [ella] | [ella] jest ładna', 'aprendizaje: con los nombres tachados');
  eq(pay2.idiomas.pl.pronunciacion[0].frase + ' | ' + pay2.idiomas.pl.pronunciacion[0].dijiste, 'Kocham cię, [ella] | Kocham [ella]', 'aprendizaje: también en la pronunciación');
  // «No lo sé»: en los intentos y en los fallos, sin «dijiste»
  const pay3 = C.aprendizajePayload({ hoy: '2026-12-10', ahoraMs: Date.parse('2026-12-10T18:00:00Z'),
    idiomas: [{ id: 'pl', nombre: 'Polaco', hist: [{ t: Date.parse('2026-12-10T17:00:00Z'), k: 'ex:plx-2#5', ty: 'decir', ok: 0, s: 'leccion', q: 'No sé cómo decirlo.', a: 'Nie wiem, jak to powiedzieć.', ns: 1 }],
      fallos: { 'ex:plx-2#5': { n: 1, d: '2026-12-10', q: 'No sé cómo decirlo.', a: 'Nie wiem, jak to powiedzieć.', t: 'decir', ns: 1 } } }] });
  const i3 = pay3.idiomas.pl.intentos[0], f3 = pay3.idiomas.pl.fallos[0];
  eq([i3.noLoSe, i3.dijiste, i3.respuesta, f3.noLoSe, f3.dijiste].join(' | '), 'true |  | Nie wiem, jak to powiedzieć. | true | ', 'aprendizaje: «No lo sé» se apunta como tal');
  // la pista en «Dilo» y lo que contestas en Responder a la familia
  const pay4 = C.aprendizajePayload({ hoy: '2026-12-10', ahoraMs: Date.parse('2026-12-10T18:00:00Z'),
    idiomas: [{ id: 'pl', nombre: 'Polaco', hist: [
      { t: Date.parse('2026-12-10T17:00:00Z'), k: 'card:pl1-1:0:decir', ty: 'decir', ok: 1, s: 'hablar', q: 'Gracias.', m: 'voz', pi: 1, p: 92 },
      { t: Date.parse('2026-12-10T17:01:00Z'), k: 'resp:smakuje ci', ty: 'resp', ok: 1, s: 'familia', m: 'voz', q: 'Smakuje ci?', x: 'bardzo mi smakuje', a: 'Bardzo mi smakuje.', p: 88 },
      { t: Date.parse('2026-12-10T17:02:00Z'), k: 'card:pl1-1:0:decir', ty: 'decir', ok: 1, s: 'hablar', q: 'Gracias.', m: 'voz', p: 100 }],
      fallos: { 'card:pl1-2:0:decir': { n: 1, d: '2026-12-10', q: 'Buenas noches.', a: 'Dobranoc.', t: 'decir', pi: 1 } } }] });
  const [i4, r4, j4] = pay4.idiomas.pl.intentos, f4 = pay4.idiomas.pl.fallos[0];
  eq([f4.pista, f4.dijiste, f4.noLoSe, f4.veces, f4.tipo].join(' | '), 'true |  |  | 1 | dilo', 'aprendizaje: lo que salió con pista queda en los fallos, como tal');
  eq([i4.pista, i4.donde, r4.tipo, r4.donde, r4.dijiste, r4.respuesta, r4.parecido, j4.pista].join(' | '), 'true | hablar | responde | familia | bardzo mi smakuje | Bardzo mi smakuje. | 88 | ', 'aprendizaje: la pista y lo que contestas a la familia');
  eq(pay4.idiomas.pl.ejercicios.aciertos7.n, 0, 'aprendizaje: responder no cuenta como ejercicio');
  const pay5 = C.aprendizajePayload({ hoy: '2026-12-10', ahoraMs: Date.parse('2026-12-10T18:00:00Z'),
    idiomas: [{ id: 'pl', nombre: 'Polaco', lecturas: [{ id: 'plx-r1', titulo: 'Wiadomość (un mensaje)', hecha: { d: '2026-12-06' } }, { id: 'pl1-r1', titulo: 'Moja rodzina', hecha: '2026-11-01' }, { id: 'pl1-r2', titulo: 'Pierwsza kolacja' }] }] });
  eq(pay5.idiomas.pl.lecturas.hechas.map(r => r.id + ' ' + r.fecha).join(' | '), 'plx-r1 2026-12-06 | pl1-r1 2026-11-01', 'aprendizaje: las lecturas leídas, con su fecha (también la del plan)');
  // Piezas: su tipo en los intentos, en los fallos y en los aciertos por tipo
  const pay6 = C.aprendizajePayload({ hoy: '2026-12-10', ahoraMs: Date.parse('2026-12-10T18:00:00Z'),
    idiomas: [{ id: 'pl', nombre: 'Polaco', ejs: { '2026-12-10': { n: 2, ok: 1, t: { piezas: [2, 1] } } },
      hist: [{ t: Date.parse('2026-12-10T17:00:00Z'), k: 'pz:gustar#1', ty: 'piezas', ok: 0, s: 'piezas', q: 'Abres un regalo y te encanta. ¿Qué dices?', x: 'Bardzo mi smakuje!', a: 'Bardzo mi się podoba!' }],
      fallos: { 'pz:gustar#1': { n: 1, d: '2026-12-10', q: 'Abres un regalo y te encanta. ¿Qué dices?', a: 'Bardzo mi się podoba!', x: 'Bardzo mi smakuje!' } } }] });
  const i6 = pay6.idiomas.pl.intentos[0], f6 = pay6.idiomas.pl.fallos[0];
  eq([i6.tipo, i6.donde, f6.tipo, JSON.stringify(pay6.idiomas.pl.ejercicios.porTipo30.piezas)].join(' | '), 'piezas | piezas | piezas | {"n":2,"ok":1,"pct":50}', 'aprendizaje: lo de Piezas, con su tipo');
  // Consolidar, las palabras buscadas y Responder a la familia guiado: «decidió él», sus tipos y lo que buscó
  const pay7 = C.aprendizajePayload({ hoy: '2026-12-20', ahoraMs: Date.parse('2026-12-20T20:00:00Z'), tachar: [['Ania', '[ella]']],
    idiomas: [{ id: 'pl', nombre: 'Polaco',
      hist: [{ t: Date.parse('2026-12-20T19:00:00Z'), k: 'card:pl4-2:3:decir', ty: 'decir', ok: 1, s: 'consolidar', m: 'voz', yo: 1, q: 'Vuelvo a casa.', x: 'wracam do domu', p: 55 },
        { t: Date.parse('2026-12-20T19:01:00Z'), k: 'rsp:jak się masz:e', ty: 'entender', ok: 1, s: 'contesta', q: 'Jak się masz?' },
        { t: Date.parse('2026-12-20T19:02:00Z'), k: 'rsp:jak się masz:d', ty: 'resp', ok: 0, s: 'contesta', m: 'escrito', q: 'Jak się masz?', x: 'Dobrze dziekuje', a: 'Dobrze, dziękuję. A Pani?' }],
      fallos: { 'rsp:jak się masz:d': { n: 1, d: '2026-12-20', q: 'Jak się masz?', a: 'Dobrze, dziękuję. A Pani?', x: 'Dobrze dziekuje' }, 'bus:wracam': { n: 1, d: '2026-12-20', q: 'vuelvo', a: 'Wracam' } },
      buscadas: { wracam: { w: 'Wracam', n: 2, d: '2026-12-19', u: '2026-12-20', ok: 1, m: 'vuelvo', f: 'Wracam do Ani.', es: 'Vuelvo a casa de Ania.' }, czas: { w: 'czas', n: 1, d: '2026-12-18', u: '2026-12-18', ok: 2, m: 'tiempo' } } }] });
  const i7 = pay7.idiomas.pl.intentos, f7 = pay7.idiomas.pl.fallos, b7 = pay7.idiomas.pl.palabrasBuscadas;
  eq([i7[0].decidioEl, i7[0].donde, i7[1].tipo, i7[2].tipo, i7[2].donde].join(' | '), 'true | consolidar | entender | responde | contesta', 'aprendizaje: Consolidar («decidió él») y Responder guiado (entender, responde)');
  eq(f7.map(f => f.clave + ':' + f.tipo).sort().join(' | '), 'bus:wracam:dilo | rsp:jak się masz:d:responde', 'aprendizaje: el tipo de los fallos de Responder y de las palabras buscadas');
  eq(b7.map(b => [b.palabra, b.veces, b.aciertos, b.significa, b.frase].join(' ')).join(' | '), 'Wracam 2 1 vuelvo Wracam do [ella]. | czas 1 2 tiempo ', 'aprendizaje: las palabras buscadas, la última primero (con los nombres tachados)');
  // Lo que sabes: el grupo de cada tarjeta (como en la app) y lo que ha dicho de ella, del español
  const t8 = [{ t: 'woda', es: 'agua', st: [C.dayNum('2026-12-22'), 2, 170, 1, 3, C.dayNum('2026-12-20')], g: 'cuesta', dx: { n: 2, ok: 0, ult: 0 } },
    { t: 'Dzień dobry', es: 'buenos días', st: [C.dayNum('2026-12-30'), 12, 260, 4, 0, C.dayNum('2026-12-18')], g: 'sale', dx: { n: 1, ok: 1, ult: 1 } },
    { t: 'kot', es: 'gato', st: [C.dayNum('2026-12-25'), 6, 250, 2, 0, C.dayNum('2026-12-19')], g: 'casi' },
    { t: 'Smacznego!', es: '¡Que aproveche!', rec: true, st: [C.dayNum('2026-12-24'), 5, 250, 2, 0, C.dayNum('2026-12-19')], g: 'casi' },
    { t: 'pies', es: 'perro', st: null }];
  const tj8 = C.aprendizajePayload({ hoy: '2026-12-20', ahoraMs: Date.parse('2026-12-20T20:00:00Z'), idiomas: [{ id: 'pl', nombre: 'Polaco', tarjetas: t8 }] }).idiomas.pl.tarjetas;
  eq(JSON.stringify(tj8.loQueSabes), '{"salen":1,"casi":2,"cuestan":1,"sinDecir":1}', 'aprendizaje: Lo que sabes (y las que reconoce y nunca ha dicho)');
  eq(tj8.lista.map(t => [t.t, t.grupo, t.dicha ? `${t.dicha.veces}/${t.dicha.bien}/${t.dicha.ultima}` : '-'].join(' ')).join(' | '),
    'woda cuesta 2/0/0 | Smacznego! casi - | kot casi - | Dzień dobry sale 1/1/1', 'aprendizaje: cada tarjeta, con su grupo y lo que ha dicho (primero las más falladas)');
  const tj9 = C.aprendizajePayload({ hoy: '2026-12-20', ahoraMs: Date.parse('2026-12-20T20:00:00Z'), idiomas: [{ id: 'pl', nombre: 'Polaco', tarjetas: t8.map(x => ({ t: x.t, es: x.es, st: x.st })) }] }).idiomas.pl.tarjetas;
  eq(String(tj9.loQueSabes) + ' ' + tj9.lista.every(t => t.grupo === undefined && t.dicha === undefined), 'undefined true', 'aprendizaje: sin grupos (una Glossa de antes), sin Lo que sabes');
}
// Palabra a palabra (Core.glosas): sueltas, juntas, notas, cortes y lo que no sale
{
  const D = { 'nie': 'no', 'wiem': 'sé', 'jak': 'cómo', 'to': 'esto', 'powiedzieć': 'decir', 'się': 'se', 'masz': 'tienes', 'ma': 'tiene',
    'problemu': 'problema', 'śledź': 'arenque', 'śledzie': 'arenques', 'do': 'a', 'widzenia': 'la vista', 'smacznego': 'que aproveche',
    'jak to powiedzieć': ['cómo', 'lo', 'decir'], 'się masz': ['te', 'tienes'], 'nie ma': ['no', 'hay'], 'do widzenia': 'adiós', 'to się': ['x', 'y'] };
  const G = t => { const g = C.glosas(D, t); return g ? g.map(x => x[0] + '=' + x[1]).join(' · ') : null; };
  eq(G('Nie wiem, jak to powiedzieć.'), 'Nie=no · wiem=sé · jak=cómo · to=lo · powiedzieć=decir', 'glosas: juntas, lo que significa cada una ahí');
  eq(G('Jak się masz?'), 'Jak=cómo · się=te · masz=tienes', 'glosas: «się» según la frase');
  eq(G('Nie ma problemu.'), 'Nie=no · ma=hay · problemu=problema', 'glosas: «nie ma» es «no hay»');
  eq(G('Nie ma.'), 'Nie=no · ma=hay', 'glosas: juntas al final de la frase');
  eq(G('Nie wiem. Jak to powiedzieć?'), 'Nie=no · wiem=sé · Jak=cómo · to=lo · powiedzieć=decir', 'glosas: varias frases');
  eq(G('Jak to, się masz?'), 'Jak=cómo · to=esto · się=te · masz=tienes', 'glosas: lo junto no pasa de una coma');
  eq(G('śledź (m.), śledzie'), 'śledź=arenque · śledzie=arenques', 'glosas: sin las notas entre paréntesis');
  eq(G('Do widzenia! Smacznego!'), 'Do widzenia=adiós · Smacznego=que aproveche', 'glosas: un grupo entero, con lo que significa');
  eq(G('Do widzenia!'), null, 'glosas: si sale una sola, nada (ya lo dice la traducción)');
  eq(G('Smacznego!'), null, 'glosas: una palabra sola, nada');
  eq(G('Nie wiem, jak to zrobić.'), null, 'glosas: si falta una palabra, nada');
  eq(G('Gdzie… miesz… kasz?'), null, 'glosas: palabras cortadas, nada');
  eq(G(''), null, 'glosas: vacío');
  eq(C.glosas(null, 'Nie wiem.'), null, 'glosas: sin diccionario');
  eq(G('Nie constructor'), null, 'glosas: solo las palabras del diccionario');
  // las frases del plan: tarjetas, ejemplos, lo que suena en las tablas, ejercicios con sus opciones y la sesión con ella
  const X = { semanas: [{ pareja: { preguntas: [['Jak masz na imię?', '¿Cómo te llamas?']], frases: ['Smacznego!'], reto: ['Dobry wieczór!', '¡Buenas noches!'] },
    lecciones: [{ vocab: [['Nie wiem.', 'No sé.']], bloques: [{ t: 'ej', items: [['Nie ma.', 'No hay.']] }, { t: 'tabla', cab: ['a', 'b'], audio: [1], filas: [['x', 'Dzień dobry.']] }, { t: 'p', x: 'texto' }],
      ejercicios: [{ t: 'oir', x: 'Tak.', ops: ['Tak.', 'Nie.'], ok: 0 }, { t: 'mc', q: '¿?', ops: ['Proszę.', 'sí'], ok: 0 }, { t: 'decir', es: 'Hola', x: 'Cześć!' }] }] }] };
  eq(C.frasesDelPlan(X).join(' | '), 'Jak masz na imię? | Smacznego! | Dobry wieczór! | Nie wiem. | Nie ma. | Dzień dobry. | Tak. | Tak. | Nie. | Proszę. | sí | Cześć!', 'frasesDelPlan: todas las del plan');
  eq(C.frasesDelPlan(null).length, 0, 'frasesDelPlan: sin plan');
  const XR = { semanas: [], responder: { preguntas: [{ dia: 1, de: 'su madre', q: ['Smakuje ci?', '¿Te gusta?'], r: [['Bardzo mi smakuje.', 'Me gusta mucho.'], ['Przepyszne!', '¡Riquísimo!']] }] } };
  eq(C.frasesDelPlan(XR).join(' | '), 'Smakuje ci? | Bardzo mi smakuje. | Przepyszne!', 'frasesDelPlan: también lo de Responder a la familia');
}
console.log(fails ? fails + ' FALLOS' : 'ratos: todo bien');
process.exit(fails ? 1 : 0);
