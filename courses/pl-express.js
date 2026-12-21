// Glossa · polaco · plan express de Nochebuena: 20 días, una hora y cuarto al día en tres ratos, solo lo que vas a usar.
// Del 5 al 24 de diciembre (llega el 24 por la tarde, justo para la cena: el día 20 es la chuleta del viaje). Cada
// día: por la mañana, una lección de 15 minutos con 5-10 frases y las tarjetas; durante el día, escuchar; por la
// noche, hablar (`bloques`). Debajo de cada frase, cómo suena con letras españolas (Core.plPron). Casi todas las
// frases son las mismas del curso de 8 semanas, con su misma tarjeta: lo que aprendes aquí sigue valiendo después.
// Vocabulario: [polaco, español] o [polaco, español, 'entender'] para lo que basta con entender (lo que te dirán):
// esas no salen en «Dilo» ni en «Ordena».
window.CONTENT.pl.express = {
  id: 'pl-nochebuena',
  titulo: 'Plan Nochebuena',
  lema: '20 días, una hora y cuarto al día en tres ratos: lo que vas a decir y a oír en Navidad',
  desde: '2026-12-05', hasta: '2026-12-24', dias: 20, minutos: 75,
  // Lo que Hoy, Ajustes y el informe dicen de este plan con sus palabras (planTexto en js/app.js; un plan que no las
  // trae dice lo general). {ella}: el nombre de tu chica.
  textos: {
    faltan: 'para Nochebuena con la familia de {ella}',
    hoy: ['Hoy es Nochebuena.', 'En el viaje, la chuleta del día 20 y escuchar y repetir; al llegar, a disfrutar. Wesołych Świąt!'],
    despues: 'Pasada la Nochebuena: repasa lo que usaste y, cuando quieras, vuelve al curso.',
    intro: ['Tu plan hasta Nochebuena.', '20 días, una hora y cuarto al día en tres ratos, solo polaco. Por la mañana, una lección de 15 minutos con 5 a 10 frases que vas a decir u oír de verdad, con cómo suenan escritas a la española (la sílaba en MAYÚSCULAS es la fuerte), y 10 de tarjetas. Durante el día, 20 minutos de escuchar. Por la noche, 30 de hablar.',
      'Mientras dure, Hoy solo te pone polaco; latín, griego e italiano siguen donde los dejaste. Se apaga en Ajustes.'],
    terminado: '¡Plan terminado! Sigue con las tarjetas y el audio para que no se te olvide.',
    atraso: 'Haz dos al día (son de 15 minutos) hasta ponerte al día; si vas justo, las de repaso (días 7 y 14) se pueden saltar.',
    lecFin: 'Plan terminado: repasa la chuleta del día 20',
    solo: 'Hasta Nochebuena, solo polaco',
    ajustes: 'una hora y cuarto al día (75 minutos) en tres ratos: por la mañana, la lección y las tarjetas; durante el día, escuchar; por la noche, hablar. Solo polaco.',
    interruptor: 'Plan express encendido: Hoy solo enseña polaco, con la lección del día (se apaga solo una semana después de Nochebuena)'
  },
  // El último día (el 24) llega por la tarde, casi a la hora de la cena: no hay rato de noche (la cena es la noche) y
  // durante el día, en el viaje, la chuleta.
  ultimo: {
    sin: ['noche'],
    que: { dia: 'En el viaje: escuchar y repetir la chuleta' },
    nota: { noche: 'Esta noche, la cena de verdad: lo que has practicado, en la mesa.' }
  },
  // Lo que se le dice a Claude en la conversación mientras dura el plan ({dia}: el día por el que vas).
  nivelIA: 'Está en el día {dia} de un plan exprés de 20 días para la Nochebuena: aprende frases hechas (saludar, presentarse, la mesa, brindar, felicitar), casi sin gramática; es principiante absoluto (A0-A1). Usa las frases del plan tal cual y no le pidas formas que no conoce.',
  // Los tres ratos de cada día. `tareas`: [actividad, nombre, minutos, vista]; la actividad es la clave con la que
  // Glossa cuenta el tiempo (lec lección, rep tarjetas y ejercicios, aud escuchar y repetir, esc escucha nativa, hab
  // grabarte, con conversación con Claude, rit hablar a tu ritmo, res responder a la familia). `act`: todo lo que
  // cuenta en ese rato (por la noche, también la sesión con ella, par, y grabarte). `sinClave`: [actividad, nombre,
  // vista], lo que se hace en los minutos de la conversación si no tienes clave de Claude. Kairós pone cada rato en tu
  // agenda con lo que toca ese día y lo da por hecho cuando llevas `listo` minutos (planKairos, en js/app.js). Para
  // «Tu plan de estudio» de Kairós, cómo se llama la rutina de cada rato (`rutina`), a qué hora va (`hora`, si tiene)
  // y lo que se hace en él (`detalle`).
  bloques: [
    { id: 'manana', titulo: 'Por la mañana', que: 'Lección y tarjetas', min: 25, listo: 20, act: ['lec', 'rep'],
      rutina: 'Lección y tarjetas de polaco', hora: '9:45', detalle: 'la lección del día y las tarjetas',
      tareas: [['lec', 'Lección del día', 15, 'leccion'], ['rep', 'Tarjetas', 10, 'repasar']] },
    { id: 'dia', titulo: 'Durante el día', que: 'Escuchar', min: 20, listo: 15, act: ['aud', 'esc'],
      rutina: 'Escuchar polaco', detalle: 'escuchar y repetir (vale andando) y escucha nativa',
      tareas: [['aud', 'Escuchar y repetir', 10, 'drill'], ['esc', 'Escucha nativa', 10, 'escucha']] },
    { id: 'noche', titulo: 'Por la noche', que: 'Hablar', min: 30, listo: 25, act: ['con', 'res', 'rit', 'hab', 'par'],
      rutina: 'Hablar polaco', hora: '21:30', detalle: 'responder a la familia (o conversación con Claude) y hablar a tu ritmo; con ella, cuando podáis',
      tareas: [['con', 'Conversación', 15, 'chat'], ['rit', 'Hablar a tu ritmo', 15, 'ritmo']],
      sinClave: ['res', 'Responder a la familia', 'responder'] }
  ],
  // Responder a la familia (Hablar › Responder a la familia; sin clave de Claude, es la conversación de la noche): lo que
  // te van a decir o a preguntar en casa y en la cena, y cómo puedes contestar con las frases del plan. Sale desde que
  // haces la lección del día `dia` (la de la frase más tardía). `de`: quién te lo dice; `r`: respuestas que valen,
  // [polaco, español], la primera la más completa; «…» es tu nombre (el de Ajustes; sin él, se queda «…»). `nota`: lo
  // que conviene saber. Todas salen palabra a palabra (courses/pl-palabras.js).
  responder: {
    titulo: 'Responder a la familia',
    intro: 'Te dicen o te preguntan lo de verdad: en la puerta, en la mesa y con el opłatek. Primero, de oído (como allí, sin el texto delante): elige qué te han dicho. Después elige qué contestar y dilo en polaco; te corrijo palabra a palabra y lo repites.',
    preguntas: [
      { dia: 3, de: 'su madre', q: ['Jak się masz?', '¿Qué tal estás?'], r: [['Dobrze, dziękuję. A Pani?', 'Bien, gracias. ¿Y usted?']],
        nota: 'A sus padres, de usted: «A Pani?» a ella y «A Pan?» a él. A tu chica o a alguien joven, «A ty?».' },
      { dia: 6, de: 'su madre', q: ['Jak masz na imię?', '¿Cómo te llamas?'], r: [['Mam na imię… Miło mi Panią poznać.', 'Me llamo… Encantado de conocerla.'], ['Mam na imię…', 'Me llamo…']] },
      { dia: 6, de: 'su padre', q: ['Skąd jesteś?', '¿De dónde eres?'], r: [['Jestem z Hiszpanii. Mieszkam w Madrycie.', 'Soy de España. Vivo en Madrid.'], ['Jestem z Hiszpanii.', 'Soy de España.'], ['Jestem z Madrytu.', 'Soy de Madrid.']],
        nota: '«Skąd?» es «¿de dónde?», y se contesta con «z» (de): «z Hiszpanii», «z Madrytu». «W Madrycie» es «en Madrid»: eso va con «Gdzie mieszkasz?» (¿dónde vives?).' },
      { dia: 6, de: 'su padre', q: ['Czym się zajmujesz?', '¿A qué te dedicas?'], r: [['Pracuję w firmie w Madrycie.', 'Trabajo en una empresa en Madrid.'], ['Pracuję w firmie.', 'Trabajo en una empresa.']] },
      { dia: 6, de: 'su madre', q: ['Gdzie mieszkasz?', '¿Dónde vives?'], r: [['Mieszkam w Madrycie.', 'Vivo en Madrid.']] },
      { dia: 7, de: 'su tía', q: ['A u was w Hiszpanii też jecie karpia na Wigilię?', '¿Y en España también coméis carpa en Nochebuena?'], r: [['Przepraszam, nie rozumiem. Wolniej, proszę.', 'Perdón, no entiendo. Más despacio, por favor.'], ['Może Pani powtórzyć?', '¿Puede repetirlo? (a ella)']],
        nota: 'Si no lo entiendes, dilo: es lo más útil que vas a decir. Con «Más despacio» lo oyes como te lo repetirían.' },
      { dia: 8, de: 'su madre', q: ['Dobry wieczór! Wejdź, proszę.', '¡Buenas noches! Pasa, por favor.'], r: [['Dobry wieczór! Dziękuję za zaproszenie.', '¡Buenas noches! Gracias por la invitación.'], ['Dobry wieczór! Proszę, to dla Pani.', '¡Buenas noches! Tome, es para usted.']] },
      { dia: 8, de: 'su madre', q: ['Jak minęła podróż?', '¿Qué tal el viaje?'], r: [['Dobrze, dziękuję. Jestem trochę zmęczony.', 'Bien, gracias. Estoy un poco cansado.'], ['Dobrze, dziękuję.', 'Bien, gracias.']] },
      { dia: 8, de: 'su padre', q: ['Rozbierz się!', '¡Quítate el abrigo!'], r: [['Dziękuję. Czy mam zdjąć buty?', 'Gracias. ¿Me quito los zapatos?']],
        nota: 'En las casas polacas se suelen quitar los zapatos: pregúntalo.' },
      { dia: 9, de: 'su abuela', q: ['Częstuj się!', '¡Sírvete!'], r: [['Dziękuję, wszystko jest pyszne.', 'Gracias, todo está buenísimo.'], ['Dziękuję!', '¡Gracias!']] },
      { dia: 9, de: 'su madre', q: ['Smakuje ci?', '¿Te gusta? (la comida)'], r: [['Bardzo mi smakuje.', 'Me gusta mucho.'], ['Wszystko jest pyszne.', 'Todo está buenísimo.'], ['Przepyszne!', '¡Riquísimo!']] },
      { dia: 10, de: 'su madre', q: ['Nałożyć ci jeszcze?', '¿Te sirvo más?'], r: [['Tak, poproszę. Tylko troszeczkę.', 'Sí, por favor. Solo un poquito.'], ['Dziękuję, już nie mogę.', 'Gracias, ya no puedo más.'], ['Może później.', 'Quizá luego.']] },
      { dia: 10, de: 'su abuela', q: ['Weź jeszcze kawałek!', '¡Coge otro trozo!'], r: [['Dziękuję, już się najadłem.', 'Gracias, ya he comido bastante.'], ['Tylko troszeczkę.', 'Solo un poquito.']],
        nota: 'Las abuelas insisten: dilo con una sonrisa. Y si quieres, «Może później», quizá luego.' },
      { dia: 11, de: 'su padre', q: ['Czego się napijesz?', '¿Qué vas a tomar?'], r: [['Poproszę szklankę wody.', 'Un vaso de agua, por favor.'], ['Poproszę herbatę.', 'Un té, por favor.'], ['Napiję się herbaty.', 'Me tomaré un té.']],
        nota: 'Lo más fácil: «Poproszę…» (quisiera…) y lo que quieras tomar: «Poproszę herbatę». Con «napić się» (tomarse algo) va «się»: «Napiję się herbaty» (me tomaré un té).' },
      { dia: 11, de: 'su madre', q: ['Napijesz się herbaty?', '¿Te tomas un té?'], r: [['Tak, poproszę.', 'Sí, por favor.'], ['Nie, dziękuję.', 'No, gracias.']] },
      { dia: 12, de: 'su padre', q: ['Spróbuj pierogów!', '¡Prueba los pierogi!'], r: [['Dziękuję! Z czym są te pierogi?', '¡Gracias! ¿De qué son estos pierogi?'], ['Pierwszy raz jem pierogi.', 'Es la primera vez que como pierogi.']] },
      { dia: 12, de: 'su abuela', q: ['Uważaj na ości!', '¡Cuidado con las espinas!'], r: [['Dziękuję!', '¡Gracias!'], ['Przepraszam, co to znaczy?', 'Perdón, ¿qué significa?']],
        nota: 'Si una palabra no te suena, pregunta por ella. «Ości» son las espinas: la carpa tiene muchas.' },
      { dia: 13, de: 'su padre', q: ['Na zdrowie!', '¡Salud!'], r: [['Na zdrowie! Zdrowie gospodarzy!', '¡Salud! ¡Por los anfitriones!'], ['Za rodzinę!', '¡Por la familia!'], ['Na zdrowie!', '¡Salud!']] },
      { dia: 15, de: 'su madre', q: ['Smacznego!', '¡Que aproveche!'], r: [['Dziękuję, wzajemnie!', '¡Gracias, igualmente!'], ['Smacznego!', '¡Que aproveche!']] },
      { dia: 15, de: 'su tía', q: ['Wesołych Świąt!', '¡Feliz Navidad!'], r: [['Wzajemnie! Wszystkiego najlepszego!', '¡Igualmente! ¡Todo lo mejor!'], ['Wesołych Świąt!', '¡Feliz Navidad!']] },
      { dia: 16, de: 'su madre', q: ['Podzielmy się opłatkiem!', '¡Compartamos el opłatek!'], r: [['Wesołych Świąt! Życzę Pani zdrowia i szczęścia.', '¡Feliz Navidad! Le deseo salud y felicidad.']],
        nota: 'Con el opłatek, cada uno parte un trocito de la oblea del otro y le desea algo.' },
      { dia: 16, de: 'su madre', q: ['Zdrowia, szczęścia, pomyślności!', '¡Salud, felicidad y prosperidad!'], r: [['Dziękuję, wzajemnie!', '¡Gracias, igualmente!'], ['Dziękuję! Żebyśmy za rok znowu byli razem!', '¡Gracias! ¡Que el año que viene volvamos a estar juntos!']] },
      { dia: 16, de: 'su abuela', q: ['Żebyś szybko nauczył się polskiego!', '¡Que aprendas polaco pronto!'], r: [['Dziękuję, bardzo się staram.', 'Gracias, me esfuerzo mucho.'], ['Dziękuję!', '¡Gracias!']] },
      { dia: 17, de: 'su tía', q: ['Jak się poznaliście?', '¿Cómo os conocisteis?'], r: [['Poznaliśmy się w Madrycie dwa lata temu.', 'Nos conocimos en Madrid hace dos años.']] },
      { dia: 17, de: 'su tía', q: ['Jak długo jesteście razem?', '¿Cuánto tiempo lleváis juntos?'], r: [['Dwa lata.', 'Dos años.']] },
      { dia: 17, de: 'su tía', q: ['Kiedy ślub?', '¿Para cuándo la boda?'], r: [['Zobaczymy!', '¡Ya veremos!']], nota: 'La pregunta de todas las Navidades: con una sonrisa.' },
      { dia: 17, de: 'su padre', q: ['Podoba ci się w Polsce?', '¿Te gusta Polonia?'], r: [['Bardzo mi się tu podoba. Pierwszy raz spędzam święta w Polsce.', 'Me gusta mucho estar aquí. Es la primera vez que paso la Navidad en Polonia.'], ['Bardzo mi się tu podoba.', 'Me gusta mucho estar aquí.']] },
      { dia: 19, de: 'su madre', q: ['To dla ciebie.', 'Esto es para ti.'], r: [['Dziękuję za prezent! Czy mogę otworzyć?', '¡Gracias por el regalo! ¿Puedo abrirlo?'], ['Bardzo mi się podoba!', '¡Me gusta mucho!']] },
      { dia: 20, de: 'su padre', q: ['Do widzenia!', '¡Adiós!'], r: [['Dziękuję za gościnę, było wspaniale. Do zobaczenia!', 'Gracias por la hospitalidad, ha sido estupendo. ¡Nos vemos!'], ['Dziękuję za wszystko. Zapraszam do Madrytu!', 'Gracias por todo. ¡Os invito a Madrid!']] }
    ]
  },
  // Ensayo de la cena (Hablar › Ensayo de la cena; en los últimos días, lo primero de Hoy): la noche en orden, lo que
  // dices tú en cada momento. `momentos`: {que, frases: [[polaco, español, cuándo], …]}. Te digo el momento y lo que
  // quieres decir en español, y lo dices en polaco; lo que no sale vuelve a las pocas frases. Son frases del plan o del
  // curso (con su misma tarjeta, si la tienen), y salen palabra a palabra (courses/pl-palabras.js). En los últimos días
  // (`dias`: los que faltan para el último, contando este), Hoy lo pone primero y Audio para hablar empieza por ellas,
  // en este orden: para el viaje.
  ensayo: {
    titulo: 'Ensayo de la cena',
    intro: 'La noche en orden: llegar, el opłatek, la mesa, el brindis, los regalos y despedirte. Te digo el momento y lo que quieres decir; dilo en polaco, sin prisa. Lo que no sale vuelve a las pocas frases.',
    hoy: 'Estos días, lo que más te ayuda es decirlo en voz alta: el ensayo de la cena, la noche en orden (unos 10 minutos), y responder a la familia.',
    dias: 4,
    momentos: [
      { que: 'Al llegar', frases: [
        ['Dobry wieczór! Dziękuję za zaproszenie.', '¡Buenas noches! Gracias por la invitación.', 'En la puerta'],
        ['Miło mi Panią poznać.', 'Encantado de conocerla.', 'A su madre'],
        ['Proszę, to dla Pani.', 'Tome, es para usted.', 'Con las flores, a su madre'],
        ['Przyniosłem butelkę wina.', 'He traído una botella de vino.', 'Con el vino, a su padre'],
        ['Jak tu pięknie!', '¡Qué bonito está todo!', 'Al entrar en la casa'],
        ['Dobrze, dziękuję. Jestem trochę zmęczony.', 'Bien, gracias. Estoy un poco cansado.', 'Cuando te preguntan qué tal el viaje']] },
      { que: 'Presentarte', frases: [
        ['Jestem z Hiszpanii.', 'Soy de España.', 'Cuando te preguntan de dónde eres'],
        ['Uczę się polskiego.', 'Estoy aprendiendo polaco.', 'Para que te hablen despacio'],
        ['Bardzo mi się tu podoba.', 'Me gusta mucho estar aquí.', 'Cuando te preguntan si te gusta Polonia']] },
      { que: 'El opłatek', frases: [
        ['Wesołych Świąt! Życzę Pani zdrowia i szczęścia.', '¡Feliz Navidad! Le deseo salud y felicidad.', 'A su madre (a su padre, «Panu»)'],
        ['Zdrowia, szczęścia, pomyślności!', '¡Salud, felicidad y prosperidad!', 'A los demás'],
        ['Wzajemnie! Wszystkiego najlepszego!', '¡Igualmente! ¡Todo lo mejor!', 'Cuando te desean algo'],
        ['Żebyśmy za rok znowu byli razem!', '¡Que el año que viene volvamos a estar juntos!', 'A ella, o a todos']] },
      { que: 'En la mesa', frases: [
        ['Smacznego!', '¡Que aproveche!', 'Antes de empezar a cenar'],
        ['Dziękuję, wzajemnie!', '¡Gracias, igualmente!', 'Cuando te dicen «Smacznego!»'],
        ['Kto to przygotował?', '¿Quién lo ha preparado?', 'Con el primer plato'],
        ['Bardzo mi smakuje. Przepyszne!', 'Me gusta mucho. ¡Riquísimo!', 'Cuando te preguntan si te gusta'],
        ['Podaj mi, proszę, sól.', 'Pásame la sal, por favor.', 'A ella, o a sus hermanos'],
        ['Tak, poproszę. Tylko troszeczkę.', 'Sí, por favor. Solo un poquito.', 'Cuando te ofrecen más'],
        ['Dziękuję, już nie mogę.', 'Gracias, ya no puedo más.', 'Cuando insisten y ya no puedes'],
        ['Wszystko było pyszne!', '¡Estaba todo buenísimo!', 'Al acabar, a su madre'],
        ['Na zdrowie! Zdrowie gospodarzy!', '¡Salud! ¡Por los anfitriones!', 'Si se brinda']] },
      { que: 'Si te pierdes', frases: [
        ['Przepraszam, nie rozumiem. Wolniej, proszę.', 'Perdón, no entiendo. Más despacio, por favor.', 'Cuando no entiendes lo que te dicen'],
        ['Może Pani powtórzyć?', '¿Puede repetirlo?', 'A su madre (a su padre, «Pan»)']] },
      { que: 'Los regalos', frases: [
        ['To tylko drobiazg.', 'Es solo un detalle.', 'Al dar los tuyos'],
        ['Dziękuję za prezent! Bardzo mi się podoba!', '¡Gracias por el regalo! ¡Me gusta mucho!', 'Al abrir el tuyo, delante de todos']] },
      { que: 'Al final', frases: [
        ['Czy mogę pomóc?', '¿Puedo ayudar?', 'Al recoger la mesa'],
        ['Dziękuję za wszystko.', 'Gracias por todo.', 'Al final de la noche'],
        ['Dobranoc.', 'Buenas noches.', 'Al irte a dormir']] }
    ]
  },
  semanas: [
    {
      n: 1, titulo: 'Lo básico: saludar, entender y presentarte', dias: [1, 7],
      escena: 'padres',
      escucha: 'Super Easy Polish (el pódcast A1) o Easy Polish: gente saludándose y presentándose. No intentes entenderlo todo: caza lo que ya sabes (dzień dobry, dziękuję, nie rozumiem, mam na imię).',
      hablar: 'Conoce a sus padres: te saludan en la puerta y te hacen las preguntas típicas. Contesta con tu presentación y, si te pierdes, «Przepraszam, wolniej, proszę».',
      meta: 'Al acabar la semana saludas bien según la hora, das las gracias, pides que te repitan más despacio y te presentas en 30 segundos sin mirar.',
      controles: ['Saludo correcto de día, de noche y al irme a dormir', 'Sé pedir que me lo repitan más despacio', 'Me presento en 30 segundos sin mirar', 'Entiendo las 6 preguntas típicas (nombre, de dónde, trabajo…)'],
      pareja: {
        tema: 'Que te salude como lo harían sus padres al abrir la puerta y te haga las preguntas típicas, a su velocidad normal. Tú contestas o pides que te lo repita: «Przepraszam, nie rozumiem. Wolniej, proszę». Que te diga cómo llamar a cada familiar (Pan, Pani, ciocia…).',
        preguntas: [['Jak masz na imię?', '¿Cómo te llamas?'], ['Skąd jesteś?', '¿De dónde eres?'], ['Gdzie mieszkasz?', '¿Dónde vives?'], ['Czym się zajmujesz?', '¿A qué te dedicas?'], ['Jak się masz?', '¿Qué tal estás?']],
        frases: ['Dobry wieczór.', 'Dziękuję bardzo.', 'Przepraszam.', 'Może Pani powtórzyć?', 'Wolniej, proszę.', 'Miło mi Panią poznać.', 'Uczę się polskiego.'],
        reto: ['Dobry wieczór! Mam na imię… Jestem z Hiszpanii. Uczę się polskiego. Miło mi!', 'Tu presentación entera, de un tirón y sin mirar: «¡Buenas noches! Me llamo… Soy de España. Estoy aprendiendo polaco. ¡Encantado!».']
      },
      lecciones: [
        {
          id: 'plx-1', dia: 1, titulo: 'Saludar y dar las gracias', min: 15,
          intro: 'Lo que vas a decir cien veces al día. Debajo de cada frase tienes cómo suena, escrito a la española: la sílaba en MAYÚSCULAS es la fuerte. Escucha, repite cada una tres veces en voz alta y no te preocupes por la gramática: hoy no hay.',
          bloques: [
            { t: 'tabla', cab: ['Polaco', 'Cuándo'], audio: [0], filas: [
              ['Dzień dobry.', 'Al llegar, de día y hasta las 5 o 6 de la tarde, aunque ya sea de noche (en diciembre oscurece a las tres y media). Vale con todo el mundo: ante la duda, este.'],
              ['Dobry wieczór.', 'Al llegar, ya por la noche (de las 6 en adelante).'],
              ['Cześć!', 'Hola y adiós, de tú: con tu chica, sus hermanos, gente joven.'],
              ['Do widzenia.', 'Adiós, de usted: a sus padres, la abuela, los tíos.'],
              ['Dobranoc.', 'Buenas noches, al irte a dormir.']] },
            { t: 'ej', items: [['Dziękuję.', 'Gracias.'], ['Dziękuję bardzo.', 'Muchas gracias.'], ['Proszę.', 'Por favor; tome; de nada.'], ['Przepraszam.', 'Perdón; disculpe.']] },
            { t: 'nota', x: '*Dobry wieczór* suena «DO-bri VIE-chur»: la *w* es una «v» de verdad (labio de abajo con los dientes de arriba), *cz* es nuestra «ch» y la *ó* es una «u». Y *Dzień* es «dyeñ», de un solo golpe.' },
            { t: 'nota', x: 'Cómo leer lo que va debajo de cada frase: la sílaba en MAYÚSCULAS es la fuerte; «z» es una «s» zumbada, como la de «mismo» (nunca la z de «zapato»); «zh», esa misma pero de «sh» (la j francesa de «je»); «sh», la sh inglesa de «show»; «j», nuestra jota; «w», una u breve, como en «huevo»; «on» y «en», nasales, como en francés. La «i» tras consonante a veces es la *y* polaca: una i más oscura, entre la i y la u.' }
          ],
          vocab: [
            ['Dzień dobry.', 'Buenos días; buenas tardes (formal).'],
            ['Dobry wieczór.', 'Buenas noches (al llegar).'],
            ['cześć', 'hola; adiós (informal)'],
            ['Do widzenia.', 'Adiós (formal).'],
            ['Dobranoc.', 'Buenas noches (al acostarse).'],
            ['Dziękuję.', 'Gracias.'],
            ['Dziękuję bardzo.', 'Muchas gracias.'],
            ['Proszę.', 'Por favor; de nada; tome.'],
            ['Przepraszam.', 'Perdón; disculpe.']
          ],
          ejercicios: [
            { t: 'oir', x: 'Dobry wieczór.', ops: ['Dobry wieczór.', 'Dzień dobry.', 'Dobranoc.'], ok: 0 },
            { t: 'mc', q: 'Son las nueve de la noche y te abren la puerta sus padres. Dices:', ops: ['Dobry wieczór.', 'Dobranoc.', 'Cześć!'], ok: 0 },
            { t: 'mc', q: 'Te vas a la cama y te despides de todos:', ops: ['Dobranoc.', 'Dobry wieczór.', 'Dzień dobry.'], ok: 0 },
            { t: 'oir', x: 'Przepraszam.', ops: ['Przepraszam.', 'Proszę.', 'Dziękuję.'], ok: 0 },
            { t: 'mc', q: 'Al despedirte de la abuela, de usted:', ops: ['Do widzenia.', 'Cześć!', 'Dobry wieczór.'], ok: 0 },
            { t: 'decir', es: 'Buenas noches (al llegar).', x: 'Dobry wieczór.' },
            { t: 'decir', es: 'Muchas gracias.', x: 'Dziękuję bardzo.' }
          ]
        },
        {
          id: 'plx-2', dia: 2, titulo: 'Cuando no entiendes (y te va a pasar)', min: 15,
          intro: 'No vas a entenderlo todo, y no pasa nada: lo importante es no quedarte callado. Con estas frases la conversación sigue, te hablan más despacio y además aprendes. Son tu salvavidas: llévalas siempre encima.',
          bloques: [
            { t: 'tabla', cab: ['Polaco', 'Para qué'], audio: [0], filas: [
              ['Nie rozumiem.', 'No entiendo.'],
              ['Możesz powtórzyć?', '¿Puedes repetirlo? (de tú)'],
              ['Wolniej, proszę.', 'Más despacio, por favor.'],
              ['Co to znaczy?', '¿Qué significa esto?'],
              ['Jak to się mówi po polsku?', '¿Cómo se dice esto en polaco? (señalando algo)'],
              ['Nie wiem, jak to powiedzieć.', 'No sé cómo decirlo.'],
              ['Słucham?', '¿Perdón?, ¿cómo? (no lo has oído bien)']] },
            { t: 'ej', items: [['Mówię jeszcze słabo po polsku.', 'Todavía no hablo bien polaco (y así te hablan más despacio).'], ['Aha, już rozumiem!', '¡Ah, ya lo entiendo!']] },
            { t: 'nota', x: 'Con los padres y la abuela, de usted, se cambia el verbo: *Może Pan powtórzyć?* (a él) o *Może Pani powtórzyć?* (a ella). Si se te olvida, *Przepraszam, wolniej, proszę* vale con todo el mundo.' }
          ],
          vocab: [
            ['Nie rozumiem.', 'No entiendo.'],
            ['Możesz powtórzyć?', '¿Puedes repetirlo?'],
            ['Wolniej, proszę.', 'Más despacio, por favor.'],
            ['Co to znaczy?', '¿Qué significa esto?'],
            ['Jak to się mówi po polsku?', '¿Cómo se dice esto en polaco?'],
            ['Nie wiem, jak to powiedzieć.', 'No sé cómo decirlo.'],
            ['Mówię jeszcze słabo po polsku.', 'Todavía no hablo bien polaco.'],
            ['Aha, już rozumiem!', '¡Ah, ya lo entiendo!'],
            ['Słucham?', '¿Perdón?, ¿cómo? (no lo has oído bien)']
          ],
          ejercicios: [
            { t: 'mc', q: 'La abuela te dice algo muy rápido y no te enteras. Dices:', ops: ['Przepraszam, wolniej, proszę.', 'Dziękuję bardzo.', 'Do widzenia.'], ok: 0 },
            { t: 'oir', x: 'Nie rozumiem.', ops: ['Nie rozumiem.', 'Nie wiem.', 'Rozumiem.'], ok: 0 },
            { t: 'mc', q: 'Señalas un plato y quieres saber cómo se llama en polaco:', ops: ['Jak to się mówi po polsku?', 'Co to znaczy?', 'Możesz powtórzyć?'], ok: 0 },
            { t: 'oir', x: 'Możesz powtórzyć?', ops: ['Możesz powtórzyć?', 'Możesz pomóc?', 'Możesz mówić?'], ok: 0 },
            { t: 'orden', es: 'No sé cómo decirlo.', x: 'Nie wiem, jak to powiedzieć.' },
            { t: 'decir', es: 'No entiendo.', x: 'Nie rozumiem.' },
            { t: 'decir', es: 'Más despacio, por favor.', x: 'Wolniej, proszę.' },
            { t: 'decir', es: '¿Puedes repetirlo?', x: 'Możesz powtórzyć?' }
          ]
        },
        {
          id: 'plx-3', dia: 3, titulo: 'Presentarte en 30 segundos', min: 15,
          intro: 'Tu presentación entera son cinco frases. Apréndelas como un bloque, en este orden, hasta que te salgan solas: es lo primero que te van a pedir y causa muy buena impresión.',
          bloques: [
            { t: 'tabla', cab: ['Polaco', 'Español'], audio: [0], filas: [
              ['Miło mi Panią poznać.', 'Encantado de conocerla (a la madre, de usted).'],
              ['Mam na imię…', 'Me llamo… (y tu nombre)'],
              ['Jestem z Hiszpanii.', 'Soy de España.'],
              ['Mieszkam w Madrycie.', 'Vivo en Madrid.'],
              ['Uczę się polskiego.', 'Estoy aprendiendo polaco.'],
              ['Miło mi.', 'Encantado (más corto, para todos).']] },
            { t: 'ej', items: [['Jak się masz?', '¿Qué tal estás?'], ['Dobrze, dziękuję. A ty?', 'Bien, gracias. ¿Y tú?']] },
            { t: 'nota', x: 'A él, de usted: *Miło mi Pana poznać* (Pana, con «a»). A ella: *Panią* («PA-ñon»). Y la *ę* de *Uczę* casi no suena al final: «U-che».' }
          ],
          vocab: [
            ['Miło mi.', 'Encantado/a.'],
            ['Miło mi Panią poznać.', 'Encantado de conocerla (a ella).'],
            ['Mam na imię…', 'Me llamo…'],
            ['Jestem z Hiszpanii.', 'Soy de España.'],
            ['Mieszkam w Madrycie.', 'Vivo en Madrid.'],
            ['Uczę się polskiego.', 'Estoy aprendiendo polaco.'],
            ['Jak się masz?', '¿Qué tal estás?'],
            ['Dobrze, dziękuję. A ty?', 'Bien, gracias. ¿Y tú?']
          ],
          ejercicios: [
            { t: 'mc', q: 'Te presentan a la madre de tu chica. Le dices:', ops: ['Miło mi Panią poznać.', 'Miło mi Pana poznać.', 'Cześć, jak się masz?'], ok: 0 },
            { t: 'oir', x: 'Jestem z Hiszpanii.', ops: ['Jestem z Hiszpanii.', 'Jestem z Polski.', 'Jestem Hiszpanem.'], ok: 0 },
            { t: 'mc', q: '«Jak się masz?» significa:', ops: ['¿Qué tal estás?', '¿Cómo te llamas?', '¿De dónde eres?'], ok: 0 },
            { t: 'orden', es: 'Estoy aprendiendo polaco.', x: 'Uczę się polskiego.' },
            { t: 'orden', es: 'Bien, gracias. ¿Y tú?', x: 'Dobrze, dziękuję. A ty?' },
            { t: 'decir', es: 'Soy de España.', x: 'Jestem z Hiszpanii.' },
            { t: 'decir', es: 'Vivo en Madrid.', x: 'Mieszkam w Madrycie.' },
            { t: 'decir', es: 'Encantado.', x: 'Miło mi.' }
          ]
        },
        {
          id: 'plx-4', dia: 4, titulo: 'Reaccionar: sí, no, claro, ¿de verdad?', min: 15,
          intro: 'En una cena, la mitad de lo que dices son reacciones cortas. Con estas ocho pareces mucho más metido en la conversación de lo que estás, y ganas tiempo para pensar.',
          bloques: [
            { t: 'tabla', cab: ['Polaco', 'Español'], audio: [0], filas: [
              ['Tak, poproszę.', 'Sí, por favor (cuando te ofrecen algo).'],
              ['Nie, dziękuję.', 'No, gracias.'],
              ['Oczywiście.', 'Claro; por supuesto.'],
              ['Naprawdę?', '¿De verdad?'],
              ['Ciekawe!', '¡Qué interesante!'],
              ['Myślę, że tak.', 'Creo que sí.'],
              ['Nie wiem.', 'No sé.'],
              ['Nie ma problemu.', 'No hay problema.']] },
            { t: 'nota', x: '*Tak* es «sí» y *nie* es «no» (y también el «no» de los verbos: *nie wiem*, *nie rozumiem*). En polaco *nie* suena «ñe».' }
          ],
          vocab: [
            ['Tak, poproszę.', 'Sí, por favor.'],
            ['Nie, dziękuję.', 'No, gracias.'],
            ['Oczywiście.', 'Claro; por supuesto.'],
            ['Naprawdę?', '¿De verdad?'],
            ['Ciekawe!', '¡Qué interesante!'],
            ['Myślę, że tak.', 'Creo que sí.'],
            ['Nie wiem.', 'No sé.'],
            ['Nie ma problemu.', 'No hay problema.']
          ],
          ejercicios: [
            { t: 'mc', q: 'Te ofrecen un té y te apetece:', ops: ['Tak, poproszę.', 'Nie, dziękuję.', 'Nie wiem.'], ok: 0 },
            { t: 'mc', q: 'Te cuentan algo sorprendente. Reaccionas:', ops: ['Naprawdę?', 'Dobranoc.', 'Przepraszam.'], ok: 0 },
            { t: 'oir', x: 'Oczywiście.', ops: ['Oczywiście.', 'Ciekawe!', 'Naprawdę?'], ok: 0 },
            { t: 'oir', x: 'Nie wiem.', ops: ['Nie wiem.', 'Nie ma.', 'Nie mogę.'], ok: 0 },
            { t: 'orden', es: 'No hay problema.', x: 'Nie ma problemu.' },
            { t: 'decir', es: 'Sí, por favor.', x: 'Tak, poproszę.' },
            { t: 'decir', es: 'No, gracias.', x: 'Nie, dziękuję.' },
            { t: 'decir', es: '¿De verdad?', x: 'Naprawdę?' }
          ]
        },
        {
          id: 'plx-5', dia: 5, titulo: 'La familia: quién es quién', min: 15,
          intro: 'Vas a conocer a padres, abuelos, tíos y hermanos: con estas palabras entiendes de quién hablan y puedes preguntar. Pídele a ella que te diga quién es quién en su familia y apúntalo en Ajustes («Su familia»).',
          bloques: [
            { t: 'tabla', cab: ['Polaco', 'Español'], audio: [0], filas: [
              ['mama', 'mamá'], ['tata', 'papá'], ['rodzice', 'padres'], ['babcia', 'abuela'], ['dziadek', 'abuelo'],
              ['ciocia', 'tía'], ['wujek', 'tío'], ['brat', 'hermano'], ['siostra', 'hermana']] },
            { t: 'ej', items: [['To jest moja dziewczyna.', 'Esta es mi novia.'], ['To jest jej mama.', 'Esta es su madre (de ella).'], ['Babcia ma dziewięćdziesiąt lat.', 'La abuela tiene noventa años.']] },
            { t: 'nota', x: 'La *ci* de *ciocia* y *babcia* suena «ch» suave: «CHO-cha», «BAP-cha». Y *dziadek* empieza por «dy»: «DYA-dek».' }
          ],
          vocab: [
            ['mama', 'mamá'],
            ['tata', 'papá'],
            ['rodzice', 'padres'],
            ['babcia', 'abuela'],
            ['dziadek', 'abuelo'],
            ['ciocia', 'tía'],
            ['wujek', 'tío'],
            ['brat', 'hermano'],
            ['siostra', 'hermana'],
            ['To jest moja dziewczyna.', 'Esta es mi novia.']
          ],
          ejercicios: [
            { t: 'oir', x: 'babcia', ops: ['babcia', 'ciocia', 'mama'], ok: 0 },
            { t: 'oir', x: 'dziadek', ops: ['dziadek', 'wujek', 'tata'], ok: 0 },
            { t: 'mc', q: '«rodzice» son…', ops: ['los padres', 'los abuelos', 'los hermanos'], ok: 0 },
            { t: 'mc', q: '«ciocia» es…', ops: ['la tía', 'la abuela', 'la hermana'], ok: 0 },
            { t: 'orden', es: 'Esta es mi novia.', x: 'To jest moja dziewczyna.' },
            { t: 'decir', es: 'abuela', x: 'babcia' },
            { t: 'decir', es: 'Esta es mi novia.', x: 'To jest moja dziewczyna.' }
          ]
        },
        {
          id: 'plx-6', dia: 6, titulo: 'Las preguntas que te van a hacer', min: 15,
          intro: 'Estas preguntas te las van a hacer seguro, y casi siempre en este orden. Basta con entenderlas al vuelo: las respuestas ya las tienes del día 3. Y un truco de oro: contesta y devuelve la pregunta con *A ty?*',
          bloques: [
            { t: 'tabla', cab: ['Te preguntan', 'Significa', 'Contestas'], audio: [0, 2], filas: [
              ['Jak masz na imię?', '¿Cómo te llamas?', 'Mam na imię…'],
              ['Skąd jesteś?', '¿De dónde eres?', 'Jestem z Hiszpanii.'],
              ['Gdzie mieszkasz?', '¿Dónde vives?', 'Mieszkam w Madrycie.'],
              ['Czym się zajmujesz?', '¿A qué te dedicas?', 'Pracuję w firmie w Madrycie.'],
              ['Masz rodzeństwo?', '¿Tienes hermanos?', 'Mam brata. / Mam siostrę.'],
              ['Ile masz lat?', '¿Cuántos años tienes?', 'Mam … lat.']] },
            { t: 'nota', x: 'Para la edad: *Mam* + el número + *lat* (*Mam trzydzieści lat*); si el número acaba en 2, 3 o 4 (salvo 12, 13 y 14), *lata*: *Mam trzydzieści dwa lata*. Pídele a ella que te diga el tuyo y repítelo hasta que te salga. Lo normal es que la familia te tutee; alguno quizá te hable de usted al principio: *Czym się Pan zajmuje?* es la misma pregunta.' }
          ],
          vocab: [
            ['Jak masz na imię?', '¿Cómo te llamas?', 'entender'],
            ['Skąd jesteś?', '¿De dónde eres?', 'entender'],
            ['Gdzie mieszkasz?', '¿Dónde vives?', 'entender'],
            ['Czym się zajmujesz?', '¿A qué te dedicas?', 'entender'],
            ['Pracuję w firmie w Madrycie.', 'Trabajo en una empresa en Madrid.'],
            ['Masz rodzeństwo?', '¿Tienes hermanos?', 'entender'],
            ['Ile masz lat?', '¿Cuántos años tienes?', 'entender'],
            ['A ty?', '¿Y tú?']
          ],
          ejercicios: [
            { t: 'mc', q: 'Te preguntan «Skąd jesteś?». Contestas:', ops: ['Jestem z Hiszpanii.', 'Mam na imię Pablo.', 'Mieszkam w Madrycie.'], ok: 0 },
            { t: 'mc', q: 'Te preguntan «Czym się zajmujesz?». Te están preguntando…', ops: ['a qué te dedicas', 'dónde vives', 'cuántos años tienes'], ok: 0 },
            { t: 'oir', x: 'Gdzie mieszkasz?', ops: ['Gdzie mieszkasz?', 'Ile masz lat?', 'Jak masz na imię?'], ok: 0 },
            { t: 'oir', x: 'Masz rodzeństwo?', ops: ['Masz rodzeństwo?', 'Masz rodziców?', 'Masz dziewczynę?'], ok: 0 },
            { t: 'mc', q: '«Ile masz lat?» significa:', ops: ['¿Cuántos años tienes?', '¿Cuánto tiempo te quedas?', '¿Cuántos hermanos tienes?'], ok: 0 },
            { t: 'orden', es: 'Trabajo en una empresa en Madrid.', x: 'Pracuję w firmie w Madrycie.' },
            { t: 'decir', es: '¿Y tú?', x: 'A ty?' }
          ]
        },
        {
          id: 'plx-7', dia: 7, titulo: 'Repaso: tu primera conversación', min: 15,
          intro: 'Hoy no hay frases nuevas: juntamos las de la semana en una conversación de verdad, como la de la llegada. Léela en voz alta haciendo tú los dos papeles, y luego los ejercicios.',
          bloques: [
            { t: 'tabla', cab: ['Quién', 'Polaco', 'Español'], audio: [1], filas: [
              ['Ella (la madre)', 'Dobry wieczór!', '¡Buenas noches!'],
              ['Tú', 'Dobry wieczór. Miło mi Panią poznać.', 'Buenas noches. Encantado de conocerla.'],
              ['Ella', 'Jak masz na imię?', '¿Cómo te llamas?'],
              ['Tú', 'Mam na imię Pablo. Jestem z Hiszpanii.', 'Me llamo Pablo. Soy de España.'],
              ['Ella', 'Mówisz po polsku?', '¿Hablas polaco?'],
              ['Tú', 'Uczę się polskiego. Mówię jeszcze słabo po polsku.', 'Estoy aprendiendo polaco. Todavía no hablo bien polaco.'],
              ['Ella', 'Gdzie mieszkasz?', '¿Dónde vives?'],
              ['Tú', 'Przepraszam, nie rozumiem. Wolniej, proszę.', 'Perdone, no entiendo. Más despacio, por favor.'],
              ['Ella', 'Gdzie… miesz… kasz?', '¿Dónde… vi… ves?'],
              ['Tú', 'Aha, już rozumiem! Mieszkam w Madrycie.', '¡Ah, ya lo entiendo! Vivo en Madrid.']] },
            { t: 'nota', x: 'Cambia «Pablo» por tu nombre. Si esta semana te ha costado algo, no pasa nada: las tarjetas te lo seguirán sacando hasta que salga solo.' }
          ],
          vocab: [],
          ejercicios: [
            { t: 'mc', q: 'Te abren la puerta de noche. Lo primero que dices:', ops: ['Dobry wieczór.', 'Dobranoc.', 'Do widzenia.'], ok: 0 },
            { t: 'mc', q: 'No has entendido nada. Lo mejor:', ops: ['Przepraszam, nie rozumiem. Wolniej, proszę.', 'Tak, poproszę.', 'Nie ma problemu.'], ok: 0 },
            { t: 'oir', x: 'Czym się zajmujesz?', ops: ['Czym się zajmujesz?', 'Jak się masz?', 'Skąd jesteś?'], ok: 0 },
            { t: 'orden', es: 'Encantado de conocerla.', x: 'Miło mi Panią poznać.' },
            { t: 'orden', es: 'Todavía no hablo bien polaco.', x: 'Mówię jeszcze słabo po polsku.' },
            { t: 'decir', es: 'Soy de España. Estoy aprendiendo polaco.', x: 'Jestem z Hiszpanii. Uczę się polskiego.' },
            { t: 'decir', es: 'Perdón, no entiendo.', x: 'Przepraszam, nie rozumiem.' },
            { t: 'decir', es: '¡Ah, ya lo entiendo!', x: 'Aha, już rozumiem!' }
          ]
        }
      ],
      // Lecturas de la semana: textos cortos con lo de sus lecciones, para leer, escuchar y entender. Cada una sale
      // propuesta (Practicar › Leer, y en Hoy si vas por delante) desde la lección de su día; en Aprender, detrás de ella.
      lecturas: [
        {
          id: 'plx-r1', dia: 3, titulo: 'Wiadomość (un mensaje)', nivel: 'A1',
          texto: 'Cześć, kochanie!\nMoi rodzice już na ciebie czekają.\nMama pyta: „Skąd jest twój chłopak?”\nMówię: „Z Hiszpanii. Mieszka w Madrycie.”\nTata pyta: „Mówi po polsku?”\nMówię: „Trochę. Uczy się polskiego.”\nDo zobaczenia!',
          traduccion: '¡Hola, cariño!\nMis padres ya te están esperando.\nMamá pregunta: «¿De dónde es tu novio?».\nLe digo: «De España. Vive en Madrid».\nPapá pregunta: «¿Habla polaco?».\nLe digo: «Un poco. Está aprendiendo polaco».\n¡Hasta pronto!',
          glosa: {
            'cześć': '¡hola! (informal)', 'kochanie': 'cariño', 'moi': 'mis (de hombres, o de hombres y mujeres)', 'rodzice': 'padres', 'już': 'ya',
            'na': '«czekać na» = esperar a', 'ciebie': 'ti, a ti', 'czekają': 'esperan, están esperando (czekać)', 'mama': 'mamá', 'pyta': 'pregunta (pytać)',
            'skąd': 'de dónde', 'jest': 'es (być)', 'twój': 'tu (masc.)', 'chłopak': 'novio; chico', 'mówię': 'digo (mówić)', 'z': 'de, desde',
            'hiszpanii': 'España (genitivo de Hiszpania: «z Hiszpanii» = de España)', 'mieszka': 'vive (mieszkać)', 'w': 'en',
            'madrycie': 'Madrid (locativo de Madryt)', 'tata': 'papá', 'mówi': 'habla (mówić)', 'po': '«po polsku» = en polaco', 'polsku': '«po polsku» = en polaco',
            'trochę': 'un poco', 'uczy': '«uczy się» = aprende, está aprendiendo (uczyć się)', 'się': 'se («uczy się» = aprende)',
            'polskiego': 'polaco (genitivo, tras «uczyć się»)', 'do': '«do zobaczenia» = hasta pronto', 'zobaczenia': '«do zobaczenia» = hasta pronto, nos vemos'
          },
          preguntas: [
            { q: '¿Qué pregunta la madre?', ops: ['De dónde es él', 'Cuántos años tiene', 'A qué se dedica'], ok: 0 },
            { q: '¿Qué pregunta el padre?', ops: ['Si habla polaco', 'Dónde vive', 'Si tiene hambre'], ok: 0 },
            { q: '¿Qué le contesta ella al padre?', ops: ['Que lo habla un poco y lo está aprendiendo', 'Que no habla nada', 'Que lo habla muy bien'], ok: 0 }
          ]
        },
        {
          id: 'plx-r2', dia: 6, titulo: 'Pierwsza rozmowa (la primera conversación)', nivel: 'A1',
          texto: '— Dobry wieczór! Jak się masz?\n— Dobrze, dziękuję. A Pani?\n— Też dobrze. Skąd jesteś?\n— Jestem z Hiszpanii. Mieszkam w Madrycie.\n— Czym się zajmujesz?\n— Pracuję w firmie.\n— Mówisz po polsku?\n— Trochę. Uczę się polskiego.\n— Dobrze mówisz!\n— Dziękuję, ale mówię jeszcze słabo.',
          traduccion: '— ¡Buenas noches! ¿Qué tal estás?\n— Bien, gracias. ¿Y usted?\n— También bien. ¿De dónde eres?\n— Soy de España. Vivo en Madrid.\n— ¿A qué te dedicas?\n— Trabajo en una empresa.\n— ¿Hablas polaco?\n— Un poco. Estoy aprendiendo polaco.\n— ¡Lo hablas bien!\n— Gracias, pero todavía lo hablo poco.',
          glosa: {
            'dobry': 'bueno', 'wieczór': 'tarde-noche («dobry wieczór» = buenas noches, al llegar)', 'jak': 'cómo',
            'się': 'se («jak się masz?» = ¿qué tal estás?; «czym się zajmujesz?» = ¿a qué te dedicas?; «uczę się» = aprendo)',
            'masz': 'tienes (mieć); «jak się masz?» = ¿qué tal estás?', 'dobrze': 'bien', 'dziękuję': 'gracias', 'a': 'y; ¿y…?', 'pani': 'usted (a una señora)',
            'też': 'también', 'skąd': 'de dónde', 'jesteś': 'eres (być)', 'jestem': 'soy (być)', 'z': 'de, desde',
            'hiszpanii': 'España (genitivo de Hiszpania: «z Hiszpanii» = de España)', 'mieszkam': 'vivo (mieszkać)', 'w': 'en',
            'madrycie': 'Madrid (locativo de Madryt)', 'czym': '«czym się zajmujesz?» = ¿a qué te dedicas?', 'zajmujesz': 'te dedicas (zajmować się)',
            'pracuję': 'trabajo (pracować)', 'firmie': 'empresa (locativo de firma: «w firmie» = en una empresa)', 'mówisz': 'hablas (mówić)',
            'po': '«po polsku» = en polaco', 'polsku': '«po polsku» = en polaco', 'trochę': 'un poco', 'uczę': '«uczę się» = aprendo, estoy aprendiendo',
            'polskiego': 'polaco (genitivo, tras «uczyć się»)', 'ale': 'pero', 'mówię': 'hablo (mówić)', 'jeszcze': 'todavía',
            'słabo': 'flojo («mówię jeszcze słabo» = todavía lo hablo poco)'
          },
          preguntas: [
            { q: '¿A qué se dedica él?', ops: ['Trabaja en una empresa', 'Es estudiante', 'Es profesor'], ok: 0 },
            { q: '¿Qué contesta cuando le preguntan si habla polaco?', ops: ['Un poco: lo está aprendiendo', 'Que no habla nada', 'Que lo habla muy bien'], ok: 0 },
            { q: '¿Cómo contesta a «Jak się masz?»?', ops: ['Dobrze, dziękuję. A Pani?', 'Pracuję w firmie.', 'Jestem z Hiszpanii.'], ok: 0 }
          ]
        }
      ]
    },
    {
      n: 2, titulo: 'La casa y la mesa', dias: [8, 14],
      escena: 'mesa',
      escucha: 'Vídeos de comida polaca y de la cena de Nochebuena (barszcz, pierogi, karp) en Easy Polish o en YouTube: escucha cómo ofrecen, insisten y alaban la comida (Smacznego, pyszne, jeszcze, poproszę).',
      hablar: 'La cena de Nochebuena: te ofrecen de todo e insisten. Acepta, pide un poquito, di que está buenísimo, di que ya no puedes y brinda.',
      meta: 'Al acabar la semana sabes llegar a su casa, dar el regalo, comer con ellos, pedir y rechazar comida sin ofender, y brindar.',
      controles: ['Llego, saludo, doy el regalo y doy las gracias por la invitación', 'Digo «¡Que aproveche!» y que algo está buenísimo', 'Pido un poco más y digo que ya no puedo sin ofender', 'Brindo por los anfitriones'],
      pareja: {
        tema: 'Simulad la cena: ella hace de su madre, te ofrece de todo (barszcz, pierogi, karp) e insiste, como harán de verdad. Tú aceptas, pides un poquito, dices que está buenísimo y, al final, que ya no puedes más. Que te diga qué platos habrá y quién los cocina.',
        preguntas: [['Jak minęła podróż?', '¿Qué tal el viaje?'], ['Smakuje ci?', '¿Te gusta? (la comida)'], ['Nałożyć ci jeszcze?', '¿Te sirvo más?'], ['Czego się napijesz?', '¿Qué vas a tomar?'], ['Spróbuj pierogów!', '¡Prueba los pierogi!']],
        frases: ['Dziękuję za zaproszenie.', 'To mały prezent z Hiszpanii.', 'Smacznego!', 'Bardzo mi smakuje.', 'Tylko troszeczkę.', 'Dziękuję, już nie mogę.', 'Zdrowie gospodarzy!'],
        reto: ['Wszystko było pyszne! Pani świetnie gotuje! Poproszę o przepis.', 'Para la madre, al acabar la cena: «¡Estaba todo buenísimo! ¡Usted cocina de maravilla! ¿Me da la receta?».']
      },
      lecciones: [
        {
          id: 'plx-8', dia: 8, titulo: 'Llegar a su casa', min: 15,
          intro: 'Los primeros cinco minutos en casa de sus padres: saludo, regalo, gracias por la invitación y los zapatos (en Polonia, al entrar en casa, te los quitas). Lo que te digan ellos, con entenderlo basta.',
          bloques: [
            { t: 'tabla', cab: ['Polaco', 'Español', 'Quién lo dice'], audio: [0], filas: [
              ['Dzień dobry, bardzo mi miło.', 'Buenas tardes, encantado.', 'Tú, al dar la mano'],
              ['Wejdź, proszę.', 'Pasa, por favor.', 'Ellos'],
              ['Rozbierz się!', '¡Quítate el abrigo!', 'Ellos (no es lo que parece)'],
              ['Czy mam zdjąć buty?', '¿Me quito los zapatos?', 'Tú'],
              ['Dziękuję za zaproszenie.', 'Gracias por la invitación.', 'Tú'],
              ['Proszę, to dla Pani.', 'Tome, es para usted (a ella).', 'Tú, con el regalo'],
              ['To mały prezent z Hiszpanii.', 'Es un pequeño regalo de España.', 'Tú'],
              ['Jak minęła podróż?', '¿Qué tal el viaje?', 'Ellos'],
              ['Jestem trochę zmęczony.', 'Estoy un poco cansado.', 'Tú']] },
            { t: 'nota', x: '*Rozbierz się!* literalmente es «¡desvístete!», pero en la puerta solo significa «quítate el abrigo». Al padre: *Proszę, to dla Pana*. Las flores, en número impar y nunca crisantemos (son de cementerio). No des la mano por encima del umbral: entra primero. Y si te ofrecen zapatillas (*kapcie*), acéptalas.' }
          ],
          vocab: [
            ['Dzień dobry, bardzo mi miło.', 'Buenos días / buenas tardes, encantado.'],
            ['Dziękuję za zaproszenie.', 'Gracias por la invitación.'],
            ['Proszę, to dla Pani.', 'Tome, es para usted (a ella).'],
            ['To mały prezent z Hiszpanii.', 'Es un pequeño regalo de España.'],
            ['Wejdź, proszę.', 'Pasa, por favor.', 'entender'],
            ['Rozbierz się!', '¡Quítate el abrigo!', 'entender'],
            ['Czy mam zdjąć buty?', '¿Me quito los zapatos?'],
            ['Jak minęła podróż?', '¿Qué tal el viaje?', 'entender'],
            ['Jestem trochę zmęczony.', 'Estoy un poco cansado.']
          ],
          ejercicios: [
            { t: 'mc', q: 'Te dicen en la puerta «Rozbierz się!». Quieren que…', ops: ['te quites el abrigo', 'te sientes', 'te quites los zapatos'], ok: 0 },
            { t: 'oir', x: 'Jak minęła podróż?', ops: ['Jak minęła podróż?', 'Jak masz na imię?', 'Jak się masz?'], ok: 0 },
            { t: 'mc', q: 'Le das las flores a su madre:', ops: ['Proszę, to dla Pani.', 'Proszę, to dla Pana.', 'To dla ciebie.'], ok: 0 },
            { t: 'mc', q: '«Wejdź, proszę» significa:', ops: ['Pasa, por favor.', 'Siéntate, por favor.', 'Espera, por favor.'], ok: 0 },
            { t: 'orden', es: 'Gracias por la invitación.', x: 'Dziękuję za zaproszenie.' },
            { t: 'orden', es: 'Es un pequeño regalo de España.', x: 'To mały prezent z Hiszpanii.' },
            { t: 'decir', es: '¿Me quito los zapatos?', x: 'Czy mam zdjąć buty?' },
            { t: 'decir', es: 'Gracias por la invitación.', x: 'Dziękuję za zaproszenie.' }
          ]
        },
        {
          id: 'plx-9', dia: 9, titulo: '¡A la mesa! Que aproveche', min: 15,
          intro: 'La comida es el centro de la Navidad polaca, y decir que está buenísimo es la mejor manera de quedar bien. Hoy: empezar a comer y elogiar lo que comes.',
          bloques: [
            { t: 'tabla', cab: ['Polaco', 'Español'], audio: [0], filas: [
              ['Siadamy do stołu!', '¡A la mesa! (lo dirán ellos)'],
              ['Smacznego!', '¡Que aproveche! (todos, antes de empezar)'],
              ['Częstuj się!', '¡Sírvete! (te ofrecen la comida)'],
              ['Spróbuj pierogów!', '¡Prueba los pierogi!'],
              ['Smakuje ci?', '¿Te gusta? (la comida)'],
              ['Bardzo mi smakuje.', 'Me gusta mucho (cómo sabe).'],
              ['Wszystko jest pyszne.', 'Todo está buenísimo.'],
              ['Przepyszne!', '¡Riquísimo!']] },
            { t: 'nota', x: 'Para la comida se usa *smakuje* («sabe bien»): *Bardzo mi smakuje*. Y si te dicen *Smacznego!*, contestas igual: *Smacznego!*' }
          ],
          vocab: [
            ['Siadamy do stołu!', '¡A la mesa!', 'entender'],
            ['Smacznego!', '¡Que aproveche!'],
            ['Częstuj się!', '¡Sírvete! (al ofrecer comida)', 'entender'],
            ['Spróbuj pierogów!', '¡Prueba los pierogi!', 'entender'],
            ['Smakuje ci?', '¿Te gusta? (la comida)', 'entender'],
            ['Bardzo mi smakuje.', 'Me gusta mucho (cómo sabe).'],
            ['Wszystko jest pyszne.', 'Todo está buenísimo.'],
            ['Przepyszne!', '¡Riquísimo!']
          ],
          ejercicios: [
            { t: 'mc', q: 'Todos se sientan y van a empezar a comer. Dices:', ops: ['Smacznego!', 'Na zdrowie!', 'Dobranoc.'], ok: 0 },
            { t: 'mc', q: 'La abuela te pregunta «Smakuje ci?». Contestas:', ops: ['Bardzo mi smakuje.', 'Nie rozumiem.', 'Dziękuję za zaproszenie.'], ok: 0 },
            { t: 'oir', x: 'Częstuj się!', ops: ['Częstuj się!', 'Cieszę się!', 'Uczę się!'], ok: 0 },
            { t: 'oir', x: 'Przepyszne!', ops: ['Przepyszne!', 'Przepraszam!', 'Proszę!'], ok: 0 },
            { t: 'orden', es: 'Todo está buenísimo.', x: 'Wszystko jest pyszne.' },
            { t: 'decir', es: '¡Que aproveche!', x: 'Smacznego!' },
            { t: 'decir', es: 'Me gusta mucho (la comida).', x: 'Bardzo mi smakuje.' }
          ]
        },
        {
          id: 'plx-10', dia: 10, titulo: 'Más, o «no puedo más», sin ofender', min: 15,
          intro: 'En una casa polaca te van a ofrecer comida sin parar, e insistirán. Hoy aprendes a pedir un poquito, a aceptar y a decir que ya no puedes más con una sonrisa (decir solo «no» suena seco).',
          bloques: [
            { t: 'tabla', cab: ['Te dicen', 'Significa'], audio: [0], filas: [
              ['Nałożyć ci jeszcze?', '¿Te sirvo más?'],
              ['Weź jeszcze kawałek!', '¡Coge otro trozo!'],
              ['Może jeszcze kawałek?', '¿Otro trocito?']] },
            { t: 'tabla', cab: ['Dices', 'Significa'], audio: [0], filas: [
              ['Poproszę jeszcze trochę.', 'Un poco más, por favor.'],
              ['Tylko troszeczkę.', 'Solo un poquito.'],
              ['Dziękuję, już nie mogę.', 'Gracias, ya no puedo más.'],
              ['Już się najadłem.', 'Ya he comido bastante; estoy lleno.'],
              ['Może później.', 'Quizá luego.']] },
            { t: 'nota', x: 'La fórmula mágica: *Dziękuję, już nie mogę… wszystko jest pyszne!* («gracias, ya no puedo… ¡está todo buenísimo!»). Y si insisten mucho: *Tylko troszeczkę.* Ojo: si te ofrecen algo y contestas solo *Dziękuję*, lo entienden como «no, gracias»; para aceptar, *Tak, poproszę*.' }
          ],
          vocab: [
            ['Nałożyć ci jeszcze?', '¿Te sirvo más?', 'entender'],
            ['Weź jeszcze kawałek!', '¡Coge otro trozo!', 'entender'],
            ['Może jeszcze kawałek?', '¿Otro trocito?', 'entender'],
            ['Poproszę jeszcze trochę.', 'Un poco más, por favor.'],
            ['Tylko troszeczkę.', 'Solo un poquito.'],
            ['Dziękuję, już nie mogę.', 'Gracias, ya no puedo más.'],
            ['Już się najadłem.', 'Ya he comido bastante; estoy lleno.'],
            ['Może później.', 'Quizá luego.']
          ],
          ejercicios: [
            { t: 'mc', q: 'Te preguntan «Nałożyć ci jeszcze?» y estás lleno. Dices:', ops: ['Dziękuję, już nie mogę.', 'Poproszę jeszcze trochę.', 'Smacznego!'], ok: 0 },
            { t: 'mc', q: 'Insisten por tercera vez. Para no quedar mal:', ops: ['Tylko troszeczkę.', 'Nie!', 'Do widzenia.'], ok: 0 },
            { t: 'oir', x: 'Już się najadłem.', ops: ['Już się najadłem.', 'Już rozumiem.', 'Już nie mogę.'], ok: 0 },
            { t: 'oir', x: 'Może później.', ops: ['Może później.', 'Może jeszcze.', 'Mogę pomóc.'], ok: 0 },
            { t: 'orden', es: 'Un poco más, por favor.', x: 'Poproszę jeszcze trochę.' },
            { t: 'decir', es: 'Gracias, ya no puedo más.', x: 'Dziękuję, już nie mogę.' },
            { t: 'decir', es: 'Solo un poquito.', x: 'Tylko troszeczkę.' }
          ]
        },
        {
          id: 'plx-11', dia: 11, titulo: 'Pedir, preguntar y pasarse las cosas', min: 15,
          intro: 'En la mesa hay que pedir el agua, la sal o preguntar qué es ese plato misterioso. Con *Podasz mi…?* («¿me pasas…?») y *Co to jest?* («¿qué es esto?») te apañas toda la noche.',
          bloques: [
            { t: 'tabla', cab: ['Polaco', 'Español'], audio: [0], filas: [
              ['Podasz mi wodę?', '¿Me pasas el agua?'],
              ['Podaj mi, proszę, sól.', 'Pásame la sal, por favor.'],
              ['Poproszę szklankę wody.', 'Un vaso de agua, por favor.'],
              ['Co to jest?', '¿Qué es esto?'],
              ['Jak to się nazywa?', '¿Cómo se llama esto?'],
              ['Z czym są te pierogi?', '¿De qué son estos pierogi?']] },
            { t: 'ej', items: [['Czego się napijesz?', '¿Qué vas a tomar? (te preguntan)'], ['Napijesz się herbaty?', '¿Te tomas un té?']] },
            { t: 'nota', x: '*Woda* (agua) pasa a *wodę* tras «pásame» y a *wody* tras «un vaso de»: no hace falta entenderlo, apréndelo tal cual. La *ó* de *sól* es «u»: «sul».' }
          ],
          vocab: [
            ['Podasz mi wodę?', '¿Me pasas el agua?'],
            ['Podaj mi, proszę, sól.', 'Pásame la sal, por favor.'],
            ['Poproszę szklankę wody.', 'Un vaso de agua, por favor.'],
            ['Co to jest?', '¿Qué es esto?'],
            ['Jak to się nazywa?', '¿Cómo se llama esto?'],
            ['Z czym są te pierogi?', '¿De qué son estos pierogi?'],
            ['Czego się napijesz?', '¿Qué vas a tomar?', 'entender'],
            ['Napijesz się herbaty?', '¿Te tomas un té?', 'entender']
          ],
          ejercicios: [
            { t: 'mc', q: 'Quieres la sal y la tiene su hermana, a tu lado:', ops: ['Podaj mi, proszę, sól.', 'Poproszę szklankę wody.', 'Co to jest?'], ok: 0 },
            { t: 'mc', q: 'Te preguntan «Czego się napijesz?». Te están preguntando…', ops: ['qué vas a tomar', 'qué vas a comer', 'si tienes sed'], ok: 0 },
            { t: 'oir', x: 'Co to jest?', ops: ['Co to jest?', 'Kto to jest?', 'Gdzie to jest?'], ok: 0 },
            { t: 'oir', x: 'Napijesz się herbaty?', ops: ['Napijesz się herbaty?', 'Napijesz się wody?', 'Napijesz się kawy?'], ok: 0 },
            { t: 'orden', es: '¿De qué son estos pierogi?', x: 'Z czym są te pierogi?' },
            { t: 'decir', es: '¿Me pasas el agua?', x: 'Podasz mi wodę?' },
            { t: 'decir', es: '¿Qué es esto?', x: 'Co to jest?' }
          ]
        },
        {
          id: 'plx-12', dia: 12, titulo: 'Los platos de Nochebuena', min: 15,
          intro: 'En Nochebuena (*Wigilia*) no se come carne: tradicionalmente hay doce platos, con pescado, setas, col y amapola. Con saber cómo se llaman y qué son, ya puedes elogiarlos y pedirlos por su nombre.',
          bloques: [
            { t: 'tabla', cab: ['Plato', 'Qué es'], audio: [0], filas: [
              ['barszcz z uszkami', 'Sopa roja de remolacha con raviolis de setas'],
              ['zupa grzybowa', 'Sopa de setas'],
              ['pierogi z kapustą i grzybami', 'Empanadillas cocidas de chucrut y setas'],
              ['karp', 'Carpa, el pescado de Nochebuena (frita o en gelatina)'],
              ['śledź', 'Arenque, en aceite o con nata agria'],
              ['makowiec', 'Rollo dulce de semillas de amapola'],
              ['sernik', 'Tarta de queso'],
              ['kompot z suszu', 'Bebida de fruta desecada: manzana, pera y ciruela, a menudo ahumada']] },
            { t: 'ej', items: [['Pierwszy raz jem barszcz.', 'Es la primera vez que como barszcz.'], ['Uważaj na ości!', '¡Cuidado con las espinas! (del karp)']] },
            { t: 'nota', x: 'Hay que probar un poco de cada plato: da buena suerte para el año. *Barszcz* suena «barshch»: una «sh» y luego una «ch». Detrás de *jem* («como»), *karp* pasa a *karpia*: *Pierwszy raz jem karpia*. Y en la mesa sobra un cubierto: es para el viajero que llegue sin avisar; no te sientes ahí.' }
          ],
          vocab: [
            ['barszcz z uszkami', 'borsch con «uszka» (raviolis de setas)'],
            ['zupa grzybowa', 'sopa de setas'],
            ['pierogi z kapustą i grzybami', 'pierogi de chucrut y setas'],
            ['karp', 'carpa'],
            ['śledź (m.), śledzie', 'arenque, arenques'],
            ['makowiec', 'rollo dulce de amapola'],
            ['sernik', 'tarta de queso'],
            ['kompot z suszu', 'compota de fruta desecada (bebida)'],
            ['Pierwszy raz jem…', 'Es la primera vez que como…'],
            ['Uważaj na ości!', '¡Cuidado con las espinas!', 'entender']
          ],
          ejercicios: [
            { t: 'mc', q: '«zupa grzybowa» es…', ops: ['sopa de setas', 'sopa de remolacha', 'sopa de pescado'], ok: 0 },
            { t: 'mc', q: '«makowiec» es…', ops: ['un rollo dulce de amapola', 'una tarta de queso', 'un pescado'], ok: 0 },
            { t: 'oir', x: 'karp', ops: ['karp', 'kapusta', 'kompot'], ok: 0 },
            { t: 'oir', x: 'sernik', ops: ['sernik', 'śledź', 'makowiec'], ok: 0 },
            { t: 'mc', q: 'Te dicen «Uważaj na ości!» mientras comes karp. Te avisan de…', ops: ['las espinas', 'que quema', 'que pica'], ok: 0 },
            { t: 'orden', es: 'Es la primera vez que como barszcz.', x: 'Pierwszy raz jem barszcz.' },
            { t: 'decir', es: 'Es la primera vez que como carpa.', x: 'Pierwszy raz jem karpia.' }
          ]
        },
        {
          id: 'plx-13', dia: 13, titulo: 'Brindar y elogiar al que cocina', min: 15,
          intro: 'El brindis polaco más fácil es *Na zdrowie!* («¡a la salud!»), pero queda mucho mejor brindar por los anfitriones. Y elogiar a quien ha cocinado es casi obligatorio.',
          bloques: [
            { t: 'tabla', cab: ['Polaco', 'Español'], audio: [0], filas: [
              ['Na zdrowie!', '¡Salud!'],
              ['Zdrowie gospodarzy!', '¡Por los anfitriones!'],
              ['Za rodzinę!', '¡Por la familia!'],
              ['Wszystko było pyszne!', '¡Estaba todo buenísimo!'],
              ['Kto to przygotował?', '¿Quién lo ha preparado?'],
              ['Pani świetnie gotuje!', '¡Usted cocina de maravilla!'],
              ['Poproszę o przepis.', '¿Me da la receta?'],
              ['Jak tu pięknie!', '¡Qué bonito está todo!']] },
            { t: 'nota', x: 'Al brindar, mira a los ojos y no cruces el brazo con nadie. *Zdrowie* suena «ZDRO-vie»: la *w* es una «v» de verdad. Ojo: en la cena de Nochebuena muchas familias no beben alcohol (se bebe *kompot*) y los brindis llegan el 25 y el 26: en Wigilia, no seas tú quien proponga brindar.' }
          ],
          vocab: [
            ['Na zdrowie!', '¡Salud!'],
            ['Zdrowie gospodarzy!', '¡Por los anfitriones!'],
            ['Za rodzinę!', '¡Por la familia!'],
            ['Wszystko było pyszne!', '¡Estaba todo buenísimo!'],
            ['Kto to przygotował?', '¿Quién lo ha preparado?'],
            ['Pani świetnie gotuje!', '¡Usted cocina de maravilla!'],
            ['Poproszę o przepis.', '¿Me da la receta?'],
            ['Jak tu pięknie!', '¡Qué bonito está todo!']
          ],
          ejercicios: [
            { t: 'mc', q: 'Levantas la copa por los padres, que os han invitado:', ops: ['Zdrowie gospodarzy!', 'Smacznego!', 'Wesołych Świąt!'], ok: 0 },
            { t: 'mc', q: 'Al acabar, a la madre, que ha cocinado:', ops: ['Pani świetnie gotuje!', 'Pani świetnie wygląda!', 'Smacznego!'], ok: 0 },
            { t: 'oir', x: 'Za rodzinę!', ops: ['Za rodzinę!', 'Za godzinę!', 'Za zdrowie!'], ok: 0 },
            { t: 'oir', x: 'Kto to przygotował?', ops: ['Kto to przygotował?', 'Co to jest?', 'Kto to jest?'], ok: 0 },
            { t: 'orden', es: '¡Estaba todo buenísimo!', x: 'Wszystko było pyszne!' },
            { t: 'decir', es: '¡Por los anfitriones!', x: 'Zdrowie gospodarzy!' },
            { t: 'decir', es: '¿Me da la receta?', x: 'Poproszę o przepis.' }
          ]
        },
        {
          id: 'plx-14', dia: 14, titulo: 'Repaso: la cena entera', min: 15,
          intro: 'Hoy no hay frases nuevas: la cena de principio a fin. Léela en voz alta haciendo tú los dos papeles y después haz los ejercicios. Si algo no te sale, márcalo y díselo a ella en vuestra sesión.',
          bloques: [
            { t: 'tabla', cab: ['Quién', 'Polaco', 'Español'], audio: [1], filas: [
              ['La madre', 'Siadamy do stołu! Smacznego!', '¡A la mesa! ¡Que aproveche!'],
              ['Tú', 'Smacznego!', '¡Que aproveche!'],
              ['El padre', 'Spróbuj pierogów! Smakuje ci?', '¡Prueba los pierogi! ¿Te gusta?'],
              ['Tú', 'Bardzo mi smakuje. Przepyszne! Z czym są te pierogi?', 'Me gusta mucho. ¡Riquísimo! ¿De qué son estos pierogi?'],
              ['La madre', 'Z kapustą i grzybami. Nałożyć ci jeszcze?', 'De chucrut y setas. ¿Te sirvo más?'],
              ['Tú', 'Tak, poproszę. Tylko troszeczkę.', 'Sí, por favor. Solo un poquito.'],
              ['El padre', 'Za rodzinę!', '¡Por la familia!'],
              ['Tú', 'Zdrowie gospodarzy! Wszystko było pyszne! Pani świetnie gotuje!', '¡Por los anfitriones! ¡Estaba todo buenísimo! ¡Usted cocina de maravilla!'],
              ['La madre', 'Weź jeszcze kawałek!', '¡Coge otro trozo!'],
              ['Tú', 'Dziękuję, już nie mogę. Już się najadłem.', 'Gracias, ya no puedo más. Ya he comido bastante.']] }
          ],
          vocab: [],
          ejercicios: [
            { t: 'mc', q: 'Te ofrecen más y quieres, pero poco:', ops: ['Tak, poproszę. Tylko troszeczkę.', 'Nie, dziękuję.', 'Może później.'], ok: 0 },
            { t: 'mc', q: 'Brindas por la familia:', ops: ['Za rodzinę!', 'Smacznego!', 'Dobranoc.'], ok: 0 },
            { t: 'oir', x: 'Nałożyć ci jeszcze?', ops: ['Nałożyć ci jeszcze?', 'Napijesz się herbaty?', 'Smakuje ci?'], ok: 0 },
            { t: 'oir', x: 'Siadamy do stołu!', ops: ['Siadamy do stołu!', 'Spróbuj pierogów!', 'Częstuj się!'], ok: 0 },
            { t: 'orden', es: 'Gracias, ya no puedo más.', x: 'Dziękuję, już nie mogę.' },
            { t: 'decir', es: 'Me gusta mucho. ¡Riquísimo!', x: 'Bardzo mi smakuje. Przepyszne!' },
            { t: 'decir', es: '¡Estaba todo buenísimo!', x: 'Wszystko było pyszne!' },
            { t: 'decir', es: '¡Por los anfitriones!', x: 'Zdrowie gospodarzy!' }
          ]
        }
      ],
      lecturas: [
        {
          id: 'plx-r3', dia: 10, titulo: 'Przy stole (en la mesa)', nivel: 'A1',
          texto: '— Siadamy do stołu! Smacznego!\n— Smacznego!\n— Częstuj się! Spróbuj pierogów!\n— Dziękuję. Przepyszne!\n— Smakuje ci?\n— Bardzo mi smakuje. Wszystko jest pyszne.\n— Nałożyć ci jeszcze?\n— Poproszę jeszcze trochę.\n— Weź jeszcze kawałek!\n— Dziękuję, już nie mogę.',
          traduccion: '— ¡A la mesa! ¡Que aproveche!\n— ¡Que aproveche!\n— ¡Sírvete! ¡Prueba los pierogi!\n— Gracias. ¡Riquísimos!\n— ¿Te gusta?\n— Me gusta mucho. Todo está buenísimo.\n— ¿Te pongo más?\n— Un poco más, por favor.\n— ¡Coge otro trozo!\n— Gracias, ya no puedo más.',
          glosa: {
            'siadamy': 'nos sentamos (siadać)', 'do': 'a («do stołu» = a la mesa)', 'stołu': 'mesa (genitivo de stół)', 'smacznego': '¡que aproveche!',
            'częstuj': '«częstuj się!» = ¡sírvete!, ¡coge!', 'się': 'te, se («częstuj się» = sírvete)', 'spróbuj': '¡prueba! (spróbować)',
            'pierogów': 'pierogi (genitivo plural, tras «spróbuj»)', 'dziękuję': 'gracias', 'przepyszne': '¡riquísimo!',
            'smakuje': 'gusta, de comida («smakuje ci?» = ¿te gusta?)', 'ci': 'te, a ti', 'bardzo': 'mucho', 'mi': 'me, a mí', 'wszystko': 'todo',
            'jest': 'está (być)', 'pyszne': 'buenísimo, delicioso', 'nałożyć': 'servir, poner en el plato («nałożyć ci jeszcze?» = ¿te pongo más?)',
            'jeszcze': 'más; otro', 'poproszę': 'quiero, por favor', 'trochę': 'un poco', 'weź': '¡coge! (wziąć)', 'kawałek': 'trozo', 'już': 'ya', 'nie': 'no',
            'mogę': 'puedo (móc): «już nie mogę» = ya no puedo más'
          },
          preguntas: [
            { q: '¿Qué le dicen que pruebe?', ops: ['Los pierogi', 'La sopa', 'El pescado'], ok: 0 },
            { q: 'La primera vez que le ofrecen más, ¿qué contesta?', ops: ['Poproszę jeszcze trochę.', 'Dziękuję, już nie mogę.', 'Smacznego!'], ok: 0 },
            { q: 'Al final, ¿cómo dice que no puede más?', ops: ['Dziękuję, już nie mogę.', 'Weź jeszcze kawałek!', 'Bardzo mi smakuje.'], ok: 0 }
          ]
        },
        {
          id: 'plx-r4', dia: 12, titulo: 'Menu wigilijne (el menú de Nochebuena)', nivel: 'A1',
          texto: 'Na Wigilię jemy dwanaście potraw.\nNajpierw jest barszcz z uszkami albo zupa grzybowa.\nPotem są pierogi z kapustą i grzybami.\nJemy też karpia i śledzie. Uważaj na ości!\nNa deser jest makowiec i sernik.\nPijemy kompot z suszu.\nW Wigilię nie jemy mięsa.',
          traduccion: 'En Nochebuena comemos doce platos.\nPrimero hay barszcz con uszka o sopa de setas.\nDespués hay pierogi de col y setas.\nTambién comemos carpa y arenques. ¡Cuidado con las espinas!\nDe postre hay makowiec y tarta de queso.\nBebemos compota de fruta seca.\nEn Nochebuena no comemos carne.',
          glosa: {
            'na': 'para; de («na Wigilię» = para Nochebuena; «na deser» = de postre; «uważaj na» = cuidado con)', 'wigilię': 'Nochebuena (acusativo de Wigilia)',
            'jemy': 'comemos (jeść)', 'dwanaście': 'doce', 'potraw': 'platos (genitivo plural de potrawa, tras «dwanaście»)', 'najpierw': 'primero',
            'jest': 'hay (być)', 'barszcz': 'barszcz: sopa roja de remolacha', 'z': 'con; de («z kapustą» = con col; «z suszu» = de fruta seca)',
            'uszkami': 'uszka: raviolis pequeños de setas (instrumental plural)', 'albo': 'o', 'zupa': 'sopa', 'grzybowa': 'de setas', 'potem': 'después',
            'są': 'hay (być, plural)', 'pierogi': 'pierogi (empanadillas)', 'kapustą': 'col (instrumental de kapusta)', 'i': 'y',
            'grzybami': 'setas (instrumental plural de grzyby)', 'też': 'también', 'karpia': 'carpa (acusativo de karp)', 'śledzie': 'arenques (plural de śledź)',
            'uważaj': '¡cuidado! (uważać): «uważaj na ości» = cuidado con las espinas', 'ości': 'espinas (de pescado)', 'deser': 'postre',
            'makowiec': 'makowiec: bizcocho enrollado de semillas de amapola', 'sernik': 'tarta de queso', 'pijemy': 'bebemos (pić)',
            'kompot': 'kompot: bebida de fruta cocida', 'suszu': 'fruta seca (genitivo de susz)', 'w': 'en («w Wigilię» = en Nochebuena)', 'nie': 'no',
            'mięsa': 'carne (genitivo de mięso, tras «nie jemy»)'
          },
          preguntas: [
            { q: '¿Cuántos platos hay en Nochebuena?', ops: ['Doce', 'Siete', 'Veinte'], ok: 0 },
            { q: '¿Qué no se come en Nochebuena?', ops: ['Carne', 'Pescado', 'Pierogi'], ok: 0 },
            { q: '¿Con qué hay que tener cuidado?', ops: ['Con las espinas', 'Con la sopa caliente', 'Con el postre'], ok: 0 }
          ]
        }
      ]
    },
    {
      n: 3, titulo: 'Las fiestas: desear, charlar y despedirte', dias: [15, 20],
      escena: 'fiestas',
      escucha: 'Kolędy (villancicos polacos) y vídeos sobre la Wigilia y el opłatek: escucha cómo se desean las fiestas (Wesołych Świąt, zdrowia, szczęścia, wzajemnie) y repite los deseos.',
      hablar: 'El opłatek y la charla: cada uno te desea algo y tú respondes con un deseo; después, las preguntas de la tía curiosa (cómo os conocisteis, cuánto lleváis, si te gusta Polonia).',
      meta: 'Al acabar: felicitas las fiestas, compartes el opłatek con un buen deseo, aguantas la charla sobre vosotros y España, ayudas en casa y te despides dando las gracias.',
      controles: ['Felicito la Navidad de usted y de tú', 'Hago un deseo con el opłatek sin mirar', 'Contesto cómo nos conocimos y que es mi primera Navidad en Polonia', 'Me despido dando las gracias por todo'],
      pareja: {
        tema: 'El opłatek: que ella haga de cada familiar y te desee algo (salud, suerte, aprender polaco); tú respondes con un deseo y «Wzajemnie!». Después, que te haga las preguntas de la tía curiosa (cómo os conocisteis, cuánto lleváis, la boda…) y te diga cómo contestarías mejor.',
        preguntas: [['Jak się poznaliście?', '¿Cómo os conocisteis?'], ['Jak długo jesteście razem?', '¿Cuánto tiempo lleváis juntos?'], ['Kiedy ślub?', '¿Para cuándo la boda?'], ['Podoba ci się w Polsce?', '¿Te gusta Polonia?'], ['Co dostałeś pod choinkę?', '¿Qué te han regalado por Navidad?']],
        frases: ['Wesołych Świąt!', 'Życzę Pani zdrowia i szczęścia.', 'Wzajemnie!', 'Dziękuję, bardzo się staram.', 'Pierwszy raz spędzam święta w Polsce.', 'Bardzo się cieszę, że tu jestem.', 'Dziękuję za wszystko.'],
        reto: ['Życzę Pani zdrowia, szczęścia i spokojnych świąt. Dziękuję za wszystko!', 'Tu deseo para la madre con el opłatek: «Le deseo salud, felicidad y unas fiestas tranquilas. ¡Gracias por todo!». De memoria y mirándola a los ojos.']
      },
      lecciones: [
        {
          id: 'plx-15', dia: 15, titulo: 'Felicitar las fiestas', min: 15,
          intro: 'Los deseos son lo más importante de la Nochebuena polaca: todo el mundo se desea cosas con mucho cariño. Hoy, las fórmulas para felicitar; mañana, el opłatek.',
          bloques: [
            { t: 'tabla', cab: ['Polaco', 'Español'], audio: [0], filas: [
              ['Wesołych Świąt!', '¡Feliz Navidad!'],
              ['Wszystkiego najlepszego!', '¡Todo lo mejor!'],
              ['Zdrowych i spokojnych świąt!', '¡Felices fiestas, con salud y en paz!'],
              ['Wesołych Świąt i szczęśliwego Nowego Roku!', '¡Feliz Navidad y próspero Año Nuevo!'],
              ['Życzę Pani zdrowia i szczęścia.', 'Le deseo salud y felicidad (a una señora).'],
              ['Życzę Panu zdrowia i szczęścia.', 'Le deseo salud y felicidad (a un señor).'],
              ['Życzę ci wszystkiego najlepszego.', 'Te deseo todo lo mejor.'],
              ['Wzajemnie!', '¡Igualmente!'],
              ['Powodzenia!', '¡Suerte!'],
              ['Dużo zdrowia!', '¡Mucha salud! (te lo desearán)'],
              ['Spełnienia marzeń!', '¡Que se cumplan tus sueños! (te lo desearán)']] },
            { t: 'nota', x: '*Wesołych Świąt* suena «ve-SO-wij shfiont»: la *ł* es una «w» inglesa y *Świąt* va de un golpe. *Pani* para ella y *Panu* para él: *Życzę Panu zdrowia i szczęścia*. Y si te contestan *Nawzajem!*, es lo mismo que *Wzajemnie!*.' }
          ],
          vocab: [
            ['Wesołych Świąt!', '¡Feliz Navidad!'],
            ['Wszystkiego najlepszego!', '¡Todo lo mejor!'],
            ['Zdrowych i spokojnych świąt!', '¡Felices fiestas, con salud y en paz!'],
            ['Wesołych Świąt i szczęśliwego Nowego Roku!', '¡Feliz Navidad y próspero Año Nuevo!'],
            ['Życzę Pani zdrowia i szczęścia.', 'Le deseo salud y felicidad (a una señora).'],
            ['Życzę Panu zdrowia i szczęścia.', 'Le deseo salud y felicidad (a un señor).'],
            ['Życzę ci wszystkiego najlepszego.', 'Te deseo todo lo mejor.'],
            ['Wzajemnie!', '¡Igualmente!'],
            ['Powodzenia!', '¡Suerte!'],
            ['Dużo zdrowia!', '¡Mucha salud!', 'entender'],
            ['Spełnienia marzeń!', '¡Que se cumplan tus sueños!', 'entender']
          ],
          ejercicios: [
            { t: 'mc', q: 'Te dicen «Wesołych Świąt!». Contestas:', ops: ['Wzajemnie!', 'Smacznego!', 'Na zdrowie!'], ok: 0 },
            { t: 'mc', q: 'Felicitas a la abuela, de usted:', ops: ['Życzę Pani zdrowia i szczęścia.', 'Życzę ci wszystkiego najlepszego.', 'Powodzenia!'], ok: 0 },
            { t: 'mc', q: 'Y ahora al padre, también de usted:', ops: ['Życzę Panu zdrowia i szczęścia.', 'Życzę Pani zdrowia i szczęścia.', 'Życzę ci wszystkiego najlepszego.'], ok: 0 },
            { t: 'oir', x: 'Wesołych Świąt!', ops: ['Wesołych Świąt!', 'Miłego dnia!', 'Wszystkiego dobrego!'], ok: 0 },
            { t: 'oir', x: 'Wszystkiego najlepszego!', ops: ['Wszystkiego najlepszego!', 'Wszystko jest pyszne.', 'Wszystkiego dobrego!'], ok: 0 },
            { t: 'orden', es: 'Le deseo salud y felicidad (a una señora).', x: 'Życzę Pani zdrowia i szczęścia.' },
            { t: 'decir', es: '¡Feliz Navidad!', x: 'Wesołych Świąt!' },
            { t: 'decir', es: '¡Igualmente!', x: 'Wzajemnie!' },
            { t: 'decir', es: '¡Todo lo mejor!', x: 'Wszystkiego najlepszego!' }
          ]
        },
        {
          id: 'plx-16', dia: 16, titulo: 'El opłatek: compartir la oblea y desear', min: 15,
          intro: 'Cuando sale la primera estrella empieza la cena, pero antes se comparte el *opłatek*: una oblea fina. Vas de uno en uno, cada uno parte un trocito de la del otro y os deseáis algo. Es el momento más emotivo de la noche.',
          bloques: [
            { t: 'tabla', cab: ['Polaco', 'Español'], audio: [0], filas: [
              ['Patrzcie, pierwsza gwiazdka!', '¡Mirad, la primera estrella! (y empieza todo)'],
              ['Podzielmy się opłatkiem!', '¡Compartamos el opłatek!'],
              ['Zdrowia, szczęścia, pomyślności!', '¡Salud, felicidad y prosperidad!'],
              ['Żebyśmy za rok znowu byli razem!', '¡Que el año que viene volvamos a estar juntos!'],
              ['Żebyś szybko nauczył się polskiego!', '¡Que aprendas polaco pronto! (te lo dirán seguro)'],
              ['Dziękuję, bardzo się staram.', 'Gracias, me esfuerzo mucho.']] },
            { t: 'nota', x: 'Con el opłatek no hace falta una frase perfecta: un par de deseos sueltos (*Zdrowia, szczęścia!*), una sonrisa y *Wzajemnie!* cuando te deseen a ti. *Wigilia* es la Nochebuena y *opłatek* la oblea.' }
          ],
          vocab: [
            ['Wigilia', 'Nochebuena'],
            ['opłatek', 'oblea de Navidad'],
            ['Patrzcie, pierwsza gwiazdka!', '¡Mirad, la primera estrella!', 'entender'],
            ['Podzielmy się opłatkiem!', '¡Compartamos el opłatek!', 'entender'],
            ['Zdrowia, szczęścia, pomyślności!', '¡Salud, felicidad y prosperidad!'],
            ['Żebyśmy za rok znowu byli razem!', '¡Que el año que viene volvamos a estar juntos!'],
            ['Żebyś szybko nauczył się polskiego!', '¡Que aprendas polaco pronto!', 'entender'],
            ['Dziękuję, bardzo się staram.', 'Gracias, me esfuerzo mucho.']
          ],
          ejercicios: [
            { t: 'mc', q: 'La abuela te desea «Żebyś szybko nauczył się polskiego!». Contestas:', ops: ['Dziękuję, bardzo się staram.', 'Nie rozumiem.', 'Smacznego!'], ok: 0 },
            { t: 'mc', q: '«Podzielmy się opłatkiem!» quiere decir que…', ops: ['vais a compartir la oblea', 'os sentáis a la mesa', 'vais a abrir los regalos'], ok: 0 },
            { t: 'oir', x: 'opłatek', ops: ['opłatek', 'początek', 'płaszczyk'], ok: 0 },
            { t: 'oir', x: 'Patrzcie, pierwsza gwiazdka!', ops: ['Patrzcie, pierwsza gwiazdka!', 'Podzielmy się opłatkiem!', 'Siadamy do stołu!'], ok: 0 },
            { t: 'orden', es: '¡Que el año que viene volvamos a estar juntos!', x: 'Żebyśmy za rok znowu byli razem!', alt: ['Żebyśmy za rok byli znowu razem!', 'Żebyśmy znowu za rok byli razem!'] },
            { t: 'decir', es: '¡Salud, felicidad y prosperidad!', x: 'Zdrowia, szczęścia, pomyślności!' },
            { t: 'decir', es: 'Gracias, me esfuerzo mucho.', x: 'Dziękuję, bardzo się staram.' }
          ]
        },
        {
          id: 'plx-17', dia: 17, titulo: 'La charla: vosotros dos, España y Polonia', min: 15,
          intro: 'Tras la cena llegan las preguntas de la familia sobre vosotros. Basta con entenderlas y tener tres o cuatro respuestas preparadas. Si vuestra historia es otra, pídele a ella que te ayude a cambiar la frase.',
          bloques: [
            { t: 'tabla', cab: ['Te preguntan', 'Significa'], audio: [0], filas: [
              ['Jak się poznaliście?', '¿Cómo os conocisteis?'],
              ['Jak długo jesteście razem?', '¿Cuánto tiempo lleváis juntos?'],
              ['Kiedy ślub?', '¿Para cuándo la boda? (no falla)'],
              ['Podoba ci się w Polsce?', '¿Te gusta Polonia?']] },
            { t: 'tabla', cab: ['Contestas', 'Significa'], audio: [0], filas: [
              ['Poznaliśmy się w Madrycie dwa lata temu.', 'Nos conocimos en Madrid hace dos años.'],
              ['Zobaczymy!', '¡Ya veremos! (con una sonrisa)'],
              ['Bardzo mi się tu podoba.', 'Me gusta mucho estar aquí.'],
              ['Pierwszy raz spędzam święta w Polsce.', 'Es la primera vez que paso la Navidad en Polonia.'],
              ['U nas prezenty przynoszą Trzej Królowie.', 'En mi país los regalos los traen los Reyes Magos.']] },
            { t: 'nota', x: 'Otras formas de conoceros: *w pracy* (en el trabajo), *przez internet* (por internet), *na imprezie* (en una fiesta). Con *Zobaczymy!* sales airoso de cualquier pregunta comprometida. Después de cenar es normal cantar villancicos (*kolędy*), y muchas familias van a la misa del gallo (*Pasterka*), a medianoche.' }
          ],
          vocab: [
            ['Jak się poznaliście?', '¿Cómo os conocisteis?', 'entender'],
            ['Poznaliśmy się w Madrycie dwa lata temu.', 'Nos conocimos en Madrid hace dos años.'],
            ['Jak długo jesteście razem?', '¿Cuánto tiempo lleváis juntos?', 'entender'],
            ['Kiedy ślub?', '¿Para cuándo la boda?', 'entender'],
            ['Zobaczymy!', '¡Ya veremos!'],
            ['Podoba ci się w Polsce?', '¿Te gusta Polonia?', 'entender'],
            ['Bardzo mi się tu podoba.', 'Me gusta mucho estar aquí.'],
            ['Pierwszy raz spędzam święta w Polsce.', 'Es la primera vez que paso la Navidad en Polonia.'],
            ['U nas prezenty przynoszą Trzej Królowie.', 'En mi país los regalos los traen los Reyes Magos.']
          ],
          ejercicios: [
            { t: 'mc', q: 'La tía te pregunta «Kiedy ślub?». La respuesta más diplomática:', ops: ['Zobaczymy!', 'Nie wiem, jak to powiedzieć.', 'Dobranoc.'], ok: 0 },
            { t: 'mc', q: '«Jak długo jesteście razem?» significa:', ops: ['¿Cuánto tiempo lleváis juntos?', '¿Cómo os conocisteis?', '¿Cuándo volvéis?'], ok: 0 },
            { t: 'oir', x: 'Jak się poznaliście?', ops: ['Jak się poznaliście?', 'Jak się masz?', 'Jak to się nazywa?'], ok: 0 },
            { t: 'oir', x: 'Podoba ci się w Polsce?', ops: ['Podoba ci się w Polsce?', 'Smakuje ci?', 'Podasz mi wodę?'], ok: 0 },
            { t: 'orden', es: 'Es la primera vez que paso la Navidad en Polonia.', x: 'Pierwszy raz spędzam święta w Polsce.' },
            { t: 'decir', es: 'Me gusta mucho estar aquí.', x: 'Bardzo mi się tu podoba.' },
            { t: 'decir', es: '¡Ya veremos!', x: 'Zobaczymy!' }
          ]
        },
        {
          id: 'plx-18', dia: 18, titulo: 'En casa: ayudar, el baño y a dormir', min: 15,
          intro: 'Para los días en su casa, del 24 al 27: ofrecerte a ayudar (queda muy bien), preguntar por el baño, decir que tienes frío y retirarte a dormir. Son frases cortas: dilas en voz alta hasta que te salgan sin pensar.',
          bloques: [
            { t: 'tabla', cab: ['Polaco', 'Español'], audio: [0], filas: [
              ['Czy mogę pomóc?', '¿Puedo ayudar?'],
              ['Pomogę Pani!', '¡Le ayudo! (a la madre)'],
              ['Gdzie jest łazienka?', '¿Dónde está el baño?'],
              ['Zaraz wracam.', 'Ahora vuelvo.'],
              ['Zimno mi.', 'Tengo frío.'],
              ['Czuję się tu jak w domu.', 'Aquí me siento como en casa.'],
              ['Idę spać.', 'Me voy a dormir.'],
              ['Dobranoc wszystkim!', '¡Buenas noches a todos!']] },
            { t: 'nota', x: 'Ofrecerte a recoger la mesa es el gesto que más puntos da con la madre: *Czy mogę pomóc?* o, directamente, *Pomogę Pani!* (y te pones a llevar platos). *Łazienka* suena «wa-ZHEN-ka».' }
          ],
          vocab: [
            ['Czy mogę pomóc?', '¿Puedo ayudar?'],
            ['Pomogę Pani!', '¡Le ayudo! (a la madre)'],
            ['Gdzie jest łazienka?', '¿Dónde está el baño?'],
            ['Zaraz wracam.', 'Ahora vuelvo.'],
            ['Zimno mi.', 'Tengo frío.'],
            ['Czuję się tu jak w domu.', 'Aquí me siento como en casa.'],
            ['Idę spać.', 'Me voy a dormir.'],
            ['Dobranoc wszystkim!', '¡Buenas noches a todos!']
          ],
          ejercicios: [
            { t: 'mc', q: 'Acaba la cena y la madre empieza a recoger. Dices:', ops: ['Pomogę Pani!', 'Idę spać.', 'Zaraz wracam.'], ok: 0 },
            { t: 'oir', x: 'Gdzie jest łazienka?', ops: ['Gdzie jest łazienka?', 'Gdzie jest mama?', 'Gdzie mieszkasz?'], ok: 0 },
            { t: 'oir', x: 'Zimno mi.', ops: ['Zimno mi.', 'Miło mi.', 'Zima.'], ok: 0 },
            { t: 'orden', es: 'Aquí me siento como en casa.', x: 'Czuję się tu jak w domu.' },
            { t: 'decir', es: '¿Puedo ayudar?', x: 'Czy mogę pomóc?' },
            { t: 'decir', es: '¿Dónde está el baño?', x: 'Gdzie jest łazienka?' },
            { t: 'decir', es: '¡Buenas noches a todos!', x: 'Dobranoc wszystkim!' }
          ]
        },
        {
          id: 'plx-19', dia: 19, titulo: 'Los regalos', min: 15,
          intro: 'En Polonia los regalos se abren en Nochebuena, después de cenar, debajo del árbol: la misma noche que llegas. Para dar, para recibir y para agradecer. Es tu último día en casa: deja los regalos preparados y, si podéis, haced una sesión con ella.',
          bloques: [
            { t: 'tabla', cab: ['Polaco', 'Español'], audio: [0], filas: [
              ['To dla ciebie.', 'Esto es para ti.'],
              ['To tylko drobiazg.', 'Es solo un detalle.'],
              ['Nie trzeba było!', '¡No hacía falta! (te lo dirán al darles el regalo)'],
              ['Czy mogę otworzyć?', '¿Puedo abrirlo?'],
              ['Dziękuję za prezent!', '¡Gracias por el regalo!'],
              ['Bardzo mi się podoba!', '¡Me gusta mucho! (un regalo, una cosa)'],
              ['Właśnie tego potrzebowałem!', '¡Justo lo que necesitaba!'],
              ['Co dostałeś pod choinkę?', '¿Qué te han regalado por Navidad?'],
              ['Dostałem…', 'Me han regalado…']] },
            { t: 'nota', x: 'Al dar un regalo, quítale importancia: *To tylko drobiazg*. Al recibirlo, ábrelo delante de todos y di algo: *Dziękuję za prezent! Bardzo mi się podoba!* Quién trae los regalos depende de la región: *Mikołaj* (San Nicolás), el *Gwiazdor* o el *Aniołek* (un angelito).' }
          ],
          vocab: [
            ['To dla ciebie.', 'Esto es para ti.'],
            ['To tylko drobiazg.', 'Es solo un detalle.'],
            ['Nie trzeba było!', '¡No hacía falta!', 'entender'],
            ['Czy mogę otworzyć?', '¿Puedo abrirlo?'],
            ['Dziękuję za prezent!', '¡Gracias por el regalo!'],
            ['Bardzo mi się podoba!', '¡Me gusta mucho! (un regalo, una cosa)'],
            ['Właśnie tego potrzebowałem!', '¡Justo lo que necesitaba!'],
            ['Co dostałeś pod choinkę?', '¿Qué te han regalado por Navidad?', 'entender'],
            ['Dostałem…', 'Me han regalado…']
          ],
          ejercicios: [
            { t: 'mc', q: 'Le das el regalo a su hermano y te dice «Nie trzeba było!». Contestas:', ops: ['To tylko drobiazg.', 'Czy mogę otworzyć?', 'Zaraz wracam.'], ok: 0 },
            { t: 'oir', x: 'Czy mogę otworzyć?', ops: ['Czy mogę otworzyć?', 'Czy mogę pomóc?', 'Czy mam zdjąć buty?'], ok: 0 },
            { t: 'mc', q: '«Co dostałeś pod choinkę?» te preguntan…', ops: ['qué te han regalado', 'qué has comprado', 'qué has comido'], ok: 0 },
            { t: 'orden', es: '¡Gracias por el regalo!', x: 'Dziękuję za prezent!' },
            { t: 'decir', es: 'Esto es para ti.', x: 'To dla ciebie.' },
            { t: 'decir', es: 'Es solo un detalle.', x: 'To tylko drobiazg.' }
          ]
        },
        {
          id: 'plx-20', dia: 20, titulo: 'Nochebuena: tu chuleta para el viaje', min: 10,
          intro: 'Hoy viajas y llegas por la tarde, casi a la hora de cenar: la noche empieza nada más entrar. Para el camino, cinco frases para dar las gracias de corazón y, abajo, tu chuleta en el orden en que va a pasar. Repásala una vez en el viaje y otra justo antes de llegar, aunque sea en voz baja. Wesołych Świąt!',
          bloques: [
            { t: 'tabla', cab: ['Polaco', 'Español'], audio: [0], filas: [
              ['Bardzo się cieszę, że tu jestem.', 'Me alegro mucho de estar aquí.'],
              ['Dziękuję za wszystko.', 'Gracias por todo.'],
              ['Dziękuję za gościnę, było wspaniale.', 'Gracias por la hospitalidad, ha sido estupendo.'],
              ['Do zobaczenia!', '¡Nos vemos!'],
              ['Zapraszam do Madrytu!', '¡Os invito a Madrid!']] },
            { t: 'p', x: '**La chuleta de la noche**, en el orden en que va a pasar: llegar, el opłatek, la cena, los regalos.' },
            { t: 'ej', items: [
              ['Dzień dobry. Dziękuję za zaproszenie.', 'Al llegar (si ya es muy tarde, Dobry wieczór).'],
              ['Wesołych Świąt!', 'A cada uno, al saludar.'],
              ['Proszę, to dla Pani.', 'Con el regalo o las flores, a la madre (al padre, dla Pana).'],
              ['Dobrze, dziękuję. Jestem trochę zmęczony.', 'Cuando te pregunten por el viaje (Jak minęła podróż?).'],
              ['Życzę Pani zdrowia i szczęścia.', 'Con el opłatek, a la madre o la abuela.'],
              ['Życzę Panu zdrowia i szczęścia.', 'Con el opłatek, al padre o el abuelo.'],
              ['Życzę ci wszystkiego najlepszego.', 'Con el opłatek, a sus hermanos (y a ella).'],
              ['Wzajemnie!', 'Cuando te desean algo.'],
              ['Smacznego!', 'Antes de empezar a cenar.'],
              ['Bardzo mi smakuje. Przepyszne!', 'Durante la cena.'],
              ['Tylko troszeczkę.', 'Cuando insisten con la comida.'],
              ['Dziękuję, już nie mogę.', 'Cuando ya no puedes más.'],
              ['Zdrowie gospodarzy!', 'Al brindar, si se brinda (en Wigilia muchos no beben).'],
              ['Przepraszam, wolniej, proszę.', 'Cuando te pierdes.'],
              ['Czy mogę pomóc?', 'Al recoger.'],
              ['To tylko drobiazg.', 'Al dar tus regalos, debajo del árbol.'],
              ['Dziękuję za prezent! Bardzo mi się podoba!', 'Al abrir el tuyo, delante de todos.'],
              ['Dziękuję za wszystko.', 'Al final de la noche.']] }
          ],
          vocab: [
            ['Bardzo się cieszę, że tu jestem.', 'Me alegro mucho de estar aquí.'],
            ['Dziękuję za wszystko.', 'Gracias por todo.'],
            ['Dziękuję za gościnę, było wspaniale.', 'Gracias por la hospitalidad, ha sido estupendo.'],
            ['Do zobaczenia!', '¡Nos vemos!'],
            ['Zapraszam do Madrytu!', '¡Os invito a Madrid!']
          ],
          ejercicios: [
            { t: 'mc', q: 'Al final de la noche, a los padres:', ops: ['Dziękuję za wszystko.', 'Dzień dobry.', 'Smacznego!'], ok: 0 },
            { t: 'oir', x: 'Do zobaczenia!', ops: ['Do zobaczenia!', 'Do widzenia.', 'Dobranoc.'], ok: 0 },
            { t: 'orden', es: 'Me alegro mucho de estar aquí.', x: 'Bardzo się cieszę, że tu jestem.' },
            { t: 'decir', es: 'Gracias por todo.', x: 'Dziękuję za wszystko.' },
            { t: 'decir', es: '¡Feliz Navidad!', x: 'Wesołych Świąt!' },
            { t: 'decir', es: '¡Que aproveche!', x: 'Smacznego!' }
          ]
        }
      ],
      lecturas: [
        {
          id: 'plx-r5', dia: 16, titulo: 'Opłatek (la oblea)', nivel: 'A1',
          texto: 'Jest Wigilia. Wszyscy patrzą przez okno.\n— Patrzcie, pierwsza gwiazdka!\nTeraz dzielimy się opłatkiem.\nTata mówi: „Zdrowia, szczęścia, pomyślności!”\nBabcia mówi: „Żebyśmy za rok znowu byli razem!”\nMama mówi do ciebie: „Żebyś szybko nauczył się polskiego!”\nA ty mówisz: „Dziękuję, bardzo się staram. Wesołych Świąt!”',
          traduccion: 'Es Nochebuena. Todos miran por la ventana.\n— ¡Mirad, la primera estrella!\nAhora compartimos el opłatek.\nPapá dice: «¡Salud, felicidad, prosperidad!».\nLa abuela dice: «¡Que el año que viene estemos otra vez juntos!».\nMamá te dice: «¡Que aprendas polaco rápido!».\nY tú dices: «Gracias, me esfuerzo mucho. ¡Feliz Navidad!».',
          glosa: {
            'jest': 'es (być)', 'wigilia': 'Nochebuena', 'wszyscy': 'todos', 'patrzą': 'miran (patrzeć)', 'przez': 'por, a través de', 'okno': 'ventana',
            'patrzcie': '¡mirad!', 'pierwsza': 'primera', 'gwiazdka': 'estrellita: la primera estrella; cuando sale, empieza la cena', 'teraz': 'ahora',
            'dzielimy': '«dzielimy się» = compartimos (dzielić się)', 'się': 'se («dzielimy się» = compartimos; «nauczył się» = aprendas; «staram się» = me esfuerzo)',
            'opłatkiem': 'opłatek: la oblea de Navidad (instrumental)', 'tata': 'papá', 'mówi': 'dice (mówić)', 'zdrowia': 'salud (genitivo: se desea «zdrowia»)',
            'szczęścia': 'felicidad, suerte (genitivo)', 'pomyślności': 'prosperidad (genitivo)', 'babcia': 'abuela',
            'żebyśmy': 'que (nosotros)… («żebyśmy byli» = que estemos)', 'za': '«za rok» = dentro de un año, el año que viene', 'rok': 'año',
            'znowu': 'otra vez', 'byli': 'estemos («żebyśmy byli» = que estemos)', 'razem': 'juntos', 'mama': 'mamá', 'do': 'a («mówi do ciebie» = te dice)',
            'ciebie': 'ti', 'żebyś': 'que (tú)… («żebyś nauczył się» = que aprendas)', 'szybko': 'rápido', 'nauczył': '«nauczył się» = aprendas (nauczyć się)',
            'polskiego': 'polaco (genitivo)', 'a': 'y', 'ty': 'tú', 'mówisz': 'dices (mówić)', 'dziękuję': 'gracias', 'bardzo': 'mucho',
            'staram': '«staram się» = me esfuerzo', 'wesołych': 'felices («Wesołych Świąt» = Feliz Navidad)', 'świąt': 'fiestas, Navidad (genitivo de święta)'
          },
          preguntas: [
            { q: '¿Qué esperan ver por la ventana?', ops: ['La primera estrella', 'La nieve', 'A los vecinos'], ok: 0 },
            { q: '¿Qué te desea la madre?', ops: ['Que aprendas polaco rápido', 'Que vuelvas pronto', 'Que comas más'], ok: 0 },
            { q: '¿Qué desea la abuela?', ops: ['Estar otra vez juntos el año que viene', 'Salud y dinero', 'Una cena tranquila'], ok: 0 }
          ]
        },
        {
          id: 'plx-r6', dia: 19, titulo: 'Prezenty (los regalos)', nivel: 'A1',
          texto: 'Po kolacji są prezenty pod choinką.\n— To dla ciebie. To tylko drobiazg.\n— Nie trzeba było! Czy mogę otworzyć?\n— Oczywiście!\n— Bardzo mi się podoba! Dziękuję za prezent!\n— Co dostałeś pod choinkę?\n— Dostałem książkę o Polsce.',
          traduccion: 'Después de la cena hay regalos bajo el árbol.\n— Esto es para ti. Es solo un detalle.\n— ¡No hacía falta! ¿Puedo abrirlo?\n— ¡Claro!\n— ¡Me gusta mucho! ¡Gracias por el regalo!\n— ¿Qué te han regalado por Navidad?\n— Me han regalado un libro sobre Polonia.',
          glosa: {
            'po': 'después de', 'kolacji': 'cena (locativo de kolacja)', 'są': 'hay (być, plural)', 'prezenty': 'regalos', 'pod': 'bajo, debajo de',
            'choinką': 'árbol de Navidad (instrumental de choinka)', 'to': 'esto; es', 'dla': 'para', 'ciebie': 'ti', 'tylko': 'solo', 'drobiazg': 'detalle, cosita',
            'nie': 'no', 'trzeba': 'hace falta', 'było': 'era («nie trzeba było!» = ¡no hacía falta!)', 'czy': '¿…? (abre una pregunta de sí o no)',
            'mogę': 'puedo (móc)', 'otworzyć': 'abrir', 'oczywiście': 'claro, por supuesto', 'bardzo': 'mucho', 'mi': 'me, a mí',
            'się': 'se («podoba mi się» = me gusta)', 'podoba': 'gusta («bardzo mi się podoba» = me gusta mucho)', 'dziękuję': 'gracias',
            'za': 'por («dziękuję za» = gracias por)', 'prezent': 'regalo', 'co': 'qué', 'dostałeś': 'te regalaron, recibiste (dostać)',
            'choinkę': 'árbol de Navidad (acusativo: «pod choinkę» = por Navidad)', 'dostałem': 'me regalaron, recibí (dostać)',
            'książkę': 'libro (acusativo de książka)', 'o': 'sobre', 'polsce': 'Polonia (locativo de Polska)'
          },
          preguntas: [
            { q: '¿Dónde están los regalos?', ops: ['Bajo el árbol', 'En la mesa', 'En la puerta'], ok: 0 },
            { q: '¿Qué dice al recibir el regalo, antes de abrirlo?', ops: ['Nie trzeba było!', 'Smacznego!', 'Dobranoc!'], ok: 0 },
            { q: '¿Qué le han regalado?', ops: ['Un libro sobre Polonia', 'Una oblea', 'Flores'], ok: 0 }
          ]
        }
      ]
    }
  ]
};
