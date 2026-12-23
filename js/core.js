// Glossa · lógica pura: fechas, repaso espaciado, latín y griego para la voz, texto y comparación.
// Sin dependencias del navegador: también la usan las pruebas con Node (tools/).
(function (root) {
  'use strict';

  // ---------- Fechas (días como enteros, en hora local) ----------
  const DAY_MS = 86400000;
  function localDateStr(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function dayNum(str) {
    const p = String(str).split('-').map(Number);
    return Math.round(Date.UTC(p[0], p[1] - 1, p[2]) / DAY_MS);
  }
  function dayStr(n) { return new Date(n * DAY_MS).toISOString().slice(0, 10); }
  function todayNum() { return dayNum(localDateStr()); }
  function weekOf(startStr, todayStr) {
    const diff = dayNum(todayStr) - dayNum(startStr);
    if (diff < 0) return 1;
    return Math.min(8, Math.floor(diff / 7) + 1);
  }
  const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  function weekRange(startStr, w) {
    const a = dayNum(startStr) + (w - 1) * 7, b = a + 6;
    const fa = dayStr(a), fb = dayStr(b);
    const da = Number(fa.slice(8)), db = Number(fb.slice(8));
    const ma = MESES[Number(fa.slice(5, 7)) - 1], mb = MESES[Number(fb.slice(5, 7)) - 1];
    return ma === mb ? da + '-' + db + ' ' + ma : da + ' ' + ma + '-' + db + ' ' + mb;
  }
  function dayLabel(n, today) {
    const diff = n - today;
    if (diff === 0) return 'hoy';
    if (diff === 1) return 'mañana';
    if (diff === -1) return 'ayer';
    const s = dayStr(n);
    return DIAS[new Date(n * DAY_MS).getUTCDay()] + ' ' + Number(s.slice(8)) + ' ' + MESES[Number(s.slice(5, 7)) - 1];
  }

  // ---------- Repaso espaciado (variante de SM-2) ----------
  // Estado de una tarjeta: [vence (día), intervalo (días), facilidad x100, repeticiones, fallos, último día]
  // Notas: 0 = otra vez, 1 = difícil, 2 = bien, 3 = fácil
  function schedule(st, grade, today) {
    let ivl = st ? st[1] : 0, ef = st ? st[2] : 250, reps = st ? st[3] : 0, lapses = st ? st[4] : 0, due;
    if (grade === 0) {
      reps = 0; lapses += 1; ivl = 0; ef = Math.max(130, ef - 20); due = today;
    } else {
      if (grade === 1) { ivl = reps === 0 ? 1 : Math.max(1, Math.round(ivl * 1.2)); ef = Math.max(130, ef - 15); }
      else if (grade === 2) { ivl = reps === 0 ? 1 : reps === 1 ? 3 : Math.round(ivl * ef / 100); }
      else { ivl = reps === 0 ? 4 : Math.max(4, Math.round(ivl * ef / 100 * 1.3)); ef += 15; }
      ivl = Math.max(1, Math.min(ivl, 365));
      reps += 1; due = today + ivl;
    }
    return [due, ivl, ef, reps, lapses, today];
  }
  function intervalLabel(days) {
    if (days <= 0) return 'ahora';
    if (days < 14) return days + ' d';
    if (days < 60) return Math.round(days / 7) + ' sem';
    return Math.round(days / 30) + ' mes';
  }

  // ---------- Latín clásico -> grafía española para la voz del móvil ----------
  const VOW = 'aeiouyāēīōūȳ';
  const LONG = 'āēīōūȳ';
  const PLAIN = { 'ā': 'a', 'ē': 'e', 'ī': 'i', 'ō': 'o', 'ū': 'u', 'ȳ': 'i', 'y': 'i' };
  const ACUTE = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' };
  const STOPS = 'pbtdcgk';
  const QUE_EXC = ['atque', 'neque', 'quoque', 'itaque', 'usque', 'quisque', 'quique', 'quaeque', 'quodque', 'utique', 'undique', 'ubique', 'denique', 'quandoque', 'plerumque', 'utrumque', 'cuique', 'unusquisque', 'quicumque', 'quaecumque', 'quodcumque'];
  const EU_WORDS = ['heu', 'eheu', 'seu', 'ceu', 'neu', 'neuter', 'neutra', 'neutrum'];
  const isV = ch => VOW.indexOf(ch) >= 0;

  function tokenizeLatin(word) {
    const w = word.replace(/j/g, 'i');
    const out = [];
    const eu = EU_WORDS.indexOf(word.replace(/[āēīōū]/g, m => PLAIN[m])) >= 0;
    for (let i = 0; i < w.length; i++) {
      const c = w[i], n = w[i + 1], p = w[i - 1];
      if (isV(c)) {
        if (c === 'u' && p === 'q') continue;
        if (c === 'i' && n && isV(n) && (i === 0 || (p && isV(p)))) { out.push({ v: false, s: 'y', w: 1 }); continue; }
        const pair = c + (n || '');
        if (pair === 'ae' || pair === 'oe' || pair === 'au' || (eu && pair === 'eu')) {
          out.push({ v: true, s: pair, long: true, diph: true }); i++; continue;
        }
        out.push({ v: true, s: c, long: LONG.indexOf(c) >= 0, diph: false });
        continue;
      }
      if (c === 'q' && n === 'u') { out.push({ v: false, s: 'qu', w: 1 }); i++; continue; }
      if (c === 'g' && n === 'u' && p === 'n' && w[i + 2] && isV(w[i + 2])) { out.push({ v: false, s: 'gu', w: 1 }); i++; continue; }
      if ((c === 'c' || c === 'p' || c === 't' || c === 'r') && n === 'h') { out.push({ v: false, s: c + 'h', w: 1 }); i++; continue; }
      if (c === 'h') { out.push({ v: false, s: 'h', w: 0 }); continue; }
      if (c === 'x' || c === 'z') { out.push({ v: false, s: c, w: 2 }); continue; }
      out.push({ v: false, s: c, w: 1 });
    }
    return out;
  }
  function stressIndex(tokens, encliticBase) {
    const nuc = [];
    tokens.forEach((t, i) => { if (t.v) nuc.push(i); });
    const n = nuc.length;
    if (encliticBase !== undefined && encliticBase > 0) return encliticBase - 1;
    if (n <= 1) return -1;
    if (n === 2) return 0;
    const pen = nuc[n - 2], next = nuc[n - 1];
    const T = tokens[pen];
    let heavy = T.long || T.diph;
    if (!heavy) {
      const cons = tokens.slice(pen + 1, next).filter(t => !t.v && t.w > 0);
      let weight = cons.reduce((a, t) => a + t.w, 0);
      if (cons.length === 2 && STOPS.indexOf(cons[0].s) >= 0 && (cons[1].s === 'l' || cons[1].s === 'r')) weight = 1;
      heavy = weight >= 2;
    }
    return heavy ? n - 2 : n - 3;
  }
  function latinWordToSpanish(word) {
    const lower = word.toLowerCase();
    const plain = lower.replace(/[āēīōūȳ]/g, m => PLAIN[m]);
    let base = null;
    if (plain.length > 4 && /que$/.test(plain) && QUE_EXC.indexOf(plain) < 0 && !/cumque$|cunque$/.test(plain)) base = lower.slice(0, -3);
    else if (plain.length > 3 && /ne$/.test(plain) && /[tsmrn]$/.test(plain.slice(0, -2)) && ['bene', 'sine', 'paene', 'pone', 'mane'].indexOf(plain) < 0) base = lower.slice(0, -2);
    const tokens = tokenizeLatin(lower);
    let encl;
    if (base) encl = tokenizeLatin(base).filter(t => t.v).length;
    const st = stressIndex(tokens, encl);
    let vi = -1, out = '';
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i], next = tokens[i + 1];
      if (t.v) {
        vi++;
        let s = t.s.replace(/[āēīōūȳy]/g, m => PLAIN[m]);
        if (s === 'ae') s = 'ai'; else if (s === 'oe') s = 'oi';
        if (vi === st) s = ACUTE[s[0]] + s.slice(1);
        out += s;
        continue;
      }
      const nv = next && next.v ? next.s.replace(/[āēīōūȳy]/g, m => PLAIN[m]) : '';
      const prev = out.slice(-1);
      switch (t.s) {
        case 'c': case 'k': case 'ch': out += prev === 'k' ? '' : 'k'; break;
        case 'qu': out += 'cu'; break;
        case 'g': out += (nv[0] === 'e' || nv[0] === 'i') ? 'gu' : 'g'; break;
        case 'gu': out += (nv[0] === 'e' || nv[0] === 'i') ? 'gü' : 'gu'; break;
        case 'v': out += nv[0] === 'u' ? 'w' : 'hu'; break;
        case 'y': out += 'y'; break;
        case 'ph': out += 'f'; break;
        case 'th': out += 't'; break;
        case 'rh': out += 'r'; break;
        case 'h': break;
        case 'z': out += 's'; break;
        case 'r': out += 'r'; break;
        default:
          if (prev === t.s && t.s !== 'r') break;
          out += t.s;
      }
    }
    return out;
  }
  function latinToSpanish(text) {
    return String(text).replace(/[A-Za-zĀāĒēĪīŌōŪūȲȳ]+/g, w => latinWordToSpanish(w));
  }

  // ---------- Griego antiguo -> grafía española (pronunciación erasmiana de los institutos) ----------
  // θ = z, χ = j, φ = f, ψ = ps, ξ = x, ζ = ds, η = e, ω = o, υ = u; κ y γ con la ortografía española
  // (ca/que/qui, ga/gue/gui; γ ante γ κ χ ξ = n); ῥ inicial = rr; consonantes dobles simples (λλ = l, no «ll»).
  // Diptongos αι ει οι υι αυ ευ ηυ, ου = u; iota suscrita muda; la diéresis separa; espíritu áspero = j.
  // Tilde española en la vocal con acento griego (agudo, grave o circunflejo); en los diptongos, en la vocal
  // abierta (ῥεῖ → rréi). Si hay dos acentos (ἄνθρωπός τις), vale el primero. «;» = «?» y «·» = «,».
  // o.upsilon = 'i' lee la υ suelta como i (ψυχή → psijé) en lugar de u (psujé).
  const GRC_VOW = { 'α': 'a', 'ε': 'e', 'η': 'e', 'ι': 'i', 'ο': 'o', 'υ': 'u', 'ω': 'o' };
  const GRC_CONS = { 'β': 'b', 'δ': 'd', 'ζ': 'ds', 'θ': 'z', 'λ': 'l', 'μ': 'm', 'ν': 'n', 'ξ': 'x', 'π': 'p', 'σ': 's', 'ς': 's', 'τ': 't', 'φ': 'f', 'χ': 'j', 'ψ': 'ps' };
  const GRC_DIPH = { 'αι': 'ai', 'ει': 'ei', 'οι': 'oi', 'υι': 'ui', 'αυ': 'au', 'ευ': 'eu', 'ηυ': 'eu', 'ου': 'u' };
  const GRC_ALT = { 'ϐ': 'β', 'ϑ': 'θ', 'ϕ': 'φ', 'ϖ': 'π', 'ϰ': 'κ', 'ϱ': 'ρ', 'ϲ': 'σ', 'ϵ': 'ε', 'ϳ': 'ι' };
  const GRC_MARK = { '̀': 'acc', '́': 'acc', '͂': 'acc', '̂': 'acc', '̃': 'acc', '̓': 'sm', '̓': 'sm', '̔': 'ro', 'ͅ': 'sub', '̈': 'dia' };
  // Espíritus y acentos sueltos delante de una mayúscula (῾Ο, ῎Α): se pasan detrás de la letra.
  const GRC_FRONT = { '῾': '̔', '῝': '̔̀', '῞': '̔́', '῟': '̔͂', '᾿': '̓', '῍': '̓̀', '῎': '̓́', '῏': '̓͂' };

  function greekWordToSpanish(w, up) {
    const L = [];
    for (const ch of w) {
      const m = GRC_MARK[ch];
      if (m) { if (L.length) L[L.length - 1][m] = true; continue; }
      if (ch >= '̀' && ch <= 'ͯ') continue;
      const b = ch.toLowerCase();
      L.push({ b: GRC_ALT[b] || b });
    }
    const T = [];
    for (let i = 0; i < L.length; i++) {
      const x = L[i], y = L[i + 1];
      if (GRC_VOW[x.b]) {
        // diptongo: los signos van en la segunda vocal; si la primera lleva acento, espíritu o diéresis, no lo es
        const d = y && GRC_DIPH[x.b + y.b];
        if (d && !y.dia && !x.dia && !x.acc && !x.sm && !x.ro) { T.push({ v: d, acc: y.acc, ro: y.ro }); i++; continue; }
        T.push({ v: x.b === 'υ' ? up : GRC_VOW[x.b], acc: x.acc, ro: x.ro });
      } else T.push({ c: x.b });
    }
    let out = '', stressed = false;
    for (let i = 0; i < T.length; i++) {
      const t = T[i], n = T[i + 1];
      if (t.v) {
        let s = t.v;
        if (t.acc && !stressed) { s = s === 'ui' ? 'uí' : ACUTE[s[0]] + s.slice(1); stressed = true; }
        out += (t.ro ? 'j' : '') + s;
        continue;
      }
      const front = !!(n && n.v && (n.v[0] === 'e' || n.v[0] === 'i'));
      if (t.c === 'γ') out += n && n.c && 'γκχξ'.indexOf(n.c) >= 0 ? 'n' : front ? 'gu' : 'g';
      else if (t.c === 'κ') out += n && n.c === 'κ' ? '' : front ? 'qu' : 'c';
      else if (t.c === 'ρ') out += i === 0 ? 'rr' : 'r';
      else if (n && n.c === t.c) continue;
      else out += GRC_CONS[t.c] != null ? GRC_CONS[t.c] : t.c;
    }
    return out;
  }
  function greekToSpanish(text, o) {
    const up = o && o.upsilon === 'i' ? 'i' : 'u';
    let s = String(text == null ? '' : text).normalize('NFD');
    s = s.replace(/([᾿῾῍-῏῝-῟])([Ͱ-Ͽ])/g, (m, d, l) => l + GRC_FRONT[d]);
    s = s.replace(/[᾽᾿῾῀῁῍-῏῝-῟῭-`´ʹ͵ͺ΄΅ʹʼ]/g, '');
    s = s.replace(/([Ͱ-Ͽ][̀-ͯ]*)[’']/g, '$1');   // elisión: ἀλλ’ ἐγώ
    s = s.replace(/;/g, '?').replace(/[··]/g, ',');
    s = s.replace(/[Ͱ-Ͽ][̀-ͯͰ-Ͽ]*/g, w => greekWordToSpanish(w, up));
    return s.normalize('NFC').toLowerCase();
  }

  // ---------- Impresos antiguos: ſ, v/u, æ, &, abreviaturas ----------
  const ABBR = { 'nō': 'non', 'nõ': 'non', 'quã': 'quam', 'tũ': 'tum', 'cũ': 'cum' };
  function matchCase(src, dst) { return src[0] === src[0].toUpperCase() && src[0] !== src[0].toLowerCase() ? dst[0].toUpperCase() + dst.slice(1) : dst; }
  function modernWord(w) {
    const lower = w.toLowerCase();
    if (ABBR[lower]) return matchCase(w, ABBR[lower]);
    let s = w.replace(/ſ/g, 's').replace(/æ/g, 'ae').replace(/Æ/g, 'Ae').replace(/œ/g, 'oe').replace(/Œ/g, 'Oe');
    // vocal con raya o tilde = abreviatura de m/n (habitudinē = habitudinem; cōtra = contra)
    s = s.normalize('NFD').replace(/([aeiouAEIOU])[̃̄](.?)/g, (m, v, nx) => {
      if (!nx) return v + 'm';
      return v + ('bpm'.indexOf(nx.toLowerCase()) >= 0 ? 'm' : 'n') + nx;
    }).replace(/[̀́̂]/g, '').normalize('NFC');
    // v inicial ante consonante = u (vt = ut, vltimum = ultimum)
    s = s.replace(/^([Vv])(?=[^aeiouAEIOU])/, (m, v) => v === 'V' ? 'U' : 'u');
    // u entre vocales = v (diuersos = diversos, siue = sive)
    s = s.replace(/([aeiouAEIOU])u(?=[aeiouAEIOU])/g, '$1v');
    return s;
  }
  function modernizeLatin(text) {
    return String(text).replace(/&/g, 'et').replace(/[\p{L}̀-ͯ]+/gu, w => modernWord(w));
  }

  // ---------- Texto ----------
  function stripMacrons(s) { return String(s).replace(/[āēīōūȳĀĒĪŌŪȲ]/g, m => ({ 'Ā': 'A', 'Ē': 'E', 'Ī': 'I', 'Ō': 'O', 'Ū': 'U', 'Ȳ': 'Y' })[m] || PLAIN[m]); }
  function normKey(s) { return stripMacrons(String(s).toLowerCase()); }
  function foldKey(s) {
    return String(s).toLowerCase().replace(/ſ/g, 's').replace(/æ/g, 'ae').replace(/œ/g, 'oe')
      .normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC').replace(/j/g, 'i').replace(/v/g, 'u');
  }
  function words(text) { return String(text).match(/[\p{L}]+/gu) || []; }
  function normSentence(s) { return words(normKey(s)).join(' '); }
  // ¿Vale este orden de palabras? El de la frase o uno de sus `alt`; en polaco, además, con «się» y un pronombre átono
  // en cualquier orden: «Jak to się mówi» = «Jak się to mówi».
  const PL_ATONO = /(^| )(to|mi|ci|go|mu|jej|je|ją|nam|wam|im|cię|mnie) się(?= |$)/g;
  function ordenVale(c, dado, x, alt) {
    const canon = t => { const n = normSentence(t); return c === 'pl' ? n.replace(PL_ATONO, '$1się $2') : n; };
    const d = canon(dado);
    return !!d && [x].concat(alt || []).some(v => canon(v) === d);
  }
  function shuffle(arr, seed) {
    const a = arr.slice();
    let x = seed || 1;
    for (let i = a.length - 1; i > 0; i--) {
      x = (x * 9301 + 49297) % 233280;
      const j = Math.floor(x / 233280 * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function hash(s) { let h = 2166136261; for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
  function wordCount(s) { return words(s).length; }

  // ---------- Comparar lo que dices con lo que tocaba ----------
  function lev(a, b) {
    const m = a.length, n = b.length;
    if (!m) return n; if (!n) return m;
    let prev = new Array(n + 1);
    for (let j = 0; j <= n; j++) prev[j] = j;
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  }
  function similarity(a, b) {
    const x = Array.from(words(String(a).toLowerCase()).join(' ')), y = Array.from(words(String(b).toLowerCase()).join(' '));
    if (!x.length && !y.length) return 1;
    return 1 - lev(x, y) / Math.max(x.length, y.length);
  }
  // El polaco que oye el micro. El reconocedor del móvil escribe lo que cree oír: a veces con otras letras que suenan
  // igual (rz/ż, ó/u, ch/h), sin alguna tilde, o con cifras («1» por «jeden», «24 grudnia» por «dwudziestego czwartego
  // grudnia», «o 6» por «o szóstej»). Para comparar, las dos cosas se pasan a la misma forma y las cifras, a letras.
  const PL_UNID = ['zero', 'jeden', 'dwa', 'trzy', 'cztery', 'pięć', 'sześć', 'siedem', 'osiem', 'dziewięć', 'dziesięć', 'jedenaście', 'dwanaście', 'trzynaście', 'czternaście', 'piętnaście', 'szesnaście', 'siedemnaście', 'osiemnaście', 'dziewiętnaście'];
  const PL_DEC = ['', '', 'dwadzieścia', 'trzydzieści', 'czterdzieści', 'pięćdziesiąt', 'sześćdziesiąt', 'siedemdziesiąt', 'osiemdziesiąt', 'dziewięćdziesiąt'];
  const PL_CEN = ['', 'sto', 'dwieście', 'trzysta', 'czterysta', 'pięćset', 'sześćset', 'siedemset', 'osiemset', 'dziewięćset'];
  const PL_ORD = ['', 'pierwsz', 'drugi', 'trzeci', 'czwart', 'piąt', 'szóst', 'siódm', 'ósm', 'dziewiąt', 'dziesiąt', 'jedenast', 'dwunast', 'trzynast', 'czternast', 'piętnast', 'szesnast', 'siedemnast', 'osiemnast', 'dziewiętnast'];
  const PL_ORD_DEC = ['', '', 'dwudziest', 'trzydziest'];
  function plCardinal(n) {
    if (n < 20) return PL_UNID[n];
    if (n < 100) return PL_DEC[Math.floor(n / 10)] + (n % 10 ? ' ' + PL_UNID[n % 10] : '');
    if (n < 1000) return PL_CEN[Math.floor(n / 100)] + (n % 100 ? ' ' + plCardinal(n % 100) : '');
    if (n < 10000) { const t = Math.floor(n / 1000), r = n % 1000; return (t === 1 ? 'tysiąc' : plCardinal(t) + (t <= 4 ? ' tysiące' : ' tysięcy')) + (r ? ' ' + plCardinal(r) : ''); }
    return null;
  }
  // ordinales del 1 al 31: -ego (los días: «dwudziestego czwartego»), -ej (las horas: «o szóstej»), -a («jest siódma»)
  function plOrdinal(n, fin) {
    if (n < 1 || n > 31) return null;
    const st = n < 20 ? [PL_ORD[n]] : n % 10 ? [PL_ORD_DEC[Math.floor(n / 10)], PL_ORD[n % 10]] : [PL_ORD_DEC[n / 10]];
    return st.map(s => (fin === 'a' && s === 'drugi' ? 'drug' : s) + fin).join(' ');
  }
  function plVariantes(t) {
    t = String(t == null ? '' : t);
    if (!/\d/.test(t)) return [t];
    const conv = f => t.replace(/\d+/g, d => f(parseInt(d, 10)) || d);
    return [conv(plCardinal), conv(n => plOrdinal(n, 'ego')), conv(n => plOrdinal(n, 'ej')), conv(n => plOrdinal(n, 'a'))];
  }
  // la misma forma: sin tildes, rz como ż, ch como h y ó como u
  function plFold(s) {
    return words(String(s).toLowerCase().replace(/ó/g, 'u').replace(/rz/g, 'ż').replace(/ch/g, 'h')).join(' ')
      .normalize('NFD').replace(/\p{M}/gu, '').normalize('NFC').replace(/ł/g, 'l');
  }
  // Cuánto se parece lo que oyó el micro a la frase (0-1); en polaco, lo mejor de compararlas tal cual o en esa forma.
  function simBase(a, b, lang) {
    let best = similarity(a, b);
    if (lang === 'pl') for (const v of plVariantes(a)) best = Math.max(best, similarity(plFold(v), plFold(b)));
    return best;
  }
  // Al hablar, uno se corrige: repite una palabra («było było»), la empieza y la vuelve a decir («pyszny pyszne»),
  // duda («yyy») o vuelve a empezar la frase. Lo que oyó el micro sin esos intentos de más: por cada
  // palabra de la frase, el intento que mejor le sale. Un intento de más es una palabra que se parece a la que tocaba (o
  // a la de antes), o su principio, o una muletilla. Devuelve { texto, quitadas }.
  const MULETILLA = /^(e+h*m*|y+m*|m+|h+m+|a+h+|o+h+|u+h*m+)$/;
  function sinIntentos(dicho, objetivo, lang) {
    const fold = w => (lang === 'pl' ? plFold(w) : foldPlain(w));
    const B = words(dicho), A = words(String(objetivo).replace(/\s*\([^)]*\)/g, ''));
    const fa = A.map(fold), fb = B.map(fold), m = A.length, n = B.length;
    if (!m || n < 2) return { texto: B.join(' '), quitadas: [] };
    const intento = (j, i) => {
      const b = fb[j];
      if (MULETILLA.test(b)) return true;
      for (let k = i - 1; k <= i; k++) {
        if (k < 0 || k >= m) continue;
        const a = fa[k];
        if (similarity(a, b) >= 0.5) return true;
        if (b.length >= 2 && b.length < a.length && (a.startsWith(b) || similarity(a.slice(0, b.length + 1), b) >= 0.6)) return true;
      }
      return false;
    };
    // 0 la palabra de la frase; 1 falta; 2 sobra (cuenta); 3 un intento de más (no cuenta)
    const D = [], W = [];
    for (let i = 0; i <= m; i++) { D.push(new Array(n + 1).fill(0)); W.push(new Array(n + 1).fill(0)); }
    for (let i = 1; i <= m; i++) { D[i][0] = i; W[i][0] = 1; }
    for (let j = 1; j <= n; j++) { const b = intento(j - 1, 0); D[0][j] = D[0][j - 1] + (b ? 0.05 : 1); W[0][j] = b ? 3 : 2; }
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
      const s = similarity(fa[i - 1], fb[j - 1]), b = intento(j - 1, i);
      const sub = D[i - 1][j - 1] + (s >= 0.5 ? 1 - s : 1.2), del = D[i - 1][j] + 1, ins = D[i][j - 1] + (b ? 0.05 : 1);
      if (sub <= del && sub <= ins) { D[i][j] = sub; W[i][j] = 0; } else if (del <= ins) { D[i][j] = del; W[i][j] = 1; } else { D[i][j] = ins; W[i][j] = b ? 3 : 2; }
    }
    const keep = [], quitadas = [];
    let i = m, j = n;
    while (i > 0 || j > 0) {
      const p = i > 0 && j > 0 ? W[i][j] : i > 0 ? 1 : W[0][j];
      if (p === 0) { keep.unshift(B[j - 1]); i--; j--; } else if (p === 1) i--;
      else { (p === 3 ? quitadas : keep).unshift(B[j - 1]); j--; }
    }
    return { texto: keep.join(' '), quitadas };
  }
  // Lo oído, en su mejor versión frente a la frase: tal cual, sin los intentos de más o desde donde volviste a empezarla
  // («wszystko było… wszystko było pyszne»). Devuelve { texto, quitadas, score }.
  function mejorOido(dicho, objetivo, lang) {
    const d = String(dicho == null ? '' : dicho), A = words(String(objetivo).replace(/\s*\([^)]*\)/g, ''));
    let best = { texto: d, quitadas: [], score: simBase(d, objetivo, lang) };
    if (!A.length || words(d).length < 2) return best;
    const fold = w => (lang === 'pl' ? plFold(w) : foldPlain(w)), a0 = fold(A[0]);
    const prueba = (texto, quitadas) => { const sc = simBase(texto, objetivo, lang); if (sc > best.score + 1e-9) best = { texto, quitadas, score: sc }; };
    for (const v of lang === 'pl' ? plVariantes(d) : [d]) {
      const B = words(v), l = sinIntentos(v, objetivo, lang);
      if (l.quitadas.length) prueba(l.texto, l.quitadas);
      for (let j = 1; j < B.length; j++) {
        if (similarity(fold(B[j]), a0) < 0.5) continue;
        const resto = B.slice(j).join(' '), antes = B.slice(0, j), l2 = sinIntentos(resto, objetivo, lang);
        prueba(resto, antes);
        if (l2.quitadas.length) prueba(l2.texto, antes.concat(l2.quitadas));
      }
    }
    return best;
  }
  function simOido(a, b, lang) { return mejorOido(a, b, lang).score; }
  function bestMatch(alts, target, lang) {
    let best = { text: '', score: -1 };
    for (const a of alts || []) { const sc = simOido(a, target, lang); if (sc > best.score) best = { text: a, score: sc }; }
    if (best.score < 0) best.score = 0;
    return best;
  }
  // Palabra a palabra, lo que dijiste o escribiste frente a la frase: por cada palabra de la frase, si está (ok), casi
  // (otra letra), mal (otra palabra en su sitio) o falta; y lo que pusiste en su lugar.
  // En polaco escrito se admite el teclado sin diacríticos. Las equivalencias fonéticas son solo para la voz.
  // Al hablar, lo que solo cambia en la forma del micro (tildes, rz/ż) cuenta como bien: eso lo decide el reconocedor.
  // Devuelve { palabras: [{w, est, dijo}], sobran: [...] }.
  function alinear(dicho, objetivo, lang, como) {
    const voz = como !== 'escrito', pl = lang === 'pl';
    let dic = String(dicho == null ? '' : dicho), repes = [];
    if (voz) { const mo = mejorOido(dic, objetivo, lang); dic = mo.texto; repes = mo.quitadas; }
    if (pl) dic = plVariantes(dic).reduce((m, v) => (similarity(plFold(v), plFold(objetivo)) > similarity(plFold(m), plFold(objetivo)) ? v : m), dic);
    const A = words(String(objetivo).normalize('NFC').replace(/\s*\([^)]*\)/g, '')), B = words(dic.normalize('NFC'));
    const low = w => w.toLowerCase().normalize('NFC'), fold = w => (pl && voz ? plFold(w) : foldPlain(w));
    const fa = A.map(fold), fb = B.map(fold), m = A.length, n = B.length;
    const sim = (i, j) => similarity(fa[i], fb[j]);
    const D = [], W = [];
    for (let i = 0; i <= m; i++) { D.push(new Array(n + 1).fill(0)); W.push(new Array(n + 1).fill(0)); }
    for (let i = 1; i <= m; i++) { D[i][0] = i; W[i][0] = 1; }
    for (let j = 1; j <= n; j++) { D[0][j] = j; W[0][j] = 2; }
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
      const s = sim(i - 1, j - 1), sub = D[i - 1][j - 1] + (s >= 0.5 ? 1 - s : 1.2), del = D[i - 1][j] + 1, ins = D[i][j - 1] + 1;
      if (sub <= del && sub <= ins) { D[i][j] = sub; W[i][j] = 0; } else if (del <= ins) { D[i][j] = del; W[i][j] = 1; } else { D[i][j] = ins; W[i][j] = 2; }
    }
    const out = A.map(w => ({ w, est: 'falta', dijo: '' })), sobran = [];
    let i = m, j = n;
    while (i > 0 || j > 0) {
      const p = i > 0 && j > 0 ? W[i][j] : i > 0 ? 1 : 2;
      if (p === 0) {
        const a = A[i - 1], b = B[j - 1], s = sim(i - 1, j - 1);
        out[i - 1].dijo = b;
        out[i - 1].est = low(a) === low(b) || ((voz || pl) && fa[i - 1] === fb[j - 1]) ? 'ok' : fa[i - 1] === fb[j - 1] || s >= 0.6 ? 'casi' : 'mal';
        i--; j--;
      } else if (p === 1) i--;
      else { sobran.unshift(B[j - 1]); j--; }
    }
    return { palabras: out, sobran, repes };
  }
  // Una palabra que sí apareció, pero en otro sitio, es un problema de orden. Tampoco
  // se apuntan todas las palabras de una frase que el alumno no ha intentado construir.
  function porPracticar(r) {
    if (!r.palabras.some(p => p.est === 'ok')) return [];
    const dichas = new Set(r.sobran.concat(r.palabras.map(p => p.dijo)).map(foldPlain));
    const faltan = new Set();
    r.palabras.forEach(p => {
      if (p.est !== 'ok' && !dichas.has(foldPlain(p.w))) faltan.add(p.w.toLowerCase());
    });
    return Array.from(faltan);
  }
  // ¿Has llegado al final de la frase? Al hablar sin prisa: si te paras a pensar a medias, el micro te sigue escuchando.
  function llegaAlFinal(dicho, objetivo, lang) {
    const p = alinear(dicho, objetivo, lang, 'voz').palabras;
    return !!p.length && p[p.length - 1].est !== 'falta';
  }
  // Lo que se le suele escapar a un hispanohablante en polaco, explicado: lo que dijiste frente a la frase, palabra a
  // palabra. Devuelve como mucho 2 notas cortas, en español.
  const PL_TU = /^(ty|ciebie|cie|tobie|ci|toba|twoj|twoja|twoje|twojego|twojej|twoim|twoich|twoimi)$/;
  const PL_USTED = /^(pan|pani|panu|pana|pania|panem|panstwo|panstwa|panstwu)$/;
  const PL_PERSONA = { jestem: '«Jestem» es «yo soy» o «yo estoy»; «jest», él o ella (o usted); «jesteś», tú.', mam: '«Mam» es «yo tengo»; «ma», él o ella (o usted); «masz», tú.' };
  const PL_TRANSPORTE = /^(tramwajem|autobusem|pociagiem|samochodem|samolotem|taksowka|rowerem|metrem)$/;
  function notasPl(dicho, objetivo, como) {
    const r = alinear(dicho, objetivo, 'pl', como), f = w => plFold(w), notas = [];
    const obj = words(objetivo).map(f), dW = words(dicho), dic = dW.map(f);
    const pares = r.palabras.filter(p => p.est !== 'ok' && p.dijo).map(p => [f(p.w), f(p.dijo), p]);
    let enTransporte = false;
    const add = t => { if (notas.indexOf(t) < 0) notas.push(t); };
    // tú o usted (la palabra, como la dijiste)
    const iTu = dic.findIndex(w => PL_TU.test(w)), parTu = pares.find(([a, b]) => /sz$/.test(b) && !/sz$/.test(a) && similarity(a, b) >= 0.5);
    const tuEn = iTu >= 0 ? dW[iTu] : parTu ? parTu[2].dijo : '';
    if (obj.some(w => PL_USTED.test(w)) && tuEn && !dic.some(w => PL_USTED.test(w)))
      add(`Se entiende, pero le hablas de tú («${tuEn}»). A sus padres, de usted: «Pani» a ella y «Pan» a él, con el verbo como para él o ella («Pani ma», no «masz»).`);
    else if (obj.some(w => PL_TU.test(w)) && dic.some(w => PL_USTED.test(w)) && !dic.some(w => PL_TU.test(w)))
      add('Aquí va de tú («ty», «ciebie»): «Pani» y «Pan» son de usted, para sus padres.');
    for (const [a, b, p] of pares) {
      if (/^(jade|jedziemy|jedzie|jedziesz|jechac|jedziecie)$/.test(a) && /^(ide|idziemy|idzie|idziesz|isc|idziecie)$/.test(b))
        add('En coche, tren o avión es «jechać» (jadę, jedziemy); «iść» (idę) es ir a pie.');
      else if (a === 'do' && /^(na|po|w)$/.test(b))
        add('Adónde vas: «do» con ciudades y países (do Krakowa, do Polski); «na», con el aeropuerto o la estación (na lotnisko).');
      else if (PL_TRANSPORTE.test(a) && b !== a) {
        enTransporte = true;
        add(`Cómo vas: sin preposición y con -em: «${p.w}». Con «w» sería «dentro de».`);
      }
      else if (PL_PERSONA[a] && b !== a && similarity(a, b) >= 0.5) add(PL_PERSONA[a]);
      else if (/(y|lem)$/.test(a) && /(a|lam)$/.test(b) && a.replace(/(y|lem)$/, '') === b.replace(/(a|lam)$/, ''))
        add(`Hablando de ti, en masculino: «${p.w}» (con -a o -łam es en femenino).`);
      else if (/ę$/.test(p.w) && b !== a && b.length >= 3 && similarity(a, b) >= 0.6 && /(i|y|e|esz|isz|ysz)$/.test(b))
        add(`«${p.w}», con -ę: es «yo» (lubię, mówię, proszę; o con -m: mam, jestem).`);
    }
    if (!enTransporte && dic.some(w => w === 'w' || w === 'we') && obj.some(w => PL_TRANSPORTE.test(w))) add('Cómo vas: sin preposición y con -em (tramwajem, pociągiem). Con «w» sería «dentro de».');
    return notas.slice(0, 2);
  }

  // Lo escrito frente a lo que tocaba: exacto, igual salvo tildes y letras especiales (ą = a, ł = l…) o parecido.
  const FOLD_EXTRA = { 'ł': 'l', 'ß': 'ss', 'æ': 'ae', 'œ': 'oe', 'ø': 'o', 'đ': 'd' };
  function foldPlain(s) {
    return words(String(s).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').normalize('NFC').replace(/[łßæœøđ]/g, m => FOLD_EXTRA[m])).join(' ');
  }
  function typedMatch(typed, target) {
    const exact = words(String(typed).toLowerCase().normalize('NFC')).join(' ') === words(String(target).toLowerCase().normalize('NFC')).join(' ');
    const folded = foldPlain(typed) === foldPlain(target);
    return { exact, folded: exact || folded, score: exact ? 1 : similarity(foldPlain(typed), foldPlain(target)) };
  }

  // ---------- Entradas de diccionario: «κόσμος, -ου, ὁ», «puer, puerī (m.)», «amō, amāre, amāvī, amātum» ----------
  // Devuelve [[forma, qué es], …] o null si la entrada no tiene esa forma.
  const GRC_ART = { 'ὁ': 'artículo: masculino', 'ἡ': 'artículo: femenino', 'τό': 'artículo: neutro', 'ὁ/ἡ': 'artículo: masculino o femenino', 'ἡ/ὁ': 'artículo: femenino o masculino' };
  const LA_GEN = { m: 'masculino', f: 'femenino', n: 'neutro' };
  const bare = s => String(s).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  function dictForm(lang, t) {
    t = String(t || '').trim();
    const parts = t.split(/,\s*/);
    if (lang === 'grc') {
      const m = /^(\S+), (\S+), (ὁ|ἡ|τό|ὁ\/ἡ|ἡ\/ὁ)$/u.exec(t);
      if (m) return [[m[1], 'nominativo: la forma que buscas en el diccionario'], [m[2], m[2][0] === '-' ? 'final del genitivo: dice cómo se declina' : 'genitivo: dice cómo se declina'], [m[3], GRC_ART[m[3]]]];
      if (parts.length < 2 || parts.length > 4 || parts.some(x => !/^-?[\p{L}\p{M}]+$/u.test(x))) return null;
      const verb = parts.length >= 3 && !parts[0].startsWith('-') && bare(parts[0]).length >= 3 && /(ω|ομαι|μι)$/.test(bare(parts[0]));
      if (verb) return parts.map((x, i) => [x, ['presente («yo …»)', 'futuro', 'aoristo (pasado)', 'perfecto'][i]]);
      if (parts.length === 3 && bare(parts[0]).length >= 3) return [[parts[0], 'masculino'], [parts[1], 'femenino'], [parts[2], 'neutro']];
      if (parts.length === 2 && parts[1][0] === '-') return [[parts[0], 'masculino y femenino'], [parts[1], 'neutro']];
      return null;
    }
    if (lang === 'la') {
      const m = /^(\S+), (\S+) \((m|f|n)\.\)$/.exec(t);
      if (m) return [[m[1], 'nominativo: la forma que buscas en el diccionario'], [m[2], 'genitivo: da la raíz y la declinación'], ['(' + m[3] + '.)', LA_GEN[m[3]]]];
      if (parts.length < 2 || parts.length > 4 || parts.some(x => !/^[\p{L}\p{M}]+( sum)?$/u.test(x))) return null;
      const p0 = stripMacrons(parts[0].toLowerCase()), p1 = stripMacrons(parts[1].toLowerCase());
      if (/(o|or|sum)$/.test(p0) && /(re|ri|i|esse)$/.test(p1)) return parts.map((x, i) => [x, ['presente («yo …»)', 'infinitivo', 'perfecto', 'supino (participio)'][i]]);
      if (parts.length === 3 && !/^[A-ZĀĒĪŌŪ]/.test(parts[0])) return [[parts[0], 'masculino'], [parts[1], 'femenino'], [parts[2], 'neutro']];
      if (parts.length === 2 && /(is|or|ns|x)$/.test(p0) && /(e|ius)$/.test(p1)) return [[parts[0], 'masculino y femenino'], [parts[1], 'neutro']];
    }
    return null;
  }

  // ---------- Lo que de verdad se lee en voz alta ----------
  // Sin las notas en español («(m.)», «(+ acusativo)», «+ genitivo»), con pausas en vez de «/» y paréntesis,
  // y las entradas griegas como se recitan: «κόσμος, -ου, ὁ» → «ὁ κόσμος»; «διδακτός, -ή, -όν» → «διδακτός».
  const GREEK = /[Ͱ-Ͽἀ-῿]/;
  function spokenText(lang, t) {
    let s = String(t || '');
    s = s.replace(/\s*\(\s*\+[^)]*\)/g, '').replace(/\s*\+\s*[^,;()]*/g, '');
    s = s.replace(/\s*\((?:m|f|n|pl|sg|m\.\/f|f\.\/m)\.?(?:[;,][^)]*)?\)/g, '');
    if (lang === 'grc') {
      s = s.replace(/\(([^)]*)\)/g, (m, x) => (GREEK.test(x) ? '(' + x.replace(/[A-Za-zÁÉÍÓÚáéíóúÑñÜü]+\s*/g, '').trim() + ')' : ''));
      const d = dictForm('grc', s.trim());
      if (d) {
        const art = d.length === 3 && /^(ὁ|ἡ|τό)/.test(d[2][0]) ? d[2][0].split('/')[0] : '';
        if (art) s = art + ' ' + d[0][0] + (d[1][0][0] === '-' ? '' : ', ' + d[1][0]);
        else if (d.some(x => x[0][0] === '-')) s = d[0][0];
      }
    }
    return s.replace(/\s*\/\s*/g, ', ').replace(/\s*\(\s*/g, ', ').replace(/\s*\)/g, '').replace(/(,\s*)+/g, ', ').replace(/\s+/g, ' ').replace(/^[,\s]+|[,\s]+$/g, '').trim();
  }
  // Cómo suena (con la voz que usa la app): k exacto; flat sin acento; mono si es de una sílaba.
  function soundKey(lang, t) {
    const s = spokenText(lang, t), lw = x => (String(x).toLowerCase().match(/[\p{L}\p{M}]+/gu) || []).join(' ');
    let k;
    if (lang === 'grc') k = lw(greekToSpanish(s));
    else if (lang === 'la') k = lw(latinToSpanish(s));
    else if (lang === 'pl') k = lw(s).replace(/ó/g, 'u').replace(/rz/g, 'ż').replace(/ch/g, 'h').split(' ').map(w => w.replace(/dź$/, 'ć').replace(/dz$/, 'c').replace(/dż$/, 'cz').replace(/ż$/, 'sz').replace(/ź$/, 'ś')
      .replace(/b$/, 'p').replace(/d$/, 't').replace(/g$/, 'k').replace(/w$/, 'f').replace(/z$/, 's').replace(/ę$/, 'e')).join(' ');
    else k = lw(s).normalize('NFD').replace(/\p{M}/gu, '').split(' ').map(w => w.replace(/^h/, '')).join(' ');
    const flat = k.normalize('NFD').replace(/\p{M}/gu, '').normalize('NFC');
    return { k, flat, mono: (flat.match(/[aeiouy]+/g) || []).length <= 1 };
  }
  function sameSound(lang, a, b) { const x = soundKey(lang, a), y = soundKey(lang, b); return x.k === y.k || (x.flat === y.flat && (x.mono || y.mono)); }

  // ---------- Significados que se solapan ----------
  // «orden; mundo, universo» → orden · mundo · universo. Una frase («Tienes razón.») es un solo sentido.
  function senses(es) {
    const t = String(es || '').trim(), norm = x => x.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').normalize('NFC')
      .replace(/[«»"“”¡!¿?.:]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^(el|la|los|las|lo|un|una|unos|unas) /, '');
    if (/^[¡¿«A-ZÁÉÍÓÚÑ]/.test(t) || /[.!?»]$/.test(t)) return new Set([norm(t)]);
    const out = []; let d = 0, cur = '';
    for (const ch of t) { if (ch === '(') d++; if (ch === ')') d--; if (d === 0 && /[;,/]/.test(ch)) { out.push(cur); cur = ''; } else cur += ch; }
    out.push(cur);
    return new Set(out.map(norm).filter(x => x.length >= 2));
  }
  function shareSense(a, b) { const A = senses(a); for (const x of senses(b)) if (A.has(x)) return x; return ''; }

  // ---------- JSON dentro de una respuesta ----------
  function extractJSON(text) {
    let t = String(text || '').trim();
    const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (fence) t = fence[1].trim();
    try { return JSON.parse(t); } catch (e) { /* sigue */ }
    const a = t.search(/[[{]/), b = Math.max(t.lastIndexOf('}'), t.lastIndexOf(']'));
    if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch (e) { /* sigue */ } }
    return undefined;
  }

  // ---------- Los ratos de estudio, para Kairós ----------
  // Un rato: {c: curso, k: actividad, i: inicio y f: fin (ms), s: segundos estudiados de verdad, los mismos que
  // suman los minutos del día}. Kairós, el calendario del dueño, los pinta a su hora con su idioma: «a esa hora,
  // ese día, estaba con el polaco». Uno que sigue al anterior (mismo curso y actividad, menos de 30 s entre
  // medias) se junta con él: así la lista se queda corta y cada rato dice de qué hora a qué hora estuviste.
  const JUNTAR_MS = 30000;
  function addTramo(lista, t, ahoraMs, dias) {
    let out = Array.isArray(lista) ? lista.slice() : [];
    const s = Math.round(Number(t && t.s) || 0), i = Number(t && t.i), f = Number(t && t.f);
    if (t && t.c && t.k && s > 0 && Number.isFinite(i) && Number.isFinite(f) && f >= i) {
      const u = out[out.length - 1];
      if (u && u.c === t.c && u.k === t.k && i >= u.i && i - u.f <= JUNTAR_MS) out[out.length - 1] = { c: u.c, k: u.k, i: u.i, f: Math.max(u.f, f), s: u.s + s };
      else out.push({ c: t.c, k: t.k, i, f, s });
    }
    const corte = ahoraMs - (dias || 60) * DAY_MS;
    out = out.filter(x => x && x.f >= corte);
    return out;
  }
  // Lo que Glossa publica para Kairós, y nada más: los ratos (cuándo y en qué idioma) y los segundos de cada
  // día por idioma, de los últimos `dias`. Ni tarjetas, ni errores, ni conversaciones.
  function kairosPayload(o) {
    const ahoraMs = o.ahoraMs, dias = o.dias || 60, corte = ahoraMs - dias * DAY_MS, desdeDia = localDateStr(new Date(corte));
    const porDia = {};
    for (const c of Object.keys(o.porCurso || {})) {
      const min = o.porCurso[c] || {};
      for (const d of Object.keys(min).sort()) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || d < desdeDia) continue;
        const seg = Object.values(min[d] || {}).reduce((a, b) => a + (Number(b) || 0), 0);
        if (seg > 0) (porDia[c] = porDia[c] || {})[d] = Math.round(seg);
      }
    }
    // `formato` y `exportado`, como los perfiles de las demás apps que lee Kairós (`hechoEstudio.ts` en Kairós).
    const out = {
      formato: 'glossa-perfil', version: 1, app: 'Glossa', glossa: o.version || '', exportado: new Date(ahoraMs).toISOString(),
      idiomas: Object.assign({}, o.nombres || {}),
      tramos: (o.tramos || []).filter(t => t.f >= corte).map(t => ({
        idioma: t.c, actividad: t.k, inicio: new Date(t.i).toISOString(), fin: new Date(t.f).toISOString(), segundos: Math.round(t.s)
      })),
      porDia
    };
    // El «Te toca» de Kairós (su `formato-resumen.md`, versión 1) y el plan exprés con la fecha de cada día: los
    // calcula la app y aquí solo se pegan. Sin ellos, el perfil vale igual.
    if (o.resumen) out.resumen = o.resumen;
    if (o.plan) out.plan = o.plan;
    return out;
  }
  // Base64 de un texto en UTF-8 (la API de GitHub lo pide así): btoa a pelo revienta con «ł» o «ἀ».
  function base64Utf8(texto) {
    const bytes = new TextEncoder().encode(String(texto));
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }

  // ---------- Polaco: cómo suena, con letras españolas («pronunciación figurada») ----------
  // «Dziękuję bardzo» → «dyen-KU-ye BAR-dzo»: sílabas con guiones y la fuerte en MAYÚSCULAS (casi siempre la
  // penúltima). Claves: v = w · w/u = ł · sh = sz, ś (y rz tras p, t, k) · zh = ż, ź, rz · ch = cz, ć · j = ch, h
  // (jota suave) · ts = c · dz = dz · dy = dź, dzi · y = j · ñ = ń, ni · i = y (una i más oscura) · on, en = ą, ę.
  // Las consonantes finales se ensordecen (chleb = jlep) y w se lee f ante consonante sorda (wszystko = fshist-ko).
  const PL_VOW = 'aeiouyąę';
  const PL_VOICED = { p: 'b', t: 'd', k: 'g', f: 'v', s: 'z', 'ś': 'ź', 'š': 'ž', c: 'ʒ', 'ć': 'đ', 'č': 'ǯ', x: 'x' };
  const PL_DEVOICED = {}; for (const k in PL_VOICED) if (PL_VOICED[k] !== k) PL_DEVOICED[PL_VOICED[k]] = k;
  const PL_OBS = new Set(Object.keys(PL_VOICED).concat(Object.values(PL_VOICED)));
  const PL_OUT = { p: 'p', b: 'b', t: 't', d: 'd', k: 'k', g: 'g', f: 'f', v: 'v', s: 's', z: 'z', 'ś': 'sh', 'ź': 'zh', 'š': 'sh', 'ž': 'zh',
    c: 'ts', 'ʒ': 'dz', 'ć': 'ch', 'đ': 'dy', 'č': 'ch', 'ǯ': 'dzh', x: 'j', m: 'm', n: 'n', 'ñ': 'ñ', l: 'l', 'ł': 'u', r: 'r' };
  // Palabras griegas y latinas en -yka/-ika: la fuerza va en la antepenúltima (MU-zy-ka, in-for-MA-ty-ka).
  const PL_IKA = new Set();
  ['muzy', 'fizy', 'matematy', 'informaty', 'polity', 'gramaty', 'logi', 'afry', 'amery', 'prakty', 'techni', 'klini', 'ety', 'statysty', 'republi', 'botani', 'mechani', 'grafi', 'cerami']
    .forEach(b => ['ka', 'ki', 'kę', 'ką', 'ce'].forEach(e => PL_IKA.add(b + e)));
  function plSegments(w) {
    const out = [], isV = ch => !!ch && PL_VOW.indexOf(ch) >= 0;
    for (let i = 0; i < w.length; i++) {
      const a = w[i], b = w[i + 1], c3 = w.slice(i, i + 3), c2 = w.slice(i, i + 2), prevC = out.length && out[out.length - 1].c;
      // ci, si, zi, ni, dzi: la i solo ablanda la consonante si viene vocal detrás; si no, también suena
      if (c3 === 'dzi') { out.push({ c: 'đ' }); if (!isV(w[i + 3])) out.push({ v: 'i' }); i += 2; continue; }
      if (c2 === 'ci' || c2 === 'si' || c2 === 'zi' || c2 === 'ni') {
        out.push({ c: { c: 'ć', s: 'ś', z: 'ź', n: 'ñ' }[a] }); if (!isV(w[i + 2])) out.push({ v: 'i' }); i += 1; continue;
      }
      const two = { 'dź': 'đ', 'dż': 'ǯ', dz: 'ʒ', ch: 'x', cz: 'č', sz: 'š', rz: 'ž' }[c2];
      if (two) { out.push(c2 === 'rz' ? { c: 'ž', rz: true } : { c: two }); i += 1; continue; }
      if (a === 'i') { out.push(prevC && isV(b) ? { g: true } : { v: 'i' }); continue; }
      if (a === 'ó') { out.push({ v: 'u' }); continue; }
      if (isV(a)) { out.push({ v: a }); continue; }
      const one = { 'ć': 'ć', 'ś': 'ś', 'ź': 'ź', 'ż': 'ž', 'ń': 'ñ', 'ł': 'ł', w: 'v', v: 'v', h: 'x', j: 'j', q: 'k' }[a];
      if (one) { out.push({ c: one }); continue; }
      if (a === 'x') { out.push({ c: 'k' }, { c: 's' }); continue; }
      if (/[a-z]/.test(a)) out.push({ c: a });
    }
    return out;
  }
  // Sonoridad: w y rz se ensordecen tras sorda (kwiat = kfiat, przy = pshi); las demás obstruyentes toman la
  // sonoridad de la siguiente (także = tag-zhe); al final de la palabra, sordas (chleb = jlep).
  function plVoice(seg) {
    const obs = x => x && x.c && PL_OBS.has(x.c), voiceless = x => obs(x) && !!PL_VOICED[x.c];
    for (let i = 1; i < seg.length; i++) if ((seg[i].c === 'v' || (seg[i].c === 'ž' && seg[i].rz)) && voiceless(seg[i - 1])) seg[i].c = PL_DEVOICED[seg[i].c];
    for (let i = seg.length - 1; i >= 0; i--) {
      const x = seg[i]; if (!obs(x)) continue;
      const y = seg[i + 1];
      if (!y) { x.c = PL_DEVOICED[x.c] || x.c; continue; }
      if (!obs(y) || y.c === 'v' || (y.c === 'ž' && y.rz)) continue;
      x.c = PL_VOICED[y.c] ? (PL_DEVOICED[x.c] || x.c) : (PL_VOICED[x.c] || x.c);
    }
    // dos africadas iguales seguidas suenan como una (pięćdziesiąt = pien-DYE-shont)
    for (let i = seg.length - 2; i >= 0; i--) if (seg[i].c && seg[i].c === seg[i + 1].c && 'cʒćđčǯ'.indexOf(seg[i].c) >= 0) seg.splice(i, 1);
    return seg;
  }
  function plSyllables(seg) {
    const nuc = []; seg.forEach((x, i) => { if (x.v) nuc.push(i); });
    if (nuc.length <= 1) return [seg];
    const liquid = x => x && (x.c === 'r' || x.c === 'l' || x.c === 'ł'), obs = x => x && x.c && PL_OBS.has(x.c);
    const cuts = [];
    for (let k = 0; k + 1 < nuc.length; k++) {
      const cs = []; for (let i = nuc[k] + 1; i < nuc[k + 1]; i++) if (!seg[i].g) cs.push(i);
      let cut;
      if (!cs.length) { cut = nuc[k + 1]; while (cut - 1 > nuc[k] && seg[cut - 1].g) cut--; }
      else if (cs.length >= 2 && ((obs(seg[cs[cs.length - 2]]) && liquid(seg[cs[cs.length - 1]])) || seg[cs[cs.length - 1]].c === 'j')) cut = cs[cs.length - 2];
      else cut = cs[cs.length - 1];
      cuts.push(cut);
    }
    const out = []; let a = 0;
    for (const c of cuts) { out.push(seg.slice(a, c)); a = c; }
    out.push(seg.slice(a));
    return out;
  }
  // Escribe los sonidos de `seg` con letras españolas. Con `keep`, solo los `keep` primeros: los demás sirven de
  // contexto (la g de «gie», la ę de «kę») sin escribirse.
  function plSpell(seg, keep) {
    let s = '', cut = null;
    seg.forEach((x, i) => {
      if (i === keep) cut = s.length;
      const n = seg[i + 1];
      if (x.g) { s += x.u ? 'u' : 'i'; return; }
      if (x.v) {
        if (x.v === 'y') s += 'i';
        else if (x.v === 'ą') s += !n ? 'on' : n.c === 'p' || n.c === 'b' ? 'om' : n.c === 'ł' || n.c === 'l' ? 'o' : 'on';
        else if (x.v === 'ę') s += !n || n.c === 'ł' || n.c === 'l' ? 'e' : n.c === 'p' || n.c === 'b' ? 'em' : 'en';
        else s += x.v;
        return;
      }
      if (x.c === 'j') { const p = seg[i - 1]; s += n && n.v ? (p && p.c ? 'i' : 'y') : /i$/.test(s) ? '' : 'i'; return; }
      if (x.c === 'đ') { s += n && (n.v || n.g) ? 'dy' : 'dzh'; return; }
      // ł: «w» al empezar sílaba o junto a una u (MI-wo, DWU-go), «u» tras consonante o al final (SUA-bo, dau)
      if (x.c === 'ł') { const p = seg[i - 1]; s += n && (n.v === 'u' || (n.v && (!p || p.v || p.g))) ? 'w' : 'u'; return; }
      if (x.c === 'g') { s += n && (n.g || n.v === 'e' || n.v === 'i' || n.v === 'ę') ? 'gu' : 'g'; return; }
      s += PL_OUT[x.c] != null ? PL_OUT[x.c] : x.c;
    });
    return cut == null ? s : s.slice(0, cut);
  }
  function plWordPron(w) {
    const seg = plVoice(plSegments(w));
    // au, eu de palabras de fuera son una sola sílaba (AU-to, eu-RO-pa); en na-uczyć, za-uważyć no
    if (/^(au|eu)|eur|restaur|pauz|sauna/.test(w)) seg.forEach((x, i) => { if (x.v === 'u' && i && (seg[i - 1].v === 'a' || seg[i - 1].v === 'e')) seg[i] = { g: true, u: true }; });
    const syl = plSyllables(seg);
    let st = syl.length - 2;
    // -śmy, -ście y el «by» del condicional no cuentan: poz-NA-liś-my, ZHE-byś-my, CHCIE-li-byś-my, zro-BI-ła-by
    if (syl.length >= 3 && (PL_IKA.has(w) || /(li|ły)(śmy|ście)$/.test(w) || /^(że|gdy|a)by(śmy|ście)$/.test(w) || /(ła|ło|li|ły)by$/.test(w))) st = syl.length - 3;
    if (syl.length >= 4 && /(li|ły)by(śmy|ście)$/.test(w)) st = syl.length - 4;
    // Cada sílaba se escribe mirando el primer sonido de la siguiente (la g de «gie», la ł de «ło», la ę de «kę»).
    const parts = syl.map((sy, k) => {
      const tail = syl[k + 1] ? syl[k + 1][0] : null;
      return tail ? plSpell(sy.concat([tail]), sy.length) : plSpell(sy);
    });
    return syl.length < 2 ? parts.join('') : parts.map((p, k) => (k === st ? p.toUpperCase() : p)).join('-');
  }
  function plPron(text) {
    const toks = String(text || '').replace(/\s+(…|\.\.\.)/g, '$1').toLowerCase().normalize('NFC').replace(/[áàâä]/g, 'a').replace(/[éèêë]/g, 'e').replace(/[íìîï]/g, 'i').replace(/[úùûü]/g, 'u').replace(/[ôö]/g, 'o')
      .replace(/ñ/g, 'ń').split(/\s+/).filter(Boolean);
    const words = toks.map(t => { const m = /^[^\p{L}]*([\p{L}]+(?:-[\p{L}]+)*)([^\p{L}]*)$/u.exec(t); return m ? { w: m[1], tail: /…|\.\.\./.test(m[2]) ? '…' : /,/.test(m[2]) ? ',' : '' } : null; }).filter(Boolean);
    const out = [];
    words.forEach((x, i) => {
      const nx = words[i + 1];
      const firstNext = nx && !x.tail ? plVoice(plSegments(nx.w))[0] : null;
      if (x.w === 'w' || x.w === 'z') {
        // «w», «z»: van pegadas a la palabra siguiente y suenan sordas ante sorda (w Polsce = f POLS-tse)
        const sorda = firstNext && firstNext.c && PL_OBS.has(firstNext.c) && !!PL_VOICED[firstNext.c];
        out.push((x.w === 'w' ? (sorda ? 'f' : 'v') : (sorda ? 's' : 'z')) + x.tail);
        return;
      }
      out.push(x.w.split('-').map(plWordPron).join('-') + x.tail);
    });
    return out.join(' ');
  }

  // ---------- Palabra a palabra: qué significa cada palabra de una frase ----------
  // dic (CONTENT.<curso>.palabras): palabra en minúsculas → lo que significa; o varias palabras juntas → lo que significa
  // cada una en esa frase ([…], una por palabra) o el grupo entero (texto). Devuelve [[palabra, significado], …], o null
  // si falta alguna palabra (a medias confunde más que ayuda) o si sale una sola (eso ya lo dice la traducción). Sin
  // las notas entre paréntesis («(m.)»); los grupos no pasan de una coma o un punto a la palabra siguiente.
  const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  function glosas(dic, t) {
    if (!dic || typeof dic !== 'object' || !t) return null;
    const toks = [];
    for (const raw of String(t).replace(/\s*\([^)]*\)/g, '').split(/\s+/)) {
      const m = /[\p{L}\p{M}]+(?:['’-][\p{L}\p{M}]+)*/u.exec(raw);
      if (!m) { if (toks.length) toks[toks.length - 1].corte = true; continue; }
      if (m.index > 0 && toks.length) toks[toks.length - 1].corte = true;
      toks.push({ w: m[0], k: m[0].toLowerCase(), corte: m.index + m[0].length < raw.length });
    }
    const out = [];
    for (let i = 0; i < toks.length;) {
      let n = Math.min(4, toks.length - i);
      for (; n >= 2; n--) {
        const grupo = toks.slice(i, i + n);
        if (grupo.slice(0, -1).some(x => x.corte)) continue;
        const k = grupo.map(x => x.k).join(' '), v = hasOwn(dic, k) ? dic[k] : null;
        if (Array.isArray(v) && v.length === n && v.every(x => typeof x === 'string' && x)) { grupo.forEach((x, j) => out.push([x.w, v[j]])); break; }
        if (typeof v === 'string' && v) { out.push([grupo.map(x => x.w).join(' '), v]); break; }
      }
      if (n < 2) {
        const v = hasOwn(dic, toks[i].k) ? dic[toks[i].k] : null;
        if (typeof v !== 'string' || !v) return null;
        out.push([toks[i].w, v]); n = 1;
      }
      i += n;
    }
    return out.length >= 2 ? out : null;
  }
  // Todas las frases de un plan exprés (CONTENT.<curso>.express): tarjetas, ejemplos, lo que suena en las tablas, los
  // ejercicios con sus opciones y la sesión con ella. Son las que salen palabra a palabra, donde salgan: el plan es lo
  // que se ha revisado frase a frase (con otras frases, una palabra suelta puede querer decir otra cosa).
  function frasesDelPlan(x) {
    const out = [], add = t => { if (typeof t === 'string' && t.trim()) out.push(t); };
    for (const w of (x && x.semanas) || []) {
      const p = w.pareja;
      if (p) { (p.preguntas || []).forEach(q => add(q && q[0])); (p.frases || []).forEach(add); if (p.reto) add(p.reto[0]); }
      for (const l of w.lecciones || []) {
        (l.vocab || []).forEach(v => add(v && v[0]));
        (l.bloques || []).forEach(b => {
          if (b.t === 'ej') (b.items || []).forEach(it => add(it && it[0]));
          if (b.t === 'tabla') (b.filas || []).forEach(f => (b.audio || []).forEach(j => add(f[j])));
        });
        (l.ejercicios || []).forEach(e => { add(e.x); if (e.t === 'oir' || e.t === 'mc') (e.ops || []).forEach(add); });
      }
    }
    // Responder a la familia: lo que te dicen y lo que puedes contestar
    for (const p of (x && x.responder && x.responder.preguntas) || []) { add(p.q && p.q[0]); (p.r || []).forEach(r => add(r && r[0])); }
    // El ensayo de la noche: lo que dices tú en cada momento
    for (const m of (x && x.ensayo && x.ensayo.momentos) || []) (m.frases || []).forEach(f => add(f && f[0]));
    return out;
  }

  // ---------- Tu progreso, para que Claude sepa cómo vas (perfil/aprendizaje.json) ----------
  // Todo lo que hace falta para diagnosticar: lecciones, tarjetas (con su estado de repaso), aciertos por día y por
  // tipo de ejercicio, lo que fallas (y qué contestaste), repasos por día y minutos. Ni claves, ni nombres, ni chats.
  // drill: Audio para hablar (oyes el español y lo dices); pron: repetir una frase y comprobar la pronunciación (Repite y
  // grábate, Hablar a tu ritmo, Responder a la familia); resp: lo que contestaste en Responder a la familia.
  const TIPOS_EJ = { sig: 'significado', inv: 'al revés', oir: 'escucha', hueco: 'completa', orden: 'ordena', decir: 'dilo', corr: 'corrige', mc: 'elige', tarjeta: 'tarjeta', drill: 'dilo de oído', pron: 'pronuncia', resp: 'responde', piezas: 'piezas', entender: 'entender' };
  function tipoDeClave(k, t) {
    if (t) return t;
    let m;
    if ((m = /^card:.+:(\w+)$/.exec(k || ''))) return m[1];
    if ((m = /^ej:.+:(\w+)$/.exec(k || ''))) return m[1];
    if (/^rq:/.test(k || '')) return 'lectura';
    if (/^err:/.test(k || '')) return 'corr';
    if (/^pz:/.test(k || '')) return 'piezas';
    if ((m = /^rsp:.+:(e|d)$/.exec(k || ''))) return m[1] === 'e' ? 'entender' : 'resp';
    if (/^bus:/.test(k || '')) return 'decir';
    return 'lección';
  }
  function pctOf(n, ok) { return n ? Math.round(100 * ok / n) : null; }
  // Tacha nombres propios en todo el texto de un objeto (cada cadena, a cualquier profundidad): pares [nombre, etiqueta],
  // p. ej. ['Ania', '[ella]']. Coge el nombre con o sin tildes y en mayúsculas o minúsculas, y sus formas polacas
  // declinadas: la raíz sin la vocal final (Ania → Anię, Ani, Anią, Aniu; Ewa → Ewy, Ewę) o sin la e que cae
  // (Marek → Marka, Markiem), más hasta 3 letras. Las palabras de menos de 2 letras no se tachan.
  const ACENTO = { a: '[aáàâä]', e: '[eéèêë]', i: '[iíìîï]', o: '[oóòôö]', u: '[uúùûü]', n: '[nñ]', c: '[cç]' };
  function tacharNombres(obj, pares) {
    const res = [];
    for (const [nombre, etiqueta] of pares || []) {
      for (const w0 of String(nombre || '').split(/[^\p{L}]+/u)) {
        const w = w0.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
        if (w.length < 2) continue;
        const raices = new Set([w]);
        if (w.length >= 3 && /[aeiouy]$/.test(w)) raices.add(w.slice(0, -1));
        if (w.length >= 4 && /e[kcł]$/.test(w)) raices.add(w.slice(0, -2) + w.slice(-1));
        for (const r of raices) {
          const pat = Array.from(r).map(ch => ACENTO[ch] || ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('');
          res.push([new RegExp('(^|[^\\p{L}])' + pat + '\\p{L}{0,3}(?![\\p{L}])', 'giu'), String(etiqueta)]);
        }
      }
    }
    if (!res.length) return obj;
    // se tacha de la raíz más larga a la más corta, para que «Marka» no deje restos
    res.sort((a, b) => b[0].source.length - a[0].source.length);
    const fix = t => res.reduce((acc, [re, et]) => acc.replace(re, (m, pre) => pre + et), t);
    const walk = v => (typeof v === 'string' ? fix(v) : Array.isArray(v) ? v.map(walk)
      : v && typeof v === 'object' ? Object.keys(v).reduce((o, k) => { o[k] = walk(v[k]); return o; }, {}) : v);
    return walk(obj);
  }

  function aprendizajePayload(o) {
    const hoyN = dayNum(o.hoy), desde = n => dayStr(hoyN - n + 1);
    const idiomas = {};
    for (const x of o.idiomas || []) {
      const lec = x.lecciones || [], hechas = lec.filter(l => l.hecha).sort((a, b) => (a.hecha < b.hecha ? -1 : a.hecha > b.hecha ? 1 : 0));
      const cards = x.tarjetas || [], vistas = cards.filter(c => c.st);
      const st = c => c.st, venceHoy = vistas.filter(c => st(c)[0] <= hoyN).length;
      const lista = vistas.map(c => ({
        t: c.t, es: c.es, origen: c.src, entender: c.rec ? true : undefined,
        vence: dayStr(st(c)[0]), intervalo: st(c)[1], facilidad: st(c)[2], repeticiones: st(c)[3], fallos: st(c)[4], ultima: st(c)[5] != null ? dayStr(st(c)[5]) : null,
        // Lo que sabes (la app): cuesta, casi o sale; y lo que ha dicho del español (veces, bien a la primera, la última vez)
        grupo: c.g || undefined, dicha: c.dx ? { veces: c.dx.n, bien: c.dx.ok, ultima: c.dx.ult } : undefined
      })).sort((a, b) => (b.fallos - a.fallos) || (a.facilidad - b.facilidad) || (a.vence < b.vence ? -1 : 1));
      const ejs = x.ejs || {}, porDia = {}, sumTipo = {};
      let n7 = 0, ok7 = 0, n30 = 0, ok30 = 0;
      for (const d of Object.keys(ejs).sort()) {
        const e = ejs[d] || {}, pt = {};
        for (const [t, v] of Object.entries(e.t || {})) {
          pt[TIPOS_EJ[t] || t] = { n: v[0], ok: v[1] };
          if (d >= desde(30)) { const s = sumTipo[TIPOS_EJ[t] || t] || (sumTipo[TIPOS_EJ[t] || t] = { n: 0, ok: 0 }); s.n += v[0]; s.ok += v[1]; }
        }
        porDia[d] = Object.assign({ n: e.n || 0, ok: e.ok || 0, pct: pctOf(e.n, e.ok) }, Object.keys(pt).length ? { porTipo: pt } : {});
        if (d >= desde(7)) { n7 += e.n || 0; ok7 += e.ok || 0; }
        if (d >= desde(30)) { n30 += e.n || 0; ok30 += e.ok || 0; }
      }
      for (const k of Object.keys(sumTipo)) sumTipo[k].pct = pctOf(sumTipo[k].n, sumTipo[k].ok);
      const rev = {}, G = ['otraVez', 'dificil', 'bien', 'facil'];
      for (const d of Object.keys(x.rev || {}).sort()) { const r = x.rev[d] || []; rev[d] = { n: r[0] || 0 }; G.forEach((g, i) => { rev[d][g] = r[i + 1] || 0; }); }
      const f = x.fallos || {};
      const fallos = Object.keys(f).map(k => ({ tipo: TIPOS_EJ[tipoDeClave(k, f[k].t)] || tipoDeClave(k, f[k].t), pregunta: f[k].q, respuesta: f[k].a, dijiste: f[k].x || undefined, noLoSe: f[k].ns ? true : undefined, pista: f[k].pi ? true : undefined, veces: f[k].n || 1, ultima: f[k].d, clave: k }))
        .sort((a, b) => (b.veces - a.veces) || (a.ultima < b.ultima ? 1 : -1));
      const min = x.min || {}, minDia = {};
      let m7 = 0, m14 = 0, mTot = 0;
      for (const d of Object.keys(min).sort()) {
        const seg = Object.values(min[d] || {}).reduce((a, b) => a + (Number(b) || 0), 0);
        if (!seg) continue;
        mTot += seg;
        if (d >= desde(7)) m7 += seg;
        if (d >= desde(14)) m14 += seg;
        if (d >= desde(60)) { const pa = {}; for (const [k, v] of Object.entries(min[d])) if (v) pa[k] = Math.round(v / 60 * 10) / 10; minDia[d] = Object.assign({ total: Math.round(seg / 60 * 10) / 10 }, { porActividad: pa }); }
      }
      const dias14 = Object.keys(min).filter(d => d >= desde(14) && Object.values(min[d] || {}).some(v => v > 0)).length;
      const ult = hechas[hechas.length - 1];
      idiomas[x.id] = {
        nombre: x.nombre, estado: x.estado, inicio: x.inicio,
        resumen: {
          leccionesHechas: hechas.length, ultimaLeccion: ult ? ult.titulo + ' (' + ult.hecha + ')' : null, siguiente: x.siguiente ? x.siguiente.titulo : null,
          tarjetasVistas: vistas.length, pendientesHoy: venceHoy, aciertos7: pctOf(n7, ok7), ejercicios7: n7,
          minutos7: Math.round(m7 / 60), diasConEstudio14: dias14, fallosAbiertos: Object.keys(f).length
        },
        lecciones: {
          hechas: hechas.map(l => Object.assign({ id: l.id, titulo: l.titulo, fecha: l.hecha }, l.dia ? { dia: l.dia } : {}, l.res ? { aciertos: l.res.ok + '/' + l.res.n } : {}, l.res && l.res.rep ? { repaso: l.res.rep.ok + '/' + l.res.rep.n } : {})),
          aMedias: lec.filter(l => !l.hecha && l.paso && l.paso !== 'aprende').map(l => ({ id: l.id, titulo: l.titulo, paso: l.paso, ejercicio: l.ejercicio || undefined })),
          siguiente: x.siguiente || null, total: lec.length
        },
        // la fecha: la app guarda cada lectura leída como {d: fecha}
        lecturas: { hechas: (x.lecturas || []).filter(r => r.hecha).map(r => ({ id: r.id, titulo: r.titulo, fecha: typeof r.hecha === 'object' ? r.hecha.d || null : r.hecha })) },
        tarjetas: {
          total: cards.length, vistas: vistas.length, sinEstrenar: cards.length - vistas.length,
          aprendiendo: vistas.filter(c => st(c)[1] < 21).length, consolidadas: vistas.filter(c => st(c)[1] >= 21).length,
          pendientesHoy: venceHoy, nuevasHoy: x.nuevasHoy || 0, nuevasPorDia: x.nuevasDia,
          conFallos: vistas.filter(c => st(c)[4] > 0).length,
          loQueSabes: vistas.some(c => c.g) ? { salen: vistas.filter(c => c.g === 'sale').length, casi: vistas.filter(c => c.g === 'casi').length, cuestan: vistas.filter(c => c.g === 'cuesta').length,
            sinDecir: vistas.filter(c => c.g === 'casi' && !c.rec && !c.dx).length } : undefined,
          lista
        },
        repasos: rev,
        ejercicios: { aciertos7: { n: n7, ok: ok7, pct: pctOf(n7, ok7) }, aciertos30: { n: n30, ok: ok30, pct: pctOf(n30, ok30) }, porTipo30: sumTipo, porDia },
        fallos,
        correcciones: (x.err || []).map(e => ({ dijiste: e.dijiste || undefined, mejor: e.mejor, explicacion: e.exp || undefined, origen: e.src || undefined, fecha: e.d || undefined, superado: e.dom ? true : undefined })),
        // lo último que has hecho, en orden: cada ejercicio (y cada tarjeta) con lo que contestaste si fallaste (o
        // noLoSe, si le diste a «No lo sé»; pista, si en «Dilo» pediste las primeras letras), lo que tardaste (segundos:
        // en las tarjetas, hasta darle la vuelta) y, si lo dijiste en voz alta, cuánto se parecía (0-100)
        intentos: (x.hist || []).filter(h => h && h.t).slice(-500).map(h => Object.assign({ cuando: new Date(h.t).toISOString(), tipo: TIPOS_EJ[h.ty] || h.ty || '', ok: !!h.ok, clave: h.k || '' },
          h.x ? { dijiste: h.x } : {}, h.q ? { pregunta: h.q } : {}, h.a ? { respuesta: h.a } : {}, h.m ? { como: h.m } : {}, h.s ? { donde: h.s } : {},
          h.ns ? { noLoSe: true } : {}, h.pi ? { pista: true } : {}, h.yo ? { decidioEl: true } : {}, h.ms > 0 ? { segundos: Math.round(h.ms / 100) / 10 } : {}, typeof h.p === 'number' ? { parecido: h.p } : {})),
        // las palabras que ha tocado para ver qué significaban (y que le vuelven a salir en Consolidar hasta que las
        // diga bien dos veces): la última primero
        palabrasBuscadas: Object.values(x.buscadas || {}).filter(b => b && b.w).sort((a, b) => ((b.u || '') > (a.u || '') ? 1 : (b.u || '') < (a.u || '') ? -1 : (b.n || 0) - (a.n || 0))).slice(0, 150)
          .map(b => Object.assign({ palabra: b.w, veces: b.n || 1, primera: b.d || null, ultima: b.u || null, aciertos: b.ok || 0 }, b.m ? { significa: b.m } : {}, b.f ? { frase: b.f } : {}, b.es ? { traduccion: b.es } : {})),
        // cómo te entiende el micro cada frase, de la peor a la mejor: veces, cuántas bien (≥ 60), la nota media y la
        // última (0-100), el último día y lo último que oyó cuando no fue perfecto
        pronunciacion: Object.values(x.pron || {}).filter(p => p && p.t && p.n > 0)
          .map(p => Object.assign({ frase: p.t, intentos: p.n, bien: p.ok || 0, media: Math.round((p.s || 0) / p.n), ultima: p.u, fecha: p.d || null }, p.x ? { dijiste: p.x } : {}))
          .sort((a, b) => (a.media - b.media) || (b.intentos - a.intentos) || (a.frase < b.frase ? -1 : 1)),
        minutos: { ultimos7: Math.round(m7 / 60), ultimos14: Math.round(m14 / 60), total: Math.round(mTot / 60), porDia: minDia },
        pareja: x.par ? { sesiones: x.par.n || 0, ultima: x.par.ultima || null } : undefined,
        controles: x.ctrl && Object.keys(x.ctrl).length ? x.ctrl : undefined
      };
    }
    const out = {
      formato: 'glossa-aprendizaje', version: 1, app: 'Glossa', glossa: o.version || '', exportado: new Date(o.ahoraMs).toISOString(),
      hoy: o.hoy, zona: o.zona || '', racha: o.racha || 0, ajustes: o.ajustes || {}, plan: o.plan || null, idiomas
    };
    // tu nombre, el de ella y los de su familia no salen del móvil: se tachan en todo lo que se sube
    return o.tachar ? tacharNombres(out, o.tachar) : out;
  }

  const api = { DAY_MS, localDateStr, dayNum, dayStr, todayNum, weekOf, weekRange, dayLabel, schedule, intervalLabel,
    tokenizeLatin, latinWordToSpanish, latinToSpanish, greekToSpanish, modernizeLatin, stripMacrons, normKey, foldKey, words, normSentence,
    shuffle, hash, wordCount, lev, similarity, ordenVale, bestMatch, typedMatch, plFold, plVariantes, simOido, mejorOido, sinIntentos, llegaAlFinal, notasPl, alinear, porPracticar, dictForm, spokenText, soundKey, sameSound, senses, shareSense, extractJSON,
    addTramo, kairosPayload, base64Utf8, plPron, glosas, frasesDelPlan, aprendizajePayload, tacharNombres };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Core = api;
})(typeof window !== 'undefined' ? window : globalThis);
