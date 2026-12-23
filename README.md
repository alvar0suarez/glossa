# Glossa

App de idiomas instalable (PWA) para estudiar desde el móvil: **polaco** para la Navidad en familia, **latín** para leer lógica escolástica, **griego antiguo** (filosofía) e **italiano** (trabajo): ocho semanas escritas de cada uno (nivel 1) y dos niveles más que prepara Claude. El griego y el italiano empiezan en pausa: «Empezar» los pone en curso desde ese día.

Todo vive en una sola app con un único estado: lecciones, tarjetas con repetición espaciada, lecturas con glosa palabra a palabra, audio, micrófono, conversación con Claude y sesiones con tu chica.

**Abrir:** https://alvar0suarez.github.io/glossa/

## Instalar

- **Android (Chrome):** abre el enlace › menú ⋮ › *Instalar aplicación*. Funciona sin conexión salvo lo que usa Claude.
- **iPhone (Safari):** Compartir › *Añadir a pantalla de inicio*. En iPhone el reconocimiento de voz depende de Safari y puede no estar disponible.
- **Voz polaca en Android:** en los ajustes del móvil busca «texto a voz», elige como motor *Servicios de voz de Google* e instala en él la voz polaca (en Samsung suele estar en Administración general › Texto a voz).
- **Voces de calidad (opcional):** Ajustes › Voces premium. Recomendado: Google Cloud Text-to-Speech (voces Chirp 3 HD, 1 millón de caracteres gratis al mes). En console.cloud.google.com: crea un proyecto, activa «Cloud Text-to-Speech API» y la facturación, y en Credenciales crea una clave de API restringida a esa API y a `alvar0suarez.github.io/*`. También admite Azure, OpenAI y ElevenLabs. El audio se guarda en el móvil: repetirlo no cuesta y suena sin conexión.
- **Claude:** crea una clave en [platform.claude.com](https://platform.claude.com) (*API Keys*), carga saldo en *Billing* y pégala en Ajustes › Claude. La clave se guarda solo en el dispositivo y no sale en las copias de seguridad.

## Consolidar de oído en polaco

En **Hoy**, **Practicar** y **Hablar**, pulsa **Empezar a escuchar** o **Seguir escuchando**. Con el audio automático activo, se oye la primera pregunta al entrar. El micro solo se activa cuando lo pulsas. El repaso clásico de diez frases sigue en **Practicar → Consolidar**.

Dentro de la ronda, **Conversar** abre una escena de dos turnos sin respuestas a elegir. Escucha, deduce qué pasa, responde en voz alta y escribe lo que acabas de decir. Puedes usar el micro, saltarte la escritura si has dictado o pedir una pista. El navegador puede procesar la voz con su proveedor. **Volver a la ronda** conserva el ejercicio en curso.

Hay seis escenas guiadas. La réplica se elige por palabras clave y la revisión ofrece una interpretación y un ejemplo. Si la intención queda abierta, puedes reformularla. La conversación guarda solo los identificadores de las últimas escenas para rotarlas y no puntúa el vocabulario. Con una clave configurada, **Revisar con Claude** envía el diálogo escrito a la API de pago para recibir una corrección y una réplica libre. Glossa excluye del envío el audio y el dictado.

Puedes tocar una opción o pulsar **Responder por voz** y decir su número en español. Al contestar se ve la correcta en verde y, si fallaste, tu elección en rojo. En el turno de producción habla en polaco o compara tu respuesta sin micro. Los minutos se suman a escucha o a habla según el turno.

Cada ronda incluye hasta tres palabras o expresiones. Glossa combina las lecciones terminadas del curso y del plan, lecturas ya hechas, tarjetas propias y palabras que has buscado o fallado. Alterna temas y da prioridad a los repasos pendientes. También incluye 21 palabras y expresiones con dos situaciones preparadas para cada una. Si falta un ejemplo traducido, se practican oído y voz y la columna de frase queda pendiente.

La voz polaca de estas rondas suena de forma predeterminada a 0,72 en vez de 0,9. «Más despacio» reduce otro 20 % el ritmo. Los demás ejercicios conservan su velocidad. Escucha, elige el significado o la idea de una conversación y di la palabra en voz alta. Compara tu respuesta con el audio o usa el micro opcional. El reconocimiento comprueba si ha entendido la expresión. No evalúa la pronunciación.

En **Progreso**, cada palabra tiene columnas de lectura, oído, comprensión en una frase y producción oral. La lectura solo se mide si pulsas **Ver palabra**. Un guion indica que falta comprobarlo. Si pides ayuda o fallas, hay un reintento y el repaso vuelve al día siguiente. Al acertar en días diferentes los intervalos aumentan a 3, 7, 14 y 30 días. Las tarjetas anteriores conservan sus resultados por separado.

## Qué hay dentro

| Parte | Qué hace |
|---|---|
| Hoy | Plan del día de cada idioma en curso (minutos por tarea), cuenta atrás a Nochebuena; los idiomas en pausa aparte. Con un **plan express** encendido (ahora, el de Nochebuena), solo su idioma: el día N, la lección del día y sus ratos; si vas por delante, en vez de animarte a adelantar, te lleva a hablar a tu ritmo y a la lectura que toca; los últimos días (o con las lecciones del plan hechas), al ensayo y a responder a la familia, en voz alta |
| Aprender | Tu ruta: niveles › unidades › lecciones y lecturas, con el progreso de cada unidad y «Continuar». Lecturas hechas para ti y textos propios (pegados o fotografiados) |
| Lección | Paso a paso: **Aprende** (explicación y tablas con audio) › **Vocabulario** (escuchar todo o tarjeta a tarjeta) › **Practica** (un ejercicio cada vez; los fallos vuelven al final; en «Dilo», «Una pista» enseña la primera letra de cada palabra (ya no cuenta como a la primera) y «No lo sé», cómo se dice, y lo vuelve a poner una vez; lo que aciertas enseña la frase, cómo suena y qué significa) › **Resumen** (con lo que te ha costado, frase a frase, y «Repasar» antes de pasar a la siguiente). Se retoma donde lo dejaste; «Ver todo» la muestra entera |
| Practicar | **Tarjetas** SM-2 (con deshacer), **Ejercicios variados** (unos 15 con lo aprendido: significado, al revés, escucha, ordenar, huecos, decir; insisten en lo que fallas), **Leer** (la lectura que toca: con un plan, la primera suya sin leer de lo que ya has visto) y **Tus errores** |
| Hablar | Con un plan que lo trae, arriba, el **Ensayo de la cena** (la noche en orden, momento a momento: ves qué quieres decir en español y lo dices; lo que no sale vuelve a las pocas frases y, al acabar, lo que aún no te sale, como chuleta); conversación con Claude (también **manos libres**: escucha, envía al callar, contesta en voz alta) y corrección al terminar; **Hablar a tu ritmo** (lo que ya sabes, de una en una y de lo corto a lo largo: ves el español y lo dices cuando estés listo, con «Una pista» si casi te sale y, después de ver la respuesta, «Repetirla»; con lo que fallaste al decirlo, tus tarjetas difíciles y lo que el micro peor te entiende); con un plan que lo trae, **Responder a la familia** (te dicen o te preguntan lo de su escena, contestas como te salga, en voz alta o escrito, y oyes y repites una respuesta que vale; al final, tu chuleta); audio para hablar, grabarte, sesión con tu chica, escucha nativa |
| Progreso | Por idioma: % del nivel, palabras aprendiendo / consolidadas / total, aciertos de 7 días, minutos de 14 días, racha, hitos (con el plan express: por qué día vas y el control de su semana), errores recientes. **Copiar informe**: el progreso de todos los idiomas en texto, para pegarlo en una conversación con Claude y que prepare lo siguiente |
| Ajustes | Nombres y familia, plan express (encender/apagar), idiomas en curso o en pausa, inicio y minutos al día de cada uno, voces, cómo suena el polaco, palabra a palabra, clave de Claude, tu repo privado (Kairós y Claude), copia de seguridad |

**Niveles.** El nivel 1 son las 8 semanas de cada curso. Los niveles 2 y 3 (`niveles[].temario` en `courses/<id>.js`) se abren al completar el 80 % del anterior, o antes con «Abrir ya». Claude prepara cada unidad cuando la necesitas (primero el plan, luego cada lección o lectura al abrirla) con tu clave; todo se valida antes de guardarse.

**Plan express (de cualquier idioma).** Un plan corto con fecha (`courses/<id>-express.js` → `CONTENT.<id>.express`): una lección por día, de `desde` a `hasta`, en los ratos del día (`bloques`). Va encendido entre esas fechas y la semana siguiente salvo que se apague en Ajustes (`perfil.plan[<id del plan>].off`), y va UNO a la vez: si se pisan dos, el que empezó más tarde (`planCurso`). Mientras va, Hoy enseña solo su idioma (un idioma que aún no habías empezado empieza con él; uno que pausas tú, no sale) y Aprender lo pone delante como «nivel 0»; Kairós recibe el plan con la fecha de cada día y Claude, por dónde vas. Lo que es solo de un plan va en su contenido, no en el código: lo que dicen Hoy, Ajustes y el informe (`textos`: la cuenta atrás, el último día, la presentación…), lo que cambia el último día (`ultimo`), lo que se le dice a Claude del nivel (`nivelIA`) y, de cada rato, cómo se llama su rutina en Kairós, su hora y lo que se hace en él (`rutina`, `hora`, `detalle`); un plan que no lo trae dice lo general (`planTexto`).

**El de Nochebuena (polaco).** `courses/pl-express.js` (`CONTENT.pl.express`): 20 lecciones cortas, una por día del 5 al 24 de diciembre (ids `plx-<día>`), con lo que se dice y se oye de verdad en Navidad: saludar, no entender, presentarte, la casa, la mesa, los deseos, el opłatek, la charla y, el 24 (día del viaje: llega por la tarde, casi a la hora de cenar), una chuleta en el orden de la noche; las frases solo para entender van marcadas `'entender'` y no se piden en «Dilo» ni «Ordena». Va del 5 de diciembre a una semana después de Nochebuena; mientras va, Hoy enseña solo el polaco (día N de 20, retraso o adelanto y los tres ratos del día: por la mañana, lección y tarjetas, 25 minutos; durante el día, escuchar, 20; por la noche, hablar, 30, con la conversación con Claude —o, sin clave, «Responder a la familia»— y «Hablar a tu ritmo»; en total, 75 minutos, `bloques`) y Aprender lo pone delante como «nivel 0». Cada semana del plan trae su escena de conversación con Claude (`escena`: conocer a sus padres, la cena, el opłatek), qué escuchar (`escucha`) y de qué hablar (`hablar`); con el plan, «Repite y grábate» empieza por el reto de la semana y sigue con las frases de las lecciones hechas. Una frase del plan que ya está en el curso es la misma tarjeta (mismo id), así que lo aprendido aquí sigue valiendo después.

**Repasar palabras en polaco.** Al escribir puedes usar un teclado español. Glossa marca en verde las palabras acertadas y enseña la grafía polaca. Si aciertas parte de la frase, guarda las palabras que fallan o faltan. En **Consolidar** vuelven como huecos tras un par de ejercicios (hasta tres extra por ronda). Responde solo con la palabra y luego di la frase entera. Se usan ejemplos traducidos del curso con la misma forma de la palabra o, si no hay otra frase, la original. **Practicar → Solo palabras pendientes** permite repasarlas aparte. Cada una se retira tras dos aciertos a la primera sin pista en días distintos. Funciona sin conexión.

**Palabra a palabra.** `courses/<id>-palabras.js` (`CONTENT.<id>.palabras`, opcional): qué es cada palabra de las frases del plan, para verlo debajo de cada una (tarjetas, ejemplos, lo que aciertas y lo que no sabes, el resumen de la lección, la sesión con ella): «Nie wiem, jak to powiedzieć» → no · sé · cómo · lo · decir. Solo en las frases del plan y en las de las semanas del curso de `CONTENT.<id>.palabrasSemanas` (en el polaco, las semanas 1 y 2), repasadas una a una: en otra frase, una palabra suelta puede querer decir otra cosa («jestem» es «soy» o «estoy»). Se quita en Ajustes (`ajustes.palabras`).

**Piezas.** `courses/<id>-piezas.js` (`CONTENT.<id>.piezas`, opcional): cómo se forman las palabras. Debajo del palabra a palabra, cada palabra partida en sus piezas («żeby·śmy») o, si es de las pequeñas, qué es («prep.», «conj.»); al contestar un ejercicio y al dar la vuelta a una tarjeta, «Cómo se forma»: lo que es cada pieza («żeby» para que + «-śmy» nosotros) y una nota (plegado o abierto, como lo dejaras). En Practicar › Piezas, fichas de familias y de piezas que se repiten («-m, -ś, -śmy, -ście», «W, z, do», «Tres formas de "me gusta"»), con ejemplos que suenan y preguntas (`pz:<ficha>#<n>`); lo fallado vuelve en Tus errores. Se quita en Ajustes (`ajustes.piezas`).

**Cómo suena (polaco).** Debajo de cada frase polaca (lección, vocabulario, tarjetas, correcciones, audio para hablar, sesión con ella) va cómo suena escrita a la española, con la sílaba fuerte en mayúsculas: *Dobry wieczór* → «DO-bri VIE-chur» (`Core.plPron`: ensordecimiento y asimilación, nasales, acento en la penúltima con sus excepciones). Se quita en Ajustes › Voz.

**Modo silencio (de noche).** La luna de arriba (también en lecciones, ejercicios y el carril lateral, y en Ajustes) apaga todo el sonido y el micrófono: nada se lee en voz alta, tocar un altavoz solo avisa, «Dilo» se contesta escribiendo, los ejercicios «Escucha» se saltan sin contar como fallo (y no se generan en los variados) y el audio para hablar y la conversación manos libres se desactivan; la conversación con Claude sigue por escrito.

**Dilo, hablando o escribiendo.** En polaco e italiano los ejercicios «Dilo» se contestan con el micrófono o escribiendo (botón *Escribir*, o Ajustes › «escribir en vez de hablar»); al comprobar suena la frase correcta. Se acepta sin tildes ni letras especiales, pero lo avisa.

**Voz.** Antes de leer en voz alta se quitan las notas en español (*(m.)*, *(+ acusativo)*, *+ genitivo*) y las entradas griegas se recitan con su artículo: *κόσμος, -ου, ὁ* suena «ὁ κόσμος».

**Entradas de diccionario.** Griego y latín dan el vocabulario como el diccionario (*κόσμος, -ου, ὁ*; *puer, puerī (m.)*; *dīcō, dīcere, dīxī, dictum*). Al responder y en el reverso de las tarjetas la app explica cada pieza (nominativo, genitivo, género; tiempos principales).

**Toques sin saltos.** La vista se actualiza en su sitio: contestar, voltear una tarjeta o pulsar un altavoz no mueve la página ni pierde el foco; solo cambiar de pantalla vuelve arriba (y «atrás» devuelve a donde estabas). En lecciones y prácticas la acción principal está abajo, al alcance del pulgar. Con teclado: 1-9 eligen, Intro sigue, espacio voltea la tarjeta.

En pantallas anchas (Fold abierto, tablet) la navegación pasa a un carril lateral y las vistas usan dos columnas. Si el navegador simula una página de escritorio en una pantalla estrecha (Chrome «Sitio de escritorio» en la pantalla exterior del Fold), la app lo detecta y se amplía para verse como en un móvil.

## Estructura

```
index.html              carga de scripts (sin compilación)
manifest.webmanifest    instalación
sw.js                   service worker (generado)
css/                    app.css, fonts.css (fuentes propias: Literata, Source Sans 3)
js/core.js              lógica pura: fechas, SM-2, latín (pronunciación, ortografía antigua), similitud
js/store.js             IndexedDB local, exportar/importar
js/speech.js            voz (síntesis), oído (reconocimiento), grabación
js/voz-pro.js           voces de calidad con tu clave (Google, Azure, OpenAI, ElevenLabs), con caché
js/ai.js                API de Claude desde el navegador, en streaming
js/kairos.js            tu repo privado (con tu token): los ratos de estudio para Kairós y cómo vas para Claude
js/app.js               interfaz y vistas
courses/index.js        lista de cursos
courses/pl.js, la.js    semana 1 de cada curso (títulos y programa de las 8 semanas)
courses/pl-2.js … la-8.js  una semana por archivo
courses/grc.js, it.js   griego e italiano: títulos y programa; sus semanas en grc-1.js … it-8.js
courses/pl-express.js   el plan express de Nochebuena (20 días); el de otro idioma sería courses/<id>-express.js
courses/pl-palabras.js  palabra a palabra de sus frases; el de otro idioma sería courses/<id>-palabras.js
courses/pl-piezas.js    piezas: cómo se forma cada palabra y sus fichas; el de otro idioma sería courses/<id>-piezas.js
tools/                  publicar versión y pruebas
```

## Añadir contenido

Cada curso registra `window.CONTENT[id]` en `courses/<id>.js` con la semana 1; cada semana siguiente va en su propio archivo, `courses/<id>-<n>.js`, que hace `window.CONTENT.<id>.semanas.push({ n, … })` y se carga en `index.html`. La forma de una semana:

```js
{
  semanasTitulos: [8 títulos], programa: [8 resúmenes], temasChat: [...],
  semanas: [{
    n: 1,
    pareja: { tema, preguntas: [[pl, es]], frases: [...], reto: [pl, es] },   // opcional
    lecciones: [{ id, titulo, min, intro, vocab: [[texto, es]],
                  bloques: [ {t:'tabla', cab:[...], filas:[[...]], audio:[columnas con audio]},
                             {t:'p', x}, {t:'nota', x}, {t:'ej', items:[[texto, es]]} ],
                  ejercicios: [ {t:'mc', q, ops, ok}, {t:'oir', x, ops, ok},
                                {t:'orden', es, x, alt?}, {t:'decir', es, x} ] }],   // 'decir' solo si el curso tiene reconocimiento de voz
                                // alt: otros órdenes que también valen, con las mismas palabras
    lecturas: [{ id, titulo, nivel, texto, traduccion, glosa: {forma: 'significado'},
                 preguntas: [{q, ops, ok}], antiguo?, notas? }]
  }]
}
```

El plan express (`courses/<id>-express.js`) es `CONTENT.<id>.express = { id, titulo, lema, desde, hasta, dias, minutos, bloques, textos?, ultimo?, nivelIA?, responder?, ensayo?, semanas: [{ n, titulo, dias: [primero, último], meta, controles, escena?, escucha?, hablar?, pareja?, lecciones, lecturas? }] }`:

- `bloques`: los ratos del día, `{ id, titulo, que, min, listo, act, tareas: [[actividad, nombre, minutos, vista]], rutina?, hora?, detalle?, sinClave? }`; suman `minutos`, y las tareas de cada uno, sus `min`. `sinClave: [actividad, nombre, vista]` es lo que se hace, sin clave de Claude, en vez de la conversación (si no lo hay, «Repite y grábate»); su actividad va también en `act`. Las actividades: `lec`, `rep`, `aud`, `esc`, `lee`, `con`, `par`, `hab`, `rit` (Hablar a tu ritmo, vista `ritmo`) y `res` (Responder a la familia, vista `responder`).
- Cada semana lleva `escena` y `hablar` si un rato tiene conversación (`con`), y `escucha` si tiene escucha nativa (`esc`); `pareja` es la sesión con ella, del polaco.
- Las lecciones son como las de arriba más `dia`, con ids `<id>x-<día>` y vocabulario `[texto, es]` o `[texto, es, 'entender']`.
- `lecturas` (opcional, en cada semana): como las del curso más `dia`, con ids `<id>x-r<n>`: textos cortos con lo de las lecciones hasta ese día. En Aprender van detrás de la lección de su día, y Practicar (y Hoy, si vas por delante) propone la primera sin leer de lo que ya has visto.
- `textos` (opcional): `faltan`, `hoy` [en negrita, el resto], `despues`, `intro` [en negrita, el resto, la nota], `terminado`, `atraso`, `lecFin`, `solo`, `ajustes` e `interruptor`; `{ella}` es el nombre de tu chica.
- `ultimo` (opcional): `{ sin: [ratos que no hay el último día], que: { <rato>: lo que toca }, nota: { <rato>: lo que se dice en Hoy } }`.
- `nivelIA` (opcional): lo que se le dice a Claude en la conversación, con `{dia}`.
- `responder` (opcional): «Responder a la familia», `{ titulo, intro, preguntas: [{ dia, de, q: [texto, es], r: [[texto, es], …], nota? }] }`: lo que te dicen (`q`, y quién, `de`), las respuestas que valen (`r`; «…» es tu nombre) y un apunte (`nota`). Sale desde la lección del día `dia`, y sus frases también llevan palabra a palabra. Cada una va en dos pasos: lo oyes (el texto, plegado) y eliges qué te han dicho entre lo que te dicen en otras; después eliges en español qué contestar (entre las `r`) y lo dices o lo escribes, con la corrección palabra a palabra.
- `ensayo` (opcional): el ensayo de lo que viene a preparar el plan (en el polaco, la cena), `{ titulo, intro, hoy, dias, momentos: [{ que, frases: [[texto, es, cuándo], …] }] }`: lo que dices tú, en el orden en que pasa, momento a momento. Son frases que ya has visto, del plan o del curso, tal cual, y llevan palabra a palabra. Se practica en Hablar (arriba): ves el momento y lo que quieres decir en español, y lo dices; lo que no sale vuelve a las pocas frases, y al acabar sale lo que aún no te sale. Los `dias` últimos del plan (contando el último), o con sus lecciones hechas, va primero en Hoy (con lo que dice `hoy`), es la tarea de Hablar a tu ritmo y Audio para hablar empieza por sus frases.

`tools/test-content.js` lo comprueba todo, también que `index.html` lo cargue.

El palabra a palabra (`courses/<id>-palabras.js`, opcional) es `CONTENT.<id>.palabras = { 'palabra': 'lo que es', 'dos palabras': ['una', 'otra'] o 'las dos' }`: claves en minúsculas; de cada frase se toma el grupo más largo que esté (hasta 4 palabras, sin pasar de una coma o un punto), así que los de varias sirven para lo que solo se entiende junto (*się*, *nie ma*, *trzeba było*). Una frase con una palabra que no está no sale palabra a palabra. `CONTENT.<id>.palabrasSemanas = [1, 2]` suma las frases de esas semanas del curso, una vez revisadas. `tools/test-content.js` comprueba que salgan enteras todas las frases del plan y de esas semanas de dos palabras o más y que `index.html` lo cargue después de `courses/<id>.js`.

Las piezas (`courses/<id>-piezas.js`, opcional) son `CONTENT.<id>.piezas = { intro, palabras: { 'palabra': { p: [[pieza, qué es], …], t: tipo, n: nota } }, fichas: [{ id, dia, titulo, idea, filas: [[frase, traducción], …], ej: [{ q, show?, ops, ok, pl?, nota }] }] }`. En `p`, un guion marca dónde se pega cada pieza (`prze-`, `prasz`, `-am`): sin los guiones, juntas, son la palabra. `t` es el tipo de las pequeñas (preposición, conjunción, pronombre, partícula, adverbio). En las filas, `·` marca dónde se corta y ` / ` separa formas (suenan sin ellos). Con el plan, Practicar las piezas pregunta por las fichas hasta el día de tus lecciones (`dia`). `tools/test-content.js` comprueba las piezas, las fichas y que `index.html` lo cargue después de `courses/<id>.js`.

Para un idioma nuevo: añadirlo en `courses/index.js` con `estado:'activo'`, crear `courses/<id>.js` y cargarlo en `index.html`. Para un plan express de un idioma: crear `courses/<id>-express.js` (el de polaco sirve de modelo), cargarlo en `index.html` después de `courses/<id>.js` (y, si lleva palabra a palabra, `courses/<id>-palabras.js`) y pasar las pruebas; Hoy, Ajustes, el informe, lo que sube a Kairós y lo que le llega a Claude salen solos de él.

`node tools/test-content.js` revisa todo el contenido (forma, ids, tarjetas repetidas entre semanas, que cada palabra de las lecturas tenga glosa…); `node tools/test-content.js courses/pl-3.js` revisa solo esa semana frente a la semana 1.

## Publicar una versión

```
node tools/test-core.js && node tools/test-oido.js && node tools/test-oido-curso.js && node tools/test-content.js
node tools/release.js        # recalcula la versión y la lista de archivos de sw.js
git commit -am "..." && git push
```

La app instalada detecta la versión nueva y muestra *Actualizar*.

Auditoría de ejercicios: `python3 tools/auditar.py [pl grc la it]` marca todas las lecciones como hechas, genera todos los ejercicios posibles (unos 40 000) y busca los que no se pueden acertar: «Escucha» con opciones que suenan igual con la voz de la app (δέ/δή, może/morze), dos respuestas válidas («justicia» → δίκη y δικαιοσύνη), traducciones que delatan la respuesta, «Dilo» y «Ordena» con alternativas (/), plantillas (…) o notas (+ genitivo). Debe terminar en `PROBLEMAS: 0`; `GLOSSA_AUDIT_MUESTRA=10` imprime ejercicios al azar para leerlos.

Prueba completa en navegador (necesita Python Playwright): `python3 tools/smoke.py`. Simula voz, micrófono y la API (también el generador de niveles), comprueba que los toques no mueven la página y guarda capturas en `.shots/` (móvil y Fold abierta, claro y oscuro). Debe terminar en `ERRORES: 0`.

## Datos

El progreso se guarda en el dispositivo (IndexedDB). Ajustes › *Guardar copia* descarga un JSON que se puede restaurar en otro móvil. Todavía no hay sincronización automática entre dispositivos.

**Para Kairós (Ajustes › Kairós).** Kairós, el calendario del dueño, pinta a su hora lo que hace en cada app; el móvil solo ve que Glossa está abierta, y el idioma lo sabe Glossa. Con un token, Glossa sube sus ratos a un repo **privado** (por defecto `alvar0suarez/glossa-perfil`, fichero `perfil/expediente.json`): este repo es público, porque es la web que se instala. Sube al salir de la app, al abrirla si quedó algo pendiente y cada cuarto de hora con ella delante, y solo si hay algo nuevo. El token (fine-grained, solo ese repo, *Contents: Read and write*) se guarda en este móvil (`localStorage`, clave `kairos:token`) y no sale en las copias. Lo que se sube, y nada más (`Core.kairosPayload`):

```js
{ formato: 'glossa-perfil', version: 1, app: 'Glossa', glossa: versión de la app, exportado: ISO,
  idiomas: { pl: 'Polaco', la: 'Latín', … },
  tramos: [{ idioma: 'pl', actividad: 'lec', inicio: ISO, fin: ISO, segundos: 840 }],   // los últimos 60 días
  porDia: { pl: { 'AAAA-MM-DD': segundos } },                                          // ídem
  resumen: { version: 1, calculado: ISO, unidad: 'lecciones', hechas, total, repasos, hoy,
             siguiente: { id: 'plx-3', titulo: 'Día 3 · Presentarte…', donde: 'Polaco · Plan Nochebuena', ruta: '#leccion/plx-3' } },
  plan: { id, idioma: 'Polaco', titulo, desde, hasta, minutos: 75,                     // solo mientras dura un plan express
          bloques: [{ id: 'manana' | 'dia' | 'noche', titulo: 'Por la mañana', que: 'Lección y tarjetas', min: 25, listo: 20,
                      rutina: 'Lección y tarjetas de polaco', hora: '9:45', detalle: 'la lección del día y las tarjetas' }],
          dias: [{ dia: 1, fecha: 'AAAA-MM-DD', id: 'plx-1', titulo, min: 15, hecha: 'AAAA-MM-DD' | null,
                   bloques: [{ id: 'manana', que: 'Saludar… (lección de 15 min) y tarjetas', min: 25, hecho: 12, listo: false }] }] } }
```

`resumen` es el «Te toca» de Kairós (su formato, en `docs/kairos2/formato-resumen.md` del repo de Kairós): lo mismo que el primer «Continuar» de Hoy; con el plan express, la lección del plan, y sin él, la siguiente del idioma que tienes delante. `plan` es el plan express que va, con la fecha de cada día: Kairós pone en cada vez de tu rutina de ese idioma la lección de ese día y, con `bloques`, cada rato del día (en el polaco, por la mañana, durante el día y por la noche) en la suya, con lo que toca; `hecho` son los minutos de ese día en las actividades del rato y `listo`, que ya llegan a los suyos (Kairós lo da por hecho). Con `rutina`, `hora` y `detalle`, Kairós escribe las líneas de «Tu plan de estudio» de ese idioma. El último día, lo de `ultimo` (en el polaco, el 24 no hay rato de noche: es la cena). Los dos los calcula la app al subir (`resumenKairos`, `planKairos`) y la hora del resumen no cuenta para decidir si hay algo nuevo.

**Para Claude (Ajustes › Tu repo privado).** Con el mismo token, Glossa sube también `perfil/aprendizaje.json`, para que Claude, en una sesión con ese repo, vea cómo vas de verdad y ajuste el plan (`Core.aprendizajePayload`; se apaga con «Subir también cómo voy»). Por idioma: lecciones hechas (con sus aciertos, su día del plan y, si repasaste lo que te costó, cómo fue) y a medias, lecturas, cada tarjeta vista con su estado de repaso (vence, intervalo, facilidad, repeticiones, fallos), aciertos de 7 y 30 días por tipo de ejercicio y por día, cómo puntúas las tarjetas, los fallos con lo que contestaste, las correcciones de las conversaciones, los últimos 500 intentos (cada uno con su pregunta, lo que tardaste —en las tarjetas, hasta darles la vuelta— y, si lo dijiste en voz alta, cuánto se parecía lo que oyó el micro; `noLoSe`, si le diste a «No lo sé»; `pista`, si la pediste; lo que contestas en «Responder a la familia» es `responde`), cómo te entiende el micro cada frase (`pronunciacion`, de la peor a la mejor: lo que dices en «Dilo», «Audio para hablar» con «Escucharme» y «Repite y grábate › Comprobar pronunciación»), minutos por día y actividad, sesiones con ella y controles; además, el plan express (de qué idioma y cuál, día, hechas, retraso y, de cada rato, qué actividades cuentan en él, con cuántos minutos está hecho y los minutos de hoy) y unos pocos ajustes, entre ellos si la clave de Claude está puesta (`conClaveDeClaude`: sin ella, la conversación de la noche del plan es «Responder a la familia») y si el micro puede oírte (`escucharme`, en el audio para hablar, y `microDisponible`: el móvil reconoce la voz y no ha negado el micrófono) y si va el palabra a palabra (`palabraAPalabra`). Nunca sube claves, tokens ni conversaciones, y tu nombre, el de ella y los de su familia salen tachados (`Core.tacharNombres`: también declinados, *Anię*, *Marka*).

Un rato es lo que cuenta el tiempo de estudio (de 15 en 15 s, con la app delante y algún toque en los últimos 2 min), con el primer y el último cuarto de minuto contados: `segundos` son los mismos que suman los minutos del día. Uno que sigue al anterior (mismo idioma y actividad, menos de 30 s entre medias) se junta con él (`Core.addTramo`). Se guardan en el documento `ratos` (60 días).

Documentos: `perfil` (con `cursos[c].estado` en curso / en pausa, `inicio`, `abierto`, `ajustes.minutos[c]` y `plan`: `{<id del plan>: {off, visto}}` de cada plan express; lo de antes, `{off, visto}` sin id, es del de Nochebuena), `<c>` (lecciones y lecturas hechas, minutos, errores; además `prog`: paso y ejercicio de cada lección a medias y, al terminarla, cómo fue (`res`: `{n, ok, mal, rep}`, con los que costaron y cómo salió su repaso), `ejs`: ejercicios por día `{n, ok, t: {tipo: [n, ok]}}`, `fallos`: ejercicios fallados con lo que contestaste (`ns`: no lo sabías), `hist`: los últimos 600 intentos `{t, k, ty, ok, x, q, a, m, s, ms, p, ns, pi}` —`ms`, lo que tardaste; `p`, la nota del micro (0-100); `ns`, «No lo sé», y `pi`, con pista—, `pron`: cada frase que te ha oído el micro `{t, n, ok, s, u, d, x}`: veces, bien, suma y última nota, día y lo último que oyó si no fue perfecto), `<c>-tarjetas` (el estado SM-2 de cada tarjeta y `rev`: cómo las puntúas cada día), `<c>-propias`, `<c>-generadas` y `<c>-niveles` (unidades de los niveles 2 y 3: `{u: {n2u1: {plan, lecciones, lecturas}}}`, ids `<c>-n2u1-1` y `<c>-n2u1-r1`).

Fuentes bajo SIL Open Font License (ver `fonts/`).
