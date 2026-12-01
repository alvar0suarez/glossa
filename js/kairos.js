// Glossa · lo que estudias, para Kairós (el calendario del dueño).
// Kairós pinta a su hora lo que haces en cada app («a esa hora, ese día, estaba con el polaco»), pero el
// móvil solo ve que Glossa está abierta: el idioma lo sabe Glossa. Así que Glossa sube sus ratos —idioma,
// actividad y de qué hora a qué hora— a un repo PRIVADO del dueño, y Kairós los lee de ahí. Nada más: ni
// tarjetas, ni errores, ni conversaciones (Core.kairosPayload). El repo de Glossa es público (es la web que
// se instala), por eso esto va a otro.
// El token vive solo en este móvil (localStorage, fuera de la copia de seguridad) y solo hace falta que
// pueda escribir en ESE repo.
(function (root) {
  'use strict';
  const LS = 'kairos:'; // sin «glossa:»: Store carga esas claves de localStorage como documentos
  const REPO = 'alvar0suarez/glossa-perfil';
  const RUTA = 'perfil/expediente.json';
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

  let subiendo = null;

  const Kairos = {
    REPO,
    repo() { return leer('repo', REPO); },
    token() { return leer('token', ''); },
    setRepo(v) {
      const t = String(v || '').trim().replace(/^https:\/\/github\.com\//, '').replace(/\/+$/, '');
      guardar('repo', t === REPO ? '' : t);
      guardar('sha', '');
    },
    setToken(v) { guardar('token', String(v || '').trim()); guardar('huella', ''); },
    repoValido() { return /^[\w.-]+\/[\w.-]+$/.test(this.repo()); },
    listo() { return !!this.token() && this.repoValido(); },
    // {at: ms, ok: bool, msg: texto} de la última vez que se intentó.
    estado() { try { return JSON.parse(leer('estado', 'null')); } catch (e) { return null; } },
    _estado(ok, msg) { guardar('estado', JSON.stringify({ at: Date.now(), ok, msg })); },
    // La huella de lo último que se subió: sin nada nuevo, no se vuelve a subir.
    huella() { return leer('huella', ''); },

    // Sube `payload` si hay algo nuevo (o si `forzar`). Devuelve true si se subió. Nunca lanza: lo que pasa
    // se queda en `estado()` para enseñarlo en Ajustes.
    async publicar(payload, huella, forzar) {
      if (!this.listo()) return false;
      if (!forzar && huella && huella === this.huella()) return false;
      if (subiendo) return subiendo;
      subiendo = this._subir(payload, huella).finally(() => { subiendo = null; });
      return subiendo;
    },
    async _subir(payload, huella) {
      const url = API + this.repo() + '/contents/' + RUTA;
      const h = { Authorization: 'Bearer ' + this.token(), Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
      const contenido = root.Core.base64Utf8(JSON.stringify(payload, null, 1));
      const poner = sha => fetch(url, {
        method: 'PUT',
        headers: Object.assign({ 'Content-Type': 'application/json' }, h),
        body: JSON.stringify(Object.assign({ message: 'Glossa: lo estudiado', content: contenido }, sha ? { sha } : {}))
      });
      try {
        // Para escribir encima hay que decir qué versión se pisa (su sha): la de la última vez, y si GitHub dice
        // que no es esa (o que falta), se pregunta la de ahora y se reintenta una vez.
        let r = await poner(leer('sha', ''));
        if (r.status === 409 || r.status === 422) {
          const g = await fetch(url, { headers: h, cache: 'no-store' });
          if (!g.ok && g.status !== 404) { this._estado(false, porQue(g.status)); return false; }
          r = await poner(g.ok ? ((await g.json()) || {}).sha || '' : '');
        }
        if (!r.ok) { this._estado(false, porQue(r.status)); return false; }
        const j = await r.json().catch(() => null);
        guardar('sha', (j && j.content && j.content.sha) || '');
        if (huella) guardar('huella', huella);
        this._estado(true, 'Subido');
        return true;
      } catch (e) {
        this._estado(false, 'Sin conexión: se sube en cuanto la haya.');
        return false;
      }
    }
  };

  root.Kairos = Kairos;
})(typeof window !== 'undefined' ? window : globalThis);
