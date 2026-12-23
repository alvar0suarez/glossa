// Consolidar polaco. No se guarda audio. Una palabra se evalúa en cada destreza por separado.
(function (root) {
  'use strict';
  const banco = [
    // Palabra, significado, dos alternativas, dos situaciones con preguntas de comprensión.
    ['rodzice', 'padres', 'abuelos', 'hermanos',
      ['Kto przyjedzie jutro? Moi rodzice.', '¿Quién viene mañana?', 'Sus padres', 'Sus abuelos', 'Sus vecinos', '¿Quién viene mañana? Mis padres.'],
      ['Rodzice są już w domu, a my jeszcze w sklepie.', '¿Quién está ya en casa?', 'Los padres', 'Los que hablan', 'Todos', 'Los padres ya están en casa y nosotros todavía en la tienda.']],
    ['woda', 'agua', 'leche', 'zumo',
      ['Czy jest jeszcze woda? Tak, na stole.', '¿Qué queda en la mesa?', 'Agua', 'Pan', 'Café', '¿Queda agua? Sí, en la mesa.'],
      ['To nie jest sok, to woda z cytryną.', '¿Qué bebida es?', 'Agua con limón', 'Zumo de limón', 'Té con limón', 'No es zumo, es agua con limón.']],
    ['wolniej', 'más despacio', 'más alto', 'más rápido',
      ['Nie rozumiem. Możesz mówić trochę wolniej?', '¿Qué le pide a la otra persona?', 'Que hable más despacio', 'Que suba la voz', 'Que cambie de idioma', 'No entiendo. ¿Puedes hablar un poco más despacio?'],
      ['Idźcie wolniej, babcia jest jeszcze daleko.', '¿Qué tienen que cambiar?', 'El ritmo al caminar', 'El destino', 'La hora de salida', 'Andad más despacio, la abuela todavía está lejos.']],
    ['jutro', 'mañana (el día siguiente)', 'hoy', 'ayer',
      ['Kiedy wracasz? Jutro po obiedzie.', '¿Cuándo vuelve?', 'Mañana después de comer', 'Hoy antes de comer', 'Esta noche', '¿Cuándo vuelves? Mañana después de comer.'],
      ['Dzisiaj nie mam czasu. Może jutro?', '¿Para cuándo lo propone?', 'Para mañana', 'Para hoy', 'Para el fin de semana', 'Hoy no tengo tiempo. ¿Quizá mañana?']],
    ['prezent', 'regalo', 'recuerdo', 'paquete',
      ['To prezent dla babci. Schowaj go, proszę.', '¿Qué hay que esconder?', 'El regalo de la abuela', 'Las llaves de casa', 'La compra', 'Es un regalo para la abuela. Escóndelo, por favor.'],
      ['Masz już prezent dla Kasi? Tak, książkę.', '¿Para qué es el libro?', 'Es un regalo para Kasia', 'Es de la biblioteca', 'Es para leer en casa', '¿Ya tienes regalo para Kasia? Sí, un libro.']],
    ['pociąg', 'tren', 'avión', 'autobús',
      ['O której mamy pociąg? O ósmej.', '¿Qué sale a las ocho?', 'El tren', 'El autobús', 'El avión', '¿A qué hora tenemos el tren? A las ocho.'],
      ['Pociąg się spóźni. Poczekamy na dworcu.', '¿Por qué van a esperar?', 'El tren se retrasa', 'Han perdido el tren', 'Se han equivocado de estación', 'El tren se retrasará. Esperaremos en la estación.']],
    ['naprawdę', 'de verdad', 'a lo mejor', 'por supuesto',
      ['Przyjeżdżam w sobotę. Naprawdę? Ale fajnie!', '¿Cómo recibe la noticia?', 'Con sorpresa y alegría', 'Con enfado', 'Con indiferencia', 'Llego el sábado. ¿De verdad? ¡Qué bien!'],
      ['Naprawdę nie chcesz kawy? Nie, dziękuję.', '¿Qué está confirmando?', 'Que de verdad no quiere café', 'Que prefiere café con leche', 'Que quiere otra taza', '¿De verdad no quieres café? No, gracias.']],
    ['łazienka', 'baño', 'cocina', 'habitación',
      ['Gdzie jest łazienka? Tam, po prawej.', '¿Qué hay a la derecha?', 'El baño', 'La cocina', 'La salida', '¿Dónde está el baño? Allí, a la derecha.'],
      ['Łazienka jest zajęta. Zaczekaj chwilę.', '¿Por qué tiene que esperar?', 'El baño está ocupado', 'No encuentran la llave', 'La habitación está cerrada', 'El baño está ocupado. Espera un momento.']],
    ['smacznego', 'que aproveche', 'muchas gracias', 'felices fiestas',
      ['Zupa jest gotowa. Smacznego!', '¿Qué le desean al servir la sopa?', 'Que disfrute de la comida', 'Que tenga buen viaje', 'Que se mejore', 'La sopa está lista. ¡Que aproveche!'],
      ['Smacznego! Dziękuję, nawzajem!', '¿Cuándo encaja este intercambio?', 'Al empezar a comer', 'Al despedirse', 'Al abrir un regalo', '¡Que aproveche! Gracias, ¡igualmente!']],
    ['samochód', 'coche', 'tren', 'autobús',
      ['Gdzie jest samochód? Tata zostawił go przed domem.', '¿Qué dejó papá delante de casa?', 'El coche', 'La bici', 'Las llaves', '¿Dónde está el coche? Papá lo dejó delante de casa.'],
      ['Jedziemy autobusem? Nie, mamy samochód.', '¿Qué tienen para ir?', 'Un coche', 'Un billete de autobús', 'Una bicicleta', '¿Vamos en autobús? No, tenemos coche.']],
    ['naprawiał', 'estaba arreglando', 'estaba buscando', 'estaba lavando',
      ['Co robił tata? Naprawiał samochód.', '¿Qué estaba haciendo con el coche?', 'Arreglarlo', 'Limpiarlo', 'Venderlo', '¿Qué hacía papá? Estaba arreglando el coche.'],
      ['Marek nie miał czasu, bo naprawiał rower.', '¿Por qué no tenía tiempo Marek?', 'Estaba arreglando la bici', 'Estaba buscando la bici', 'Estaba dando un paseo', 'Marek no tenía tiempo porque estaba arreglando la bici.']],
    ['odpoczywa', 'está descansando', 'está cansado', 'está trabajando',
      ['A gdzie jest Marek? Jest w domu i odpoczywa.', '¿Qué hace Marek en casa?', 'Descansa', 'Trabaja', 'Cocina', '¿Y dónde está Marek? Está en casa descansando.'],
      ['Ania jest zmęczona. Teraz odpoczywa, a ja gotuję.', '¿Qué hace Ania ahora?', 'Descansa', 'Cocina', 'Se va a trabajar', 'Ania está cansada. Ahora descansa y yo cocino.']],
    ['po południu', 'por la tarde', 'por la mañana', 'por la noche',
      ['Kiedy idziemy na spacer? Po południu, po obiedzie.', '¿Cuándo salen a pasear?', 'Por la tarde', 'Antes de comer', 'Por la noche', '¿Cuándo salimos a pasear? Por la tarde, después de comer.'],
      ['Rano pracuję, ale po południu mam czas.', '¿Cuándo tiene tiempo?', 'Por la tarde', 'Por la mañana', 'A medianoche', 'Por la mañana trabajo, pero por la tarde tengo tiempo.']],
    ['razem', 'juntos', 'por separado', 'más tarde',
      ['Jedziesz sam? Nie, jedziemy razem.', '¿Cómo van a ir?', 'Juntos', 'Cada uno por su cuenta', 'Todavía no lo saben', '¿Vas solo? No, vamos juntos.'],
      ['Mama robi zupę, a potem razem robimy pierogi.', '¿Cómo preparan los pierogi?', 'Entre todos', 'Solo la madre', 'Cada uno en su casa', 'Mamá hace sopa y después hacemos los pierogi juntos.']],
    ['wieczorem', 'por la noche', 'a mediodía', 'de madrugada',
      ['Teraz nie mogę. Zadzwonię wieczorem.', '¿Cuándo llamará?', 'Por la noche', 'Ahora mismo', 'Mañana por la mañana', 'Ahora no puedo. Llamaré por la noche.'],
      ['Rano idziemy na zakupy, a wieczorem do kina.', '¿Cuándo van al cine?', 'Por la noche', 'Por la mañana', 'A mediodía', 'Por la mañana vamos de compras y por la noche al cine.']],
    ['zmęczony', 'cansado', 'descansando', 'contento',
      ['Idziesz z nami? Nie, jestem trochę zmęczony.', '¿Por qué se queda?', 'Está cansado', 'Tiene hambre', 'Tiene que trabajar', '¿Vienes con nosotros? No, estoy un poco cansado.'],
      ['Tata jest zmęczony, ale jeszcze pracuje.', '¿Cómo se siente papá?', 'Cansado', 'Aburrido', 'Enfadado', 'Papá está cansado, pero todavía trabaja.']],
    ['mam ochotę na', 'me apetece', 'me olvidé de', 'no me gusta',
      ['Co zamawiamy? Mam ochotę na pizzę.', '¿Qué expresa sobre la pizza?', 'Le apetece', 'No le gusta', 'Ya la pidió', '¿Qué pedimos? Me apetece una pizza.'],
      ['Zimno mi. Mam ochotę na gorącą herbatę.', '¿Qué le pasa con el té?', 'Le apetece uno caliente', 'Se lo ha terminado', 'Lo ha dejado enfriar', 'Tengo frío. Me apetece un té caliente.']],
    ['jeszcze', 'todavía / más', 'nunca', 'ayer',
      ['Tata już wrócił? Nie, jeszcze pracuje.', '¿Ha terminado de trabajar?', 'Sigue trabajando', 'Ya ha vuelto', 'Hoy no trabaja', '¿Ya ha vuelto papá? No, todavía trabaja.'],
      ['Chcesz jeszcze trochę zupy? Tak, poproszę.', '¿Qué le ofrecen?', 'Un poco más de sopa', 'Un plato distinto', 'La cuenta', '¿Quieres un poco más de sopa? Sí, por favor.']],
    ['chyba', 'creo que / probablemente', 'seguro que sí', 'por ejemplo',
      ['Będzie padać? Chyba tak. Weź parasol.', '¿Qué piensa sobre la lluvia?', 'Cree que lloverá', 'Descarta que llueva', 'Está seguro de que ha parado', '¿Va a llover? Creo que sí. Coge el paraguas.'],
      ['Gdzie jest Ola? Chyba jest jeszcze w pracy.', '¿Qué sabe de Ola?', 'Cree que sigue trabajando', 'Sabe que ha vuelto', 'Está seguro de que duerme', '¿Dónde está Ola? Creo que todavía está en el trabajo.']],
    ['dlatego', 'por eso', 'en cambio', 'al principio',
      ['Pada deszcz. Dlatego zostajemy w domu.', '¿Qué relación tiene la lluvia con el plan?', 'Por eso se quedan en casa', 'A pesar de eso van a salir', 'Empezó al volver a casa', 'Está lloviendo. Por eso nos quedamos en casa.'],
      ['Jutro wstaję o piątej, dlatego idę już spać.', '¿Qué consecuencia tiene madrugar?', 'Se va ya a dormir', 'Se va a trabajar ahora', 'Se queda despierto', 'Mañana me levanto a las cinco, por eso me voy ya a dormir.']],
    ['później', 'más tarde', 'enseguida', 'más temprano',
      ['Zjesz teraz? Może później. Nie jestem głodny.', '¿Cuándo quiere comer?', 'Quizá más tarde', 'Ahora', 'Antes de salir por la mañana', '¿Comes ahora? Quizá más tarde. No tengo hambre.'],
      ['Najpierw zakupy, później kawa. Dobrze?', '¿En qué momento tomarán café?', 'Después de comprar', 'Antes de comprar', 'Mientras compran', 'Primero las compras, después el café. ¿De acuerdo?']],
  ].map(([pl, es, a, b, ...escenas]) => ({ pl, es, opciones: [es, a, b], escenas }));
  const porPalabra = new Map(banco.map(x => [x.pl, x]));
  const tipos = ['oido', 'contexto', 'voz'];
  const etiquetas = { leer: 'Al leer', oido: 'De oído', contexto: 'En contexto', voz: 'Al decirla' };
  const repaso = [1, 3, 7, 14, 30];
  // Un intento con ayuda o tras haber visto la respuesta sirve para practicar, nunca certifica retención.
  function anotar(datos, pl, tipo, dia, ok, ayuda) {
    const fila = datos[pl] || (datos[pl] = {});
    const x = fila[tipo] || (fila[tipo] = { dias: 0, intentos: 0 });
    x.intentos++;
    if (x.dia === dia && x.estado !== 'bien') ayuda = true;
    if (!ok || ayuda) {
      x.estado = ok ? 'con ayuda' : 'repasar';
      x.dias = 0;
      x.vence = dia + 1;
    } else {
      if (x.dia !== dia) x.dias++;
      x.estado = 'bien';
      x.vence = dia + repaso[Math.min(x.dias - 1, repaso.length - 1)];
    }
    x.dia = dia;
    return x;
  }
  // Un solo catálogo por ronda. Nunca se genera polaco recombinando trozos de frases.
  const tiposDe = w => w.escenas.length ? tipos : ['oido', 'voz'];
  function mezclar(datos, dia, curso) {
    const lista = curso.concat(banco.filter(w => !curso.some(c => c.pl === w.pl)));
    const pendientes = lista.map(w => {
      const d = datos[w.pl] || {};
      const tareas = tiposDe(w).filter(t => !d[t] || d[t].vence <= dia);
      const previas = tareas.filter(t => d[t]);
      const ayuda = previas.some(t => d[t].estado !== 'bien');
      const vence = previas.length ? Math.min(...previas.map(t => d[t].vence)) : Infinity;
      const primero = !d.contexto || d.contexto.dia === dia ? '' :
        (d.contexto.dias % 2 === 0 && !ayuda && d.voz ? 'voz' : 'contexto');
      const variante = (d.contexto?.intentos || 0) % (w.escenas.length || 1);
      return { w, tareas, ayuda, vence, primero, variante };
    }).filter(b => b.tareas.length).sort((a, b) => a.vence - b.vence || Number(b.ayuda) - Number(a.ayuda) ||
      (b.w.peso || 0) - (a.w.peso || 0));
    // Reservar hueco para temas del curso aunque coincidan muchos repasos del banco inicial.
    const grupo = [], temas = new Set();
    function tomar(condicion) {
      const x = pendientes.find(b => !grupo.includes(b) && condicion(b));
      if (x && grupo.length < 3) { grupo.push(x); temas.add(x.w.tema || 'inicial'); }
    }
    const distinta = x => !temas.has(x.w.tema || 'inicial');
    const escena = x => x.w.escenas.length > 0;
    tomar(x => x.vence <= dia);
    // Si lo difícil no tiene diálogo, darle igualmente un hueco de oído y voz.
    tomar(x => x.w.peso >= 8 && distinta(x) && x.vence === Infinity);
    tomar(x => x.w.tema && distinta(x) && escena(x) && x.vence === Infinity);
    if (grupo.length < 2) tomar(x => x.w.peso >= 6 && distinta(x));
    tomar(x => x.w.tema && distinta(x) && escena(x));
    for (const filtro of [x => x.w.tema && distinta(x), x => x.w.tema && escena(x), x => x.w.tema, distinta, () => true]) {
      for (let n = 0; n < 3 && grupo.length < 3; n++) tomar(filtro);
    }
    return grupo;
  }
  function ronda(datos, dia, curso = []) {
    const grupo = mezclar(datos, dia, curso);
    // Guardar únicamente las tres fichas elegidas. Una sincronización o lección nueva no cambia las opciones al volver.
    const fichas = grupo.map(b => b.w);
    const q = [];
    // Al volver, primero una escena distinta sin pistas. Alternar con recuperación oral en repasos posteriores.
    for (const t of ['primero', ...tipos]) {
      for (const b of grupo) {
        const tipo = t === 'primero' ? b.primero : t;
        if (!b.tareas.includes(tipo) || t === b.primero) continue;
        q.push({ pl: b.w.pl, tipo, v: b.variante });
      }
    }
    return { dia, q, fichas, i: 0, resultados: [], palabras: grupo.map(x => x.w.pl) };
  }
  function terminarPaso(datos, s, ok, ayuda) {
    const it = s.q[s.i];
    if (!it || s.resultados[s.i]) return;
    const tipo = it.leer ? 'leer' : it.tipo;
    const x = anotar(datos, it.pl, tipo, s.dia, ok, !!(ayuda || it.reintento));
    s.resultados.push({ pl: it.pl, tipo, estado: x.estado, dias: x.dias });
    if ((!ok || ayuda || it.leer) && !it.reintento) {
      const ficha = s.fichas?.find(w => w.pl === it.pl) || porPalabra.get(it.pl);
      const v = it.tipo === 'contexto' ? (it.v + 1) % ficha.escenas.length : it.v;
      const otra = { pl: it.pl, tipo: it.tipo, v, reintento: true };
      let pos = Math.min(s.i + 3, s.q.length);
      while (pos < s.q.length && (s.q[pos - 1].pl === it.pl || s.q[pos].pl === it.pl)) pos++;
      s.q.splice(pos, 0, otra);
    }
    return x;
  }
  // La numeración se refiere al orden que ve el alumno. Un resultado ambiguo no puntúa.
  function opcionDicha(texto, orden, opciones) {
    const normal = t => String(t || '').toLowerCase().replace(/[^\p{L}\d]+/gu, ' ').trim();
    const voz = normal(texto);
    if (!voz) return null;
    const nombre = voz.replace(/^(?:(?:la )?opci[oó]n |la |n[uú]mero )+/u, '');
    const n = [['1', 'uno', 'una', 'primera'], ['2', 'dos', 'segunda'], ['3', 'tres', 'tercera']].findIndex(x => x.includes(nombre));
    const coincide = opciones.map(normal).reduce((a, x, i) => x === voz ? a.concat(i) : a, []);
    if (n >= 0) {
      if (voz === nombre && coincide.some(i => i !== orden[n])) return null;
      return orden[n];
    }
    return coincide.length === 1 ? coincide[0] : null;
  }
  const api = { opcionDicha, banco, porPalabra, tipos, tiposDe, etiquetas, ronda, anotar, terminarPaso };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.OidoPl = api;
})(typeof window !== 'undefined' ? window : globalThis);
