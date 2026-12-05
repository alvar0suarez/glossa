// Glossa · lo que estudias, a tu repo privado: para Kairós (el calendario del dueño) y para Claude.
// Dos ficheros, cada uno con su versión (sha), su huella y su estado:
// · perfil/expediente.json — para Kairós: tus ratos —idioma, actividad y de qué hora a qué hora—, nada más
//   (Core.kairosPayload). Kairós pinta a su hora lo que haces en cada app, pero el móvil solo ve que Glossa está
//   abierta: el idioma lo sabe Glossa.
// · perfil/aprendizaje.json — para Claude: cómo vas (lecciones, tarjetas, aciertos, fallos y qué contestaste,
//   minutos; Core.aprendizajePayload), para que en una sesión con ese repo pueda decirte cómo vas y ajustar el
//   plan. Sin claves, sin nombres y sin conversaciones. Se puede apagar en Ajustes.
// El repo de Glossa es público (es la web que se instala), por eso esto va a otro. El token vive solo en este
// móvil (localStorage, fuera de la copia de seguridad) y solo hace falta que pueda escribir en ESE repo.
(function (root) {
  'use strict';
  const LS = 'kairos:'; // sin «glossa:»: Store carga esas claves de localStorage como documentos
  const REPO = 'alvar0suarez/glossa-perfil';
  const FICHEROS = {
    expediente: { ruta: 'perfil/expediente.json', msg: 'Glossa: lo estudiado' },
    aprendizaje: { ruta: 'perfil/aprendizaje.json', msg: 'Glossa: cómo voy' }
  };
  // Las claves del primero son las de siempre (sha, huella, estado); las del resto llevan su nombre (sha:aprendizaje).
  const kf = (k, cual) => (!cual || cual === 'expediente' ? k : k + ':' + cual);
  const API = 'https://api.github.com/repos/';

  function leer(k, def) { try { const v = root.localStorage.getItem(LS + k); return v == null ? def : v; } catch (e) { return def; } }
  function guardar(k, v) {
    try { if (v == null || v === '') root.localStorage.removeItem(LS + k); else root.localStorage.setItem(LS + k, String(v)); } catch (e) { /* solo esta vez */ }
  }

  // Lo que dice GitHub, en palabras: un 404 puede ser «no existe» o «el token no lo ve», y GitHub no distingue.
  function porQue(status) {
    if (status === 401) return 'GitHub no acepta el token: ¿está bien copiado o ha caducado?';
    if (status === 403) return 'El token no puede escribir en ese repo: dale «Contents: Read and write».';
    if (status === 404) return 'GitHub no ve ese repo con ese token: ¿existe, y el token lo incluye?';
    if (status === 409 || status === 422) return 'GitHub no ha dejado escribir el fichero; se reintenta la próxima vez.';
    return 'GitHub ha contestado ' + status + '; se reintenta la próxima vez.';
  }

  const subiendo = {};
  let cola = Promise.resolve();   // de uno en uno: dos escrituras a la vez en el mismo repo chocan (409)

  const Kairos = {
    REPO,
    repo() { return leer('repo', REPO); },
    token() { return leer('token', ''); },
    setRepo(v) {
      const t = String(v || '').trim().replace(/^https:\/\/github\.com\//, '').replace(/\/+$/, '');
      guardar('repo', t === REPO ? '' : t);
      for (const f in FICHEROS) guardar(kf('sha', f), '');
    },
    setToken(v) { guardar('token', String(v || '').trim()); for (const f in FICHEROS) guardar(kf('huella', f), ''); },
    repoValido() { return /^[\w.-]+\/[\w.-]+$/.test(this.repo()); },
    listo() { return !!this.token() && this.repoValido(); },
    // {at: ms, ok: bool, msg: texto} de la última vez que se intentó subir ese fichero.
    estado(cual) { try { return JSON.parse(leer(kf('estado', cual), 'null')); } catch (e) { return null; } },
    _estado(cual, ok, msg) { guardar(kf('estado', cual), JSON.stringify({ at: Date.now(), ok, msg })); },
    // La huella de lo último que se subió: sin nada nuevo, no se vuelve a subir.
    huella(cual) { return leer(kf('huella', cual), ''); },

    // Sube `payload` al fichero `cual` ('expediente' si no se dice) si hay algo nuevo (o si `forzar`). Devuelve
    // true si se subió. Nunca lanza: lo que pasa se queda en `estado(cual)` para enseñarlo en Ajustes.
    async publicar(payload, huella, forzar, cual) {
      cual = FICHEROS[cual] ? cual : 'expediente';
      if (!this.listo()) return false;
      if (!forzar && huella && huella === this.huella(cual)) return false;
      if (subiendo[cual]) return subiendo[cual];
      const p = cola.then(() => this._subir(payload, huella, cual));
      cola = p.catch(() => false);
      subiendo[cual] = p.finally(() => { subiendo[cual] = null; });
      return subiendo[cual];
    },
    async _subir(payload, huella, cual) {
      const F = FICHEROS[cual], url = API + this.repo() + '/contents/' + F.ruta;
      const h = { Authorization: 'Bearer ' + this.token(), Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
      const contenido = root.Core.base64Utf8(JSON.stringify(payload, null, 1));
      const poner = sha => fetch(url, {
        method: 'PUT',
        headers: Object.assign({ 'Content-Type': 'application/json' }, h),
        body: JSON.stringify(Object.assign({ message: F.msg, content: contenido }, sha ? { sha } : {}))
      });
      try {
        // Para escribir encima hay que decir qué versión se pisa (su sha): la de la última vez, y si GitHub dice
        // que no es esa (o que falta), se pregunta la de ahora y se reintenta una vez.
        let r = await poner(leer(kf('sha', cual), ''));
        if (r.status === 409 || r.status === 422) {
          const g = await fetch(url, { headers: h, cache: 'no-store' });
          if (!g.ok && g.status !== 404) { this._estado(cual, false, porQue(g.status)); return false; }
          r = await poner(g.ok ? ((await g.json()) || {}).sha || '' : '');
        }
        if (!r.ok) { this._estado(cual, false, porQue(r.status)); return false; }
        const j = await r.json().catch(() => null);
        guardar(kf('sha', cual), (j && j.content && j.content.sha) || '');
        if (huella) guardar(kf('huella', cual), huella);
        this._estado(cual, true, 'Subido');
        return true;
      } catch (e) {
        this._estado(cual, false, 'Sin conexión: se sube en cuanto la haya.');
        return false;
      }
    }
  };

  root.Kairos = Kairos;
})(typeof window !== 'undefined' ? window : globalThis);
