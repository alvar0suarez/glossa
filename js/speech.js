// Glossa · voz: lectura en voz alta (TTS), reconocimiento de voz (STT) y grabadora.
(function (root) {
  'use strict';
  const synth = root.speechSynthesis;
  const tagOf = v => String(v.lang || '').replace('_', '-').toLowerCase();
  const VP = () => root.VozPro;

  // Lectura en voz alta. Si hay voces premium (js/voz-pro.js) para ese idioma, suenan ellas; si fallan, la voz del móvil.
  // Una sola cola para las dos: sin o.queue se corta lo que esté sonando; con o.queue se espera a que acabe.
  // o.onend llega siempre una sola vez (al acabar, con error, al parar o por tiempo).
  const TTS = {
    ok: !!(synth && root.SpeechSynthesisUtterance), voices: [], safety: null, onvoices: null, cola: [], actual: null,
    muted: false, // modo silencio: no suena nada, pero onend llega igual para que nada se quede esperando
    load() {
      if (!this.ok) return;
      const set = () => { try { this.voices = synth.getVoices() || []; } catch (e) { this.voices = []; } if (this.onvoices) this.onvoices(); };
      set();
      try { synth.addEventListener('voiceschanged', set); } catch (e) { /* sin evento */ }
    },
    list(prefix) { return this.voices.filter(v => tagOf(v).indexOf(prefix) === 0); },
    pick(tag, pref) {
      const t = tag.toLowerCase(), list = this.list(t.slice(0, 2));
      return list.find(v => v.name === pref) ||
        list.find(v => tagOf(v) === t && /google/i.test(v.name)) ||
        list.find(v => tagOf(v) === t) || list.find(v => /google/i.test(v.name)) || list[0] || null;
    },
    speak(text, tag, o) {
      o = o || {};
      if (this.muted) { setTimeout(() => { if (o.onend) o.onend(); }, 0); return; }
      const job = { text, tag, o, done: false, cut: false, timer: 0 };
      job.end = () => {
        if (job.done) return;
        job.done = true;
        clearTimeout(job.timer);
        if (this.actual === job) this.actual = null;
        try { if (o.onend) o.onend(); } finally { this._next(); }
      };
      if (!o.queue) this._cut();
      this.cola.push(job);
      this._next();
    },
    stop() { clearTimeout(this.safety); this._cut(); },
    _next() {
      if (this.actual) return;
      const job = this.cola.shift();
      if (!job) return;
      this.actual = job;
      this._run(job);
    },
    // Corta lo que suena y vacía la cola. Sus onend llegan justo después, como con speechSynthesis.cancel().
    _cut() {
      const jobs = (this.actual ? [this.actual] : []).concat(this.cola.splice(0));
      this.actual = null;
      jobs.forEach(j => { j.cut = true; clearTimeout(j.timer); });
      const vp = VP();
      if (vp && vp.stop) { try { vp.stop(); } catch (e) { /* nada */ } }
      if (this.ok) { try { synth.cancel(); } catch (e) { /* nada */ } }
      jobs.forEach(j => setTimeout(j.end, 0));
    },
    _run(job) {
      const clean = String(job.text || '').replace(/[…«»"“”]/g, ' ').replace(/—/g, ', ').trim();
      if (!clean) { job.timer = setTimeout(job.end, 300); return; }
      const vp = VP();
      let pro = false;
      try { pro = !!(vp && vp.enabledFor && vp.enabledFor(job.tag)); } catch (e) { pro = false; }
      if (!pro) { this._device(job, clean); return; }
      const device = () => { if (!job.done && !job.cut && this.actual === job) this._device(job, clean); };
      let p = null;
      try { p = vp.speak(clean, job.tag, { rate: job.o.rate, onend: why => { if (why !== 'fail' && !job.cut) job.end(); } }); } catch (e) { p = null; }
      Promise.resolve(p).then(ok => { if (!ok) device(); }, device);
      // red de seguridad por si las voces premium no avisaran nunca
      job.timer = setTimeout(() => { if (this.actual === job) { try { vp.stop(); } catch (e) { /* nada */ } } job.end(); }, 30000 + clean.length * 250);
    },
    _device(job, clean) {
      const o = job.o;
      clearTimeout(job.timer);
      if (!this.ok) { job.timer = setTimeout(job.end, 300); return; }
      try {
        const u = new root.SpeechSynthesisUtterance(clean);
        u.lang = job.tag;
        const v = this.pick(job.tag, o.voice); if (v) u.voice = v;
        u.rate = o.rate || 0.9;
        u.onend = job.end; u.onerror = job.end;
        if (!o.queue) synth.cancel();
        synth.speak(u);
        this.safety = job.timer = setTimeout(job.end, 2000 + clean.length * 120 / u.rate);
      } catch (e) { job.timer = setTimeout(job.end, 300); }
    }
  };

  const SR = root.SpeechRecognition || root.webkitSpeechRecognition;
  // Errores tras los que no tiene sentido volver a escuchar.
  const FATAL = /^(not-allowed|service-not-allowed|no-support|audio-capture|language-not-supported|network|start-failed)$/;
  // Un trozo: una sesión del reconocedor, que acaba en cuanto te callas un momento (o a los o.maxMs). Si o.silencioMs y
  // en ese tiempo no oye nada, acaba antes. cb({ alts, err }): lo que ha entendido (hasta 5 maneras) o el error.
  function trozo(tag, o, cb) {
    let r;
    try { r = new SR(); } catch (e) { setTimeout(() => cb({ alts: [], err: 'no-support' }), 0); return { stop() {} }; }
    r.lang = tag; r.interimResults = !!o.parcial; r.maxAlternatives = 5; r.continuous = false;
    let done = false, got = [], interim = '', oyo = false, timer = null, timer2 = null;
    const finish = err => {
      if (done) return; done = true; clearTimeout(timer); clearTimeout(timer2);
      if (!got.length && interim) got = [interim];
      cb({ alts: got, err: got.length ? null : err || 'no-speech' });
    };
    r.onresult = ev => {
      oyo = true; clearTimeout(timer2);
      const res = ev.results[ev.results.length - 1];
      if (!res) return;
      if (res.isFinal === false) { if (res[0] && res[0].transcript) { interim = res[0].transcript; if (o.parcial) o.parcial(interim); } return; }
      const alts = [];
      for (let i = 0; i < res.length; i++) if (res[i] && res[i].transcript) alts.push(res[i].transcript);
      if (alts.length) got = alts;
    };
    r.onspeechstart = () => { oyo = true; clearTimeout(timer2); };
    r.onerror = ev => finish((ev && ev.error) || 'error');
    r.onend = () => finish(null);
    const ctl = { stop() { try { r.stop(); } catch (e) { finish('aborted'); } } };
    timer = setTimeout(() => ctl.stop(), o.maxMs || 8000);
    if (o.silencioMs) timer2 = setTimeout(() => { if (!oyo) { finish('no-speech'); try { r.abort(); } catch (e) { /* nada */ } } }, o.silencioMs);
    try { r.start(); } catch (e) { finish('start-failed'); }
    return ctl;
  }
  // Lo oído en varios trozos, junto: las maneras de entender cada uno, combinadas (como mucho 27).
  function junta(trozos) {
    let out = [''];
    trozos.forEach((alts, i) => {
      const k = trozos.length - i <= 3 ? 3 : 1, nx = [];
      for (const a of out) for (const b of alts.slice(0, k)) nx.push((a + ' ' + b).trim());
      out = nx.slice(0, 27);
    });
    return out.filter(Boolean);
  }
  const STT = {
    ok: !!SR, current: null,
    parte: 0, // el trozo que va (0, el primero): para las pruebas
    // Escucha una frase. o.onresult(alternativas[]), o.onerror(código), o.onend(); stop() acaba con lo oído.
    // Con o.basta(alternativas), sin prisa: te espera a que empieces (hasta o.maxMs) y, como el reconocedor del móvil se
    // corta en cuanto te paras a pensar, si lo oído aún no basta vuelve a escuchar y lo junta («wszystko było» …
    // «pyszne»), mientras no estés callado más de o.pausaMs. o.onparcial(texto): lo que va oyendo.
    listen(tag, o) {
      o = o || {};
      this.stop();
      if (!SR) { setTimeout(() => { if (o.onerror) o.onerror('no-support'); if (o.onend) o.onend(); }, 0); return { stop() {} }; }
      const paciente = typeof o.basta === 'function', total = o.maxMs || 8000, t0 = Date.now(), trozos = [];
      let cur = null, parado = false, acabado = false, ultimoErr = null, vacios = 0, n = 0;
      const ctl = { stop: () => { parado = true; if (cur) cur.stop(); else fin(); } };
      const fin = () => {
        if (acabado) return; acabado = true;
        if (this.current === ctl) this.current = null;
        this.parte = 0;
        const alts = junta(trozos);
        if (alts.length) { if (o.onresult) o.onresult(alts); } else if (o.onerror) o.onerror(ultimoErr || 'no-speech');
        if (o.onend) o.onend();
      };
      const otro = () => {
        const queda = total - (Date.now() - t0);
        this.parte = n++;
        cur = trozo(tag, {
          maxMs: Math.max(1000, queda),
          silencioMs: paciente && trozos.length ? o.pausaMs || 3000 : 0,
          parcial: o.onparcial ? t => { if (!acabado) o.onparcial(junta(trozos.concat([[t]]))[0] || t); } : null
        }, res => {
          cur = null;
          if (res.alts.length) { trozos.push(res.alts); vacios = 0; } else { ultimoErr = res.err; vacios++; }
          if (acabado) return;
          const queda2 = total - (Date.now() - t0);
          const seguir = paciente && !parado && queda2 > 1500 && !FATAL.test(res.err || '') &&
            (res.alts.length ? !o.basta(junta(trozos)) : !trozos.length && vacios < 3);
          if (seguir) otro(); else fin();
        });
      };
      this.current = ctl;
      otro();
      return ctl;
    },
    stop() { if (this.current) { const c = this.current; this.current = null; c.stop(); } }
  };

  const REC = {
    ok: !!(root.navigator && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && root.MediaRecorder),
    mr: null, chunks: [], stream: null,
    get active() { return !!this.mr; },
    async start() {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.chunks = [];
      this.mr = new root.MediaRecorder(this.stream);
      this.mr.ondataavailable = e => { if (e.data && e.data.size) this.chunks.push(e.data); };
      this.mr.start();
    },
    stop() {
      return new Promise(resolve => {
        const mr = this.mr;
        if (!mr) { resolve(null); return; }
        mr.onstop = () => {
          const blob = new Blob(this.chunks, { type: mr.mimeType || 'audio/webm' });
          if (this.stream) this.stream.getTracks().forEach(t => t.stop());
          this.mr = null; this.stream = null;
          resolve(blob.size ? URL.createObjectURL(blob) : null);
        };
        try { mr.stop(); } catch (e) { this.mr = null; resolve(null); }
      });
    },
    cancel() { if (this.mr) { try { this.mr.stop(); } catch (e) { /* nada */ } } if (this.stream) this.stream.getTracks().forEach(t => t.stop()); this.mr = null; this.stream = null; }
  };

  root.Voice = { TTS, STT, REC };
})(window);
