// Glossa · polaco · piezas: cómo se forman las palabras. Si reconoces la pieza, entiendes palabras que no has visto:
// «żebyśmy» es «żeby» (para que) + «-śmy» (nosotros), la misma «-śmy» de «jesteśmy» y «poznaliśmy».
//
// palabras: la palabra, en minúsculas y tal cual se escribe → { p, t, n }
//   p: sus piezas, [pieza, qué es], con un guion donde se pega a la de al lado («prze-», «prasz», «-am»). Sin los guiones,
//      juntas, son la palabra: tools/test-content.js lo comprueba. «qué es» puede ir vacío si no ayuda.
//   t: el tipo de las palabras pequeñas: preposición, conjunción, pronombre, partícula o adverbio.
//   n: por qué es así y con qué otras va, corto. Lo que va entre asteriscos (*w Madrycie*) es polaco.
// intro: lo que se dice arriba en Practicar › Piezas.
// La app pone las piezas (żeby·śmy) o el tipo (prep.) debajo del palabra a palabra y, al contestar un ejercicio, sus
// notas en «Cómo se forma». Se quita en Ajustes.
//
// fichas: una familia o una pieza que se repite, con ejemplos y preguntas (Practicar › Piezas).
//   {id, dia, titulo, idea, filas: [[polaco, español], …], ej: [{q, show?, ops, ok, pl?, nota}]}
//   dia: el día del plan desde el que tiene sentido (sus palabras ya han salido).
//   filas: en el polaco, «·» marca dónde se corta la palabra y « / » separa formas; suena sin ellos.
//   ej: «q» lo que se pregunta (con *polaco* en cursiva); «show», la frase polaca de la que se habla (suena); «ops», las
//   opciones, y «ok», la buena (0 si no se dice); «pl: true» si las opciones están en polaco; «nota» sale al contestar.
window.CONTENT.pl.piezas = {
  intro: 'Las palabras se arman con piezas: una raíz, a veces algo delante y un final que dice quién, cuándo o «de qué». Si reconoces la pieza, entiendes palabras que no has visto: *żebyśmy* es *żeby* (para que) + *-śmy* (nosotros), y esa *-śmy* es la misma de *jesteśmy* (somos) y *poznaliśmy* (nos conocimos).',
  palabras: {
    // Preposiciones: van delante de otra palabra y le cambian el final (Madryt → w Madrycie, z Madrytu, do Madrytu)
    'w': { t: 'preposición', n: '«En», dentro de un sitio: *w Madrycie*, *w Polsce*, *w domu*. Para decir de dónde eres, no: eso es *z* (*z Hiszpanii*).' },
    'z': { t: 'preposición', n: '«De», de dónde vienes: *z Hiszpanii*, *z Madrytu*. Y también «con»: *z uszkami*, *z kapustą*.' },
    'do': { t: 'preposición', n: '«A», hacia un sitio: *do Madrytu*, *do stołu* (a la mesa). *Do widzenia*: «hasta la vista».' },
    'na': { t: 'preposición', n: '«A», «en» o «para», según la frase: *na zdrowie* (a tu salud), *na wynos* (para llevar), *mam na imię* (tengo de nombre).' },
    'za': { t: 'preposición', n: '«Por» al dar las gracias y al brindar: *dziękuję za…*, *za rodzinę!* Con tiempo, «dentro de»: *za rok*.' },
    'po': { t: 'preposición', n: '*Po polsku*: en polaco, a la polaca (*po hiszpańsku*, en español).' },
    'dla': { t: 'preposición', n: '«Para»: *to dla Pani* (es para usted), *to dla ciebie* (es para ti).' },
    'u': { t: 'preposición', n: '«En casa de»: *u nas* (en mi casa, en mi país), *u babci* (en casa de la abuela).' },
    'o': { t: 'preposición', n: 'Con «pedir», lo que pides: *poproszę o przepis* (le pido la receta).' },
    'pod': { t: 'preposición', n: '«Bajo»: *pod choinkę*, bajo el árbol de Navidad.' },
    // Conjunciones: unen
    'i': { t: 'conjunción' },
    'a': { t: 'conjunción', n: '«Y» cuando cambias de persona o comparas: *A ty?* (¿y tú?).' },
    'że': { t: 'conjunción', n: '«Que»: *myślę, że tak* (creo que sí). Lleva coma delante.' },
    'żeby': { t: 'conjunción', n: '«Para que», «que» al desear algo: *żebyś* (que tú…), *żebyśmy* (que nosotros…).' },
    'żebyś': { t: 'conjunción', p: [['żeby', 'para que'], ['-ś', 'tú']], n: '*Żeby* (que) + *-ś* (tú): «que (tú)…». La misma *-ś* de *jesteś* (eres).' },
    'żebyśmy': { t: 'conjunción', p: [['żeby', 'para que'], ['-śmy', 'nosotros']], n: '*Żeby* (que) + *-śmy* (nosotros): «que (nosotros)…». La misma *-śmy* de *jesteśmy* (somos) y *poznaliśmy* (nos conocimos).' },
    // Partículas: no cambian nunca
    'nie': { t: 'partícula', n: 'Delante del verbo: *nie wiem*, *nie rozumiem*. *Nie ma*: no hay.' },
    'czy': { t: 'partícula', n: 'Al principio, hace la pregunta de sí o no, como «¿?»: *Czy mogę pomóc?* Entre dos cosas, «o»: *na miejscu czy na wynos?*' },
    'tak': { t: 'partícula' },
    // Pronombres
    'mi': { t: 'pronombre', n: '«Me», «a mí». Ojo: no es el «mi» de «mi casa» (eso es *mój*, *moja*). *Podaj mi* (pásame), *miło mi* (me es grato).' },
    'ci': { t: 'pronombre', n: '«Te», «a ti»: *smakuje ci?* (¿te gusta?), *nałożyć ci?* (¿te sirvo?).' },
    'się': { t: 'pronombre' },
    'ty': { t: 'pronombre', n: '«Tú». Casi no se dice: ya lo dice el verbo (*masz*, tienes). Solo para insistir: *A ty?*' },
    'ciebie': { t: 'pronombre' },
    'to': { t: 'pronombre', n: '«Esto», «eso». A veces hace de «es»: *to dla Pani* (esto es para usted).' },
    'co': { t: 'pronombre' },
    'kto': { t: 'pronombre' },
    'czym': { t: 'pronombre', n: 'Es *co* (qué), cambiado: *czym się zajmujesz?* (¿a qué te dedicas?), *z czym?* (¿con qué?).' },
    'czego': { t: 'pronombre', n: 'Es *co* (qué) en la forma de «de»: *czego się napijesz?* (¿qué vas a tomar?: se toma «de» algo).' },
    'nas': { t: 'pronombre' },
    'tego': { t: 'pronombre' },
    'moja': { t: 'pronombre', n: '«Mi» (de mí), con algo femenino: *moja dziewczyna*. Con algo masculino, *mój*: *mój brat*.' },
    'pani': { t: 'pronombre', n: '«Usted», a una señora (*Pan*, a un señor). El verbo va como con «ella»: *Pani świetnie gotuje*. Cambia con la frase: *Panią*, *Pani*.' },
    'panią': { t: 'pronombre', n: '*Pani* (usted, a una señora) cuando es a quien conoces: *miło mi Panią poznać* (encantado de conocerla).' },
    'panu': { t: 'pronombre', n: '«A usted», a un señor: *życzę Panu zdrowia* (le deseo salud). A una señora, *Pani*.' },
    'pana': { t: 'pronombre' },
    // Adverbios: cómo, dónde, cuándo, cuánto
    'jak': { t: 'adverbio', n: '«Cómo», y «qué» al exclamar: *jak się masz?*, *jak tu pięknie!* *Jak długo?*: ¿cuánto tiempo?' },
    'gdzie': { t: 'adverbio', n: '«Dónde», en qué sitio: *Gdzie mieszkasz? Mieszkam w Madrycie.* «De dónde» es *skąd*.' },
    'skąd': { t: 'adverbio', n: '«De dónde». Se contesta con *z*: *Skąd jesteś? Jestem z Hiszpanii.* «Dónde» (en qué sitio) es *gdzie*.' },
    'kiedy': { t: 'adverbio' },
    'ile': { t: 'adverbio' },
    'bardzo': { t: 'adverbio' },
    'tu': { t: 'adverbio' },
    'już': { t: 'adverbio' },
    'jeszcze': { t: 'adverbio', n: '«Todavía» y «más»: *jeszcze słabo* (todavía mal), *jeszcze trochę* (un poco más), *jeszcze kawałek* (otro trozo).' },
    'tylko': { t: 'adverbio' },
    'znowu': { t: 'adverbio' },
    'też': { t: 'adverbio' },
    'właśnie': { t: 'adverbio', n: '«Justo»: *właśnie tego potrzebowałem*, justo lo que necesitaba.' },
    'trochę': { t: 'adverbio', n: '«Un poco». En pequeño, *troszeczkę*: un poquito.' },
    'dużo': { t: 'adverbio', n: '«Mucho». Lo de detrás va en la forma de «de»: *dużo zdrowia!*' },
    'temu': { t: 'adverbio', n: '«Hace», y va detrás: *dwa lata temu* (hace dos años), *tydzień temu* (hace una semana).' },
    'raz': { n: '«Una vez»: *pierwszy raz*, la primera vez. De aquí *razem* (juntos: «a una») y *zaraz* (enseguida).' },
    'razem': { t: 'adverbio', n: '«Juntos». Viene de *raz* (una vez): «a una», a la vez.' },
    'zaraz': { t: 'adverbio', p: [['za', 'en'], ['raz', 'una vez']], n: '*Za* + *raz* (vez): «en un momento», enseguida. *Zaraz wracam*: ahora vuelvo.' },
    // -o, -e, -ie: el adverbio que sale de un adjetivo, como nuestro «-mente»
    'długo': { t: 'adverbio', p: [['dług', 'largo'], ['-o', '(adverbio)']], n: 'De *długi* (largo) + *-o*: «mucho rato». *Jak długo…?* es «¿cómo de largo…?»: ¿cuánto tiempo? El tiempo, la cosa, es *czas* (*nie mam czasu*, no tengo tiempo).' },
    'dobrze': { t: 'adverbio', p: [['dobrz', 'bueno'], ['-e', '(adverbio)']], n: 'De *dobry* (bueno): bien. Como *długo*, *szybko* o *pięknie*: el adjetivo con *-o*, *-e* o *-ie* se vuelve adverbio, como nuestro «-mente».' },
    'szybko': { t: 'adverbio', p: [['szybk', 'rápido'], ['-o', '(adverbio)']] },
    'pięknie': { t: 'adverbio', p: [['piękn', 'bonito'], ['-ie', '(adverbio)']], n: 'De *piękny* (bonito): *jak tu pięknie!*, ¡qué bonito está esto!' },
    'świetnie': { t: 'adverbio', p: [['świetn', 'estupendo'], ['-ie', '(adverbio)']], n: 'De *świetny* (estupendo): de maravilla.' },
    'wspaniale': { t: 'adverbio', p: [['wspanial', 'magnífico'], ['-e', '(adverbio)']], n: 'De *wspaniały* (magnífico): *było wspaniale*, ha sido estupendo.' },
    'słabo': { t: 'adverbio', p: [['słab', 'débil'], ['-o', '(adverbio)']], n: 'De *słaby* (débil, flojo): mal, flojo. *Mówię jeszcze słabo po polsku.*' },
    'miło': { t: 'adverbio', p: [['mił', 'grato'], ['-o', '(adverbio)']], n: 'De *miły* (agradable): *miło mi*, «me es grato», encantado.' },
    'zimno': { t: 'adverbio', p: [['zimn', 'frío'], ['-o', '(adverbio)']], n: '*Zimno mi*: tengo frío («me hace frío»). De *zima* (invierno) y *zimny* (frío).' },
    'wolniej': { t: 'adverbio', p: [['woln', 'lento'], ['-iej', 'más']], n: 'De *wolno* (despacio) + *-iej* (más): más despacio. Igual *później*: de *późno* (tarde), más tarde.' },
    'później': { t: 'adverbio', p: [['późn', 'tarde'], ['-iej', 'más']], n: 'De *późno* (tarde) + *-iej* (más): más tarde, luego. Como *wolniej*, más despacio.' },
    'naprawdę': { t: 'adverbio', p: [['na', 'en'], ['prawdę', 'verdad']], n: '*Na* + *prawda* (verdad): «en verdad», ¿de verdad?' },
    'oczywiście': { t: 'adverbio', p: [['oczywiści', 'evidente'], ['-e', '(adverbio)']], n: 'De *oczywisty* (evidente; de *oczy*, los ojos: «a la vista»): claro, por supuesto.' },
    'wzajemnie': { t: 'adverbio', p: [['wzajemni', 'mutuo'], ['-e', '(adverbio)']], n: 'De *wzajemny* (mutuo): «mutuamente», igualmente.' },
    'czas': { n: 'El tiempo, la cosa: *nie mam czasu* (no tengo tiempo). «¿Cuánto tiempo…?» se pregunta con *jak długo* («¿cómo de largo?») o *ile czasu*.' },
    // Ser y tener, con la persona al final: -m (yo), -sz o -ś (tú), -my o -śmy (nosotros), -cie o -ście (vosotros)
    'jestem': { p: [['jest', 'ser, estar'], ['-em', 'yo']], n: '*Jest* (es, está) + *-em* (yo): soy, estoy. *Jesteś*, eres; *jesteśmy*, somos; *jesteście*, sois.' },
    'jesteś': { p: [['jest', 'ser, estar'], ['-eś', 'tú']] },
    'jesteśmy': { p: [['jest', 'ser, estar'], ['-eśmy', 'nosotros']], n: 'La misma *-śmy* (nosotros) que en *żebyśmy* y *poznaliśmy*.' },
    'jesteście': { p: [['jest', 'ser, estar'], ['-eście', 'vosotros']], n: '*Jak długo jesteście razem?*: «¿cuánto tiempo estáis juntos?». *-ście* es vosotros, como en *poznaliście*.' },
    'mam': { p: [['ma', 'tener'], ['-m', 'yo']], n: '*Mam*, tengo; *masz*, tienes; *ma*, tiene. *Mam na imię…*: me llamo («tengo de nombre»).' },
    'masz': { p: [['ma', 'tener'], ['-sz', 'tú']], n: '*-sz* es tú: *masz*, *możesz*, *mieszkasz*. *Jak się masz?*: ¿qué tal estás? («¿cómo te tienes?»).' },
    'mamy': { p: [['ma', 'tener'], ['-my', 'nosotros']] },
    'macie': { p: [['ma', 'tener'], ['-cie', 'vosotros']] },
    'mają': { p: [['ma', 'tener'], ['-ją', 'ellos']] },
    // Verbos: la raíz y quién
    'mogę': { p: [['mog', 'poder'], ['-ę', 'yo']], n: 'Puedo. *Możesz*, puedes; *może*, puede (y sola, «quizá»: *może później*).' },
    'możesz': { p: [['moż', 'poder'], ['-esz', 'tú']] },
    'może': { p: [['moż', 'poder'], ['-e', 'él, ella, usted']], n: '«Puede» (de *móc*, poder). Sola, delante, es «quizá»: *może później*, «puede que luego».' },
    'rozumiem': { p: [['rozumi', 'entender'], ['-em', 'yo']], n: 'De *rozum* (la razón, el juicio): entiendo. *Nie rozumiem*: no entiendo.' },
    'wiem': { p: [['wie', 'saber'], ['-m', 'yo']] },
    'mówię': { p: [['mówi', 'hablar'], ['-ę', 'yo']], n: '*Mówię*, hablo; *mówisz*, hablas; *mówi*, habla o dice.' },
    'mówisz': { p: [['mówi', 'hablar'], ['-sz', 'tú']] },
    'mieszkam': { p: [['mieszka', 'vivir'], ['-m', 'yo']] },
    'mieszkasz': { p: [['mieszka', 'vivir'], ['-sz', 'tú']] },
    'uczę': { p: [['ucz', 'enseñar'], ['-ę', 'yo']], n: '*Uczyć* es enseñar; con *się*, aprender: *uczę się polskiego*, aprendo polaco («me enseño»).' },
    'pracuję': { p: [['pracu', 'trabajar'], ['-ję', 'yo']], n: 'De *praca* (el trabajo): trabajo.' },
    'dziękuję': { p: [['dzięku', 'agradecer'], ['-ję', 'yo']], n: '«Agradezco»: gracias. Lo que agradeces va con *za*: *dziękuję za prezent*.' },
    'proszę': { p: [['prosz', 'pedir'], ['-ę', 'yo']], n: '«Pido»: por favor. También «de nada» y «tome». La misma raíz que *poproszę*, *przepraszam* y *zapraszam*.' },
    'poproszę': { p: [['po-', ''], ['prosz', 'pedir'], ['-ę', 'yo']], n: '*Po-* + *proszę* (pido): «pediré», quisiera. Para pedir algo: *poproszę herbatę*.' },
    'przepraszam': { p: [['prze-', ''], ['prasz', 'pedir'], ['-am', 'yo']], n: 'La raíz de *proszę* (pedir): «pido perdón». Perdón, disculpe.' },
    'zapraszam': { p: [['za-', ''], ['prasz', 'pedir'], ['-am', 'yo']], n: 'La raíz de *proszę* (pedir) con *za-*: «pido que vengas», invito. *Zaproszenie*: la invitación.' },
    'zaproszenie': { p: [['za-', ''], ['prosz', 'pedir'], ['-enie', '-ción']], n: '*Za-* + *pros-* (pedir) + *-enie* (como «-ción»): la invitación. *Zapraszam*: invito.' },
    'życzę': { p: [['życz', 'desear'], ['-ę', 'yo']], n: 'Deseo. Lo que deseas va en la forma de «de»: *życzę zdrowia* (salud), *szczęścia* (felicidad).' },
    'lubię': { p: [['lubi', 'gustar'], ['-ę', 'yo']], n: '«Me gusta» en general, lo que te gusta siempre: *lubię kawę*. Lo que ves o vives ahora es *podoba mi się*; la comida, *smakuje mi*.' },
    'podoba': { n: '*Podobać się*: gustar, lo que ves o vives (un sitio, un regalo). Va como nuestro «me gusta»: la cosa gusta *mi* (a mí). Lo que te gusta siempre, en general, es *lubię*.' },
    'smakuje': { p: [['smaku', 'saber (sabor)'], ['-je', 'él, ella, eso']], n: 'De *smak* (el sabor): «sabe bien». *Smakuje mi*: me gusta (la comida). *Smacznego*, de la misma raíz.' },
    'gotuje': { p: [['gotu', 'cocinar'], ['-je', 'ella, usted']], n: 'De *gotować* (cocinar): *Pani świetnie gotuje*, usted cocina de maravilla. *Przygotował* (preparó) es de la misma raíz.' },
    'wracam': { p: [['wraca', 'volver'], ['-m', 'yo']] },
    'czuję': { p: [['czu', 'sentir'], ['-ję', 'yo']] },
    'idę': { p: [['id', 'ir'], ['-ę', 'yo']], n: 'Voy (andando). *Idę spać*: me voy a dormir.' },
    'cieszę': { p: [['ciesz', 'alegrar'], ['-ę', 'yo']], n: '*Cieszę się*: me alegro.' },
    'staram': { p: [['stara', 'esforzarse'], ['-m', 'yo']], n: '*Staram się*: me esfuerzo, lo intento.' },
    'spędzam': { p: [['spędza', 'pasar (tiempo)'], ['-m', 'yo']] },
    'jem': { p: [['je', 'comer'], ['-m', 'yo']], n: 'Como (yo). *Jeść*: comer; *jemy*, comemos.' },
    'myślę': { p: [['myśl', 'pensar'], ['-ę', 'yo']], n: 'Pienso, creo. *Myśl* (el pensamiento) está también en *pomyślności*.' },
    'zajmujesz': { p: [['zajmuj', 'ocuparse'], ['-esz', 'tú']], n: '*Czym się zajmujesz?*: ¿a qué te dedicas? («¿de qué te ocupas?»).' },
    'siadamy': { p: [['siada', 'sentarse'], ['-my', 'nosotros']], n: 'Nos sentamos: *-my* es nosotros. *Siadamy do stołu!*: ¡a la mesa!' },
    'przynoszą': { p: [['przy-', 'hasta aquí'], ['nosz', 'llevar'], ['-ą', 'ellos']], n: '*Przy-* (hasta aquí) + *nosić* (llevar) + *-ą* (ellos): traen. La raíz de *na wynos* (para llevar).' },
    'pomogę': { p: [['pomog', 'ayudar'], ['-ę', 'yo']], n: '«Ayudaré», le ayudo. *Pomóc*: ayudar.' },
    'napijesz': { p: [['na-', ''], ['pij', 'beber'], ['-esz', 'tú']], n: '*Na-* + *pić* (beber) + *-esz* (tú): «te tomarás». *Napijesz się herbaty?*: ¿te tomas un té? *Napiję się*: me tomaré.' },
    'napiję': { p: [['na-', ''], ['pij', 'beber'], ['-ę', 'yo']] },
    'podasz': { p: [['poda', 'pasar, dar'], ['-sz', 'tú']], n: '*Podasz mi wodę?*: ¿me pasas el agua? Más amable que *podaj* (pásame).' },
    'zobaczymy': { p: [['zobacz', 'ver'], ['-ymy', 'nosotros']], n: '*Zobaczyć* (ver) + *-ymy* (nosotros): ya veremos. *Do zobaczenia*: hasta vernos.' },
    'poznać': { p: [['pozna', 'conocer'], ['-ć', '(infinitivo)']], n: '*-ć* hace de nuestro «-ar», «-er», «-ir»: *poznać* (conocer), *powtórzyć* (repetir), *otworzyć* (abrir).' },
    'powtórzyć': { p: [['po-', ''], ['wtórzy', 'decir otra vez'], ['-ć', '(infinitivo)']], n: 'De *wtóry* (segundo): «decirlo por segunda vez», repetir.' },
    'nałożyć': { p: [['na-', 'encima'], ['łoży', 'poner'], ['-ć', '(infinitivo)']], n: '*Na-* (encima) + *łożyć* (poner): servir en el plato. *Nałożyć ci jeszcze?*: ¿te sirvo más?' },
    // El pasado: la -ł-, y quién al final (-łem: yo, chico; -łam: yo, chica)
    'było': { p: [['był', 'estaba'], ['-o', '(eso)']], n: 'El pasado de *jest*: estaba. Con *-o* porque es «eso»: *wszystko było pyszne*, todo estaba riquísimo.' },
    'byli': { p: [['by', 'ser, estar'], ['-li', '(pasado, varios)']], n: 'El pasado de «estar», para varios: *byli*, estaban. Con *żebyśmy*, «que estemos»: *żebyśmy… byli razem*.' },
    'byłem': { p: [['był', 'estuve'], ['-em', 'yo']], n: 'Un chico dice *byłem*; una chica, *byłam*: estuve, estaba.' },
    'byłam': { p: [['był', 'estuve'], ['-am', 'yo (chica)']] },
    'przygotował': { p: [['przy-', ''], ['gotowa', 'cocinar'], ['-ł', '(pasado, él)']], n: '*Przy-* + *gotować* (cocinar) + *-ł* (él, pasado): preparó. Si fue ella, *przygotowała*.' },
    'najadłem': { p: [['na-', 'hasta llenar'], ['jadł', 'comió'], ['-em', 'yo']], n: '*Na-* (hasta llenarse) + *jadł* (comió) + *-em* (yo): ya me he llenado. Una chica: *najadłam się*.' },
    'potrzebowałem': { p: [['potrzebowa', 'necesitar'], ['-łem', 'yo (pasado)']], n: 'Necesitaba (un chico; una chica, *potrzebowałam*). De *potrzeba* (necesidad), como *trzeba* (hace falta).' },
    'dostałem': { p: [['dosta', 'recibir'], ['-łem', 'yo (pasado)']], n: 'Recibí, me han regalado (un chico). Una chica: *dostałam*. *Co dostałeś?*: ¿qué te han regalado?' },
    'dostałeś': { p: [['dosta', 'recibir'], ['-łeś', 'tú (pasado)']] },
    'poznaliśmy': { p: [['pozna', 'conocer'], ['-li-', '(pasado)'], ['-śmy', 'nosotros']], n: '*Poznać* (conocer) + *-li-* (pasado) + *-śmy* (nosotros): nos conocimos. *-śmy* es nosotros, como en *żebyśmy*.' },
    'poznaliście': { p: [['pozna', 'conocer'], ['-li-', '(pasado)'], ['-ście', 'vosotros']], n: 'Os conocisteis: *-ście* es vosotros, como en *jesteście*.' },
    'nauczył': { p: [['na-', '(del todo)'], ['uczy', 'enseñar'], ['-ł', '(pasado)']], n: '*Uczyć się* (aprender) con *na-* (del todo). *Żebyś szybko nauczył się polskiego!*: ¡que aprendas polaco pronto!' },
    'minęła': { p: [['minę', 'pasar'], ['-ła', '(pasado, ella)']], n: '*Jak minęła podróż?*: ¿qué tal el viaje? («¿cómo pasó?»). *-ła* porque *podróż* (el viaje) es femenino en polaco.' },
    // Lo que se desea va en la forma de «de» (-a, -ego, -ych), aunque no se diga «życzę» (deseo)
    'zdrowia': { p: [['zdrowi', 'salud'], ['-a', '(de)']], n: 'De *zdrowie* (la salud), en la forma de «de», porque se desea: *życzę zdrowia*, *dużo zdrowia*.' },
    'zdrowie': { n: 'La salud: *na zdrowie!*, ¡salud! («a la salud»). *Zdrowie gospodarzy!*: ¡por la salud de los anfitriones!' },
    'szczęścia': { p: [['szczęści', 'felicidad, suerte'], ['-a', '(de)']], n: 'De *szczęście* (la felicidad, la suerte), en la forma de «de», porque se desea.' },
    'szczęśliwego': { p: [['szczęśliw', 'feliz'], ['-ego', '(de)']], n: 'De *szczęśliwy* (feliz), que viene de *szczęście* (felicidad).' },
    'pomyślności': { p: [['po-', 'según'], ['myśl', 'lo pensado'], ['-ności', '-idad (de)']], n: '*Po myśli*, «según lo pensado», como deseas: *pomyślność*, la prosperidad. *Myśl* es el pensamiento (*myślę*, pienso).' },
    'wszystkiego': { p: [['wszystk', 'todo'], ['-iego', '(de)']], n: 'De *wszystko* (todo), en la forma de «de», porque se desea: «(te deseo) de todo lo mejor».' },
    'najlepszego': { p: [['naj-', 'el más'], ['lepsz', 'mejor'], ['-ego', '(de)']], n: '*Naj-* es «el más»: *lepszy* (mejor), *najlepszy* (el mejor). Con *-ego*, porque se desea.' },
    'wesołych': { p: [['wesoł', 'alegre'], ['-ych', '(de, plural)']], n: 'De *wesoły* (alegre). *Wesołych Świąt!*: «(te deseo) alegres fiestas». El *życzę* se calla.' },
    'świąt': { n: 'De *święta* (las fiestas, la Navidad; de *święty*, santo), en la forma de «de»: *Wesołych Świąt!*' },
    'święta': { n: 'Las fiestas: la Navidad. De *święty* (santo).' },
    'zdrowych': { p: [['zdrow', 'sano'], ['-ych', '(de, plural)']] },
    'spokojnych': { p: [['spokojn', 'tranquilo'], ['-ych', '(de, plural)']], n: 'De *spokojny* (tranquilo); *spokój*, la paz.' },
    'nowego': { p: [['now', 'nuevo'], ['-ego', '(de)']] },
    'roku': { p: [['rok', 'año'], ['-u', '(de)']], n: '*Rok* (año) en la forma de «de»: *szczęśliwego Nowego Roku*.' },
    'smacznego': { p: [['smaczn', 'sabroso'], ['-ego', '(de)']], n: 'De *smaczny* (sabroso; *smak*, el sabor): «(te deseo) que esté sabroso». Que aproveche.' },
    'powodzenia': { p: [['powodzeni', 'éxito'], ['-a', '(de)']], n: 'De *powodzenie* (que te vaya bien, el éxito), en la forma de «de», porque se desea: ¡suerte!' },
    'spełnienia': { p: [['spełnieni', 'cumplimiento'], ['-a', '(de)']], n: 'De *spełnić* (cumplir; de *pełny*, lleno): «(te deseo) que se cumplan», que se llenen, tus sueños.' },
    'marzeń': { n: 'De *marzenie* (el sueño, lo que deseas): «de los sueños».' },
    'gospodarzy': { p: [['gospodarz', 'anfitrión'], ['-y', '(de, plural)']], n: 'De *gospodarz* (el anfitrión, el dueño de la casa): «de los anfitriones».' },
    // Lo que cambia con la preposición o con el verbo
    'polskiego': { p: [['polski', 'polaco'], ['-ego', '(de)']], n: '*Uczę się polskiego*: aprendo («de») polaco. Lo que aprendes va en la forma de «de».' },
    'hiszpanii': { p: [['hiszpani', 'España'], ['-i', '(de)']], n: '*Hiszpania* (España) cambia con la preposición: *z Hiszpanii* (de España), *w Hiszpanii* (en España).' },
    'madrycie': { n: '*Madryt* cambia con la preposición: *w Madrycie* (en Madrid), *z Madrytu* (de Madrid), *do Madrytu* (a Madrid).' },
    'madrytu': { n: '*Madryt* cambia con la preposición: *w Madrycie* (en Madrid), *z Madrytu* (de Madrid), *do Madrytu* (a Madrid).' },
    'polsce': { n: '*Polska* (Polonia): *w Polsce* (en Polonia), *do Polski* (a Polonia), *z Polski* (de Polonia).' },
    'polsku': { n: '*Po polsku*: en polaco, a la polaca. *Po hiszpańsku*: en español.' },
    'herbaty': { p: [['herbat', 'té'], ['-y', '(de)']], n: '*Herbata* (el té, del latín *herba thea*). *Napijesz się herbaty?*: ¿te tomas un té? (se toma «de» té).' },
    'herbatę': { p: [['herbat', 'té'], ['-ę', '(lo que pides)']], n: '*Poproszę herbatę*: un té, por favor. Lo que pides cambia la *-a* por *-ę*: *woda* → *wodę*.' },
    'wody': { p: [['wod', 'agua'], ['-y', '(de)']], n: '*Woda* (agua): *szklanka wody*, un vaso «de agua».' },
    'wodę': { p: [['wod', 'agua'], ['-ę', '(lo que pides)']], n: '*Podasz mi wodę?*: lo que pides o te pasan cambia la *-a* por *-ę*: *woda* → *wodę*.' },
    'karpia': { n: '*Karp* (carpa): *jem karpia*, como carpa.' },
    'pierogów': { n: '*Pierogi* en la forma de «de»: *spróbuj pierogów* (prueba «de los» pierogi).' },
    'stołu': { n: '*Stół* (la mesa): *do stołu*, a la mesa.' },
    'rodzinę': { n: '*Rodzina* (la familia): *za rodzinę!*, ¡por la familia! De *rodzić* (nacer), como *rodzice* (padres) y *rodzeństwo* (hermanos).' },
    'rodzice': { n: 'Los padres: de *rodzić* (nacer). *Rodzina* (familia) y *rodzeństwo* (hermanos) son de la misma raíz.' },
    'rodzeństwo': { p: [['rodzeń', 'nacer'], ['-stwo', '(conjunto)']], n: 'Los hermanos, todos: de *rodzić* (nacer), como *rodzice* y *rodzina*.' },
    'opłatek': { n: 'Del latín *oblata* (la ofrenda): la oblea que se comparte en Nochebuena, deseándose cosas.' },
    'opłatkiem': { p: [['opłatk', 'oblea'], ['-iem', '(con)']], n: '*Podzielmy się opłatkiem*: compartamos el opłatek («con» la oblea). *Opłatek*, del latín *oblata*.' },
    'wigilia': { n: 'Del latín *vigilia* (la víspera, la vela): Nochebuena y su cena.' },
    'wigilię': { n: 'Del latín *vigilia* (la víspera, la vela): Nochebuena y su cena.' },
    'gwiazdka': { p: [['gwiazd', 'estrella'], ['-ka', '-ita']], n: 'De *gwiazda* (estrella): la estrellita. Cuando sale la primera, empieza la cena de Nochebuena.' },
    'uszkami': { p: [['usz', 'oreja'], ['-kami', '-itas (con)']], n: 'De *ucho* (oreja): *uszka*, «orejitas», los raviolis del barszcz. *Z uszkami*: con uszka.' },
    'troszeczkę': { p: [['trosz', 'poco'], ['-eczkę', '-ito']], n: '*Trochę* (un poco) en pequeño: «un poquito». En la mesa suena más amable.' },
    'płaszczyk': { p: [['płaszcz', 'abrigo'], ['-yk', '-ito']] },
    'kawałek': { n: 'Un trozo, un trocito (de *kawał*, un trozo grande).' },
    'drobiazg': { n: 'Algo pequeño, un detalle (de *drobny*, menudo).' },
    'łazienka': { p: [['łazien', 'baño'], ['-ka', '']], n: 'De *łaźnia* (los baños): el cuarto de baño.' },
    'szklankę': { n: '*Szklanka* (el vaso), de *szkło* (el cristal).' },
    'grzybowa': { p: [['grzyb', 'seta'], ['-owa', 'de']], n: 'De *grzyb* (seta): «de setas». *Z grzybami*: con setas.' },
    'grzybami': { p: [['grzyb', 'seta'], ['-ami', '(con, plural)']] },
    'kapustą': { p: [['kapust', 'col'], ['-ą', '(con)']], n: '*Kapusta* (la col): *z kapustą*, con col. Con *z* (con), la *-a* pasa a *-ą*.' },
    'choinkę': { n: '*Choinka*: el árbol de Navidad (de *choja*, abeto). *Pod choinkę*: bajo el árbol.' },
    'gościnę': { n: '*Gościna*: la hospitalidad, de *gość* (el invitado). *Dziękuję za gościnę*: gracias por acogerme.' },
    'prezent': { n: 'Un regalo: como el «presente» de «hacer un presente». *Prezenty*: regalos.' },
    'prezenty': { p: [['prezent', 'regalo'], ['-y', '(plural)']] },
    'królowie': { n: '*Król* (rey), *królowie* (reyes): *Trzej Królowie*, los Reyes Magos.' },
    'tydzień': { n: 'La semana (de *dzień*, día). *Tydzień temu*: hace una semana.' },
    'dzień': { n: 'El día. *Dzień dobry*: «día bueno», buenos días. *Tydzień* (semana) viene de aquí.' },
    'dobranoc': { p: [['dobra', 'buena'], ['noc', 'noche']], n: '*Dobra noc*: buena noche, al irse a dormir. Al llegar por la noche: *dobry wieczór*.' },
    'wieczór': { n: 'La tarde-noche: *dobry wieczór*, buenas noches al llegar. Al irse a dormir, *dobranoc*.' },
    'widzenia': { n: '*Do widzenia*: «hasta la vista» (de *widzieć*, ver). Es formal; con gente joven, *cześć*.' },
    'zobaczenia': { p: [['zobacz', 'ver'], ['-enia', '(de)']], n: '*Do zobaczenia*: hasta que nos veamos. *Zobaczymy* (veremos) es de la misma raíz.' },
    'imię': { n: 'El nombre (de pila): *mam na imię…*, me llamo («tengo de nombre»).' },
    'domu': { n: '*Dom* (la casa): *w domu*, en casa; *jak w domu*, como en casa.' },
    'wszystko': { n: 'Todo. Cambia con la frase: *wszystkiego najlepszego* (de todo lo mejor), *dobranoc wszystkim* (a todos).' },
    'wszystkim': { p: [['wszystk', 'todo'], ['-im', '(a todos)']], n: '«A todos»: *dobranoc wszystkim!*' },
    'dziewczyna': { n: 'Chica; y *moja dziewczyna*, mi novia.' },
    'wynos': { p: [['wy-', 'fuera'], ['nos', 'llevar']], n: '*Wy-* (fuera) + *nos* (llevar): *na wynos*, para llevar. *Przynoszą* (traen) es de la misma raíz.' },
    'przepyszne': { p: [['prze-', 'muy'], ['pyszne', 'riquísimo']], n: '*Prze-* refuerza: *pyszne* (riquísimo) → *przepyszne* (¡buenísimo!).' }
  },

  fichas: [
    {
      id: 'persona', dia: 3, titulo: 'Quién: lo dice el final del verbo',
      idea: 'En polaco casi no se dice «yo» o «tú»: lo dice el final del verbo, como en español (hablo, hablas). *-m* o *-ę* es yo; *-sz*, tú; sin nada (o *-a*, *-e*), él, ella o usted; *-my*, nosotros; *-cie*, vosotros; *-ą*, ellos.',
      filas: [
        ['ma·m / ma·sz / ma / ma·my / ma·cie / ma·ją', 'tengo / tienes / tiene / tenemos / tenéis / tienen'],
        ['mówi·ę / mówi·sz / mówi', 'hablo / hablas / habla (o dice)'],
        ['mog·ę / moż·esz / moż·e', 'puedo / puedes / puede (y sola, «quizá»)'],
        ['rozumi·em / rozumi·esz', 'entiendo / entiendes'],
        ['Siada·my do stołu!', '¡A la mesa! («nos sentamos a la mesa»)']
      ],
      ej: [
        { q: '*Mam* es «tengo». ¿Cómo se dice «tienes»?', ops: ['masz', 'mamy', 'macie', 'ma'], pl: true, nota: '*-sz* es tú: *masz*, *możesz*, *mieszkasz*.' },
        { q: '¿Qué persona es *-my*?', show: 'Siadamy do stołu!', ops: ['Nosotros', 'Vosotros', 'Yo', 'Ellos'], nota: '*Siada-my*: nos sentamos. *-my* es nosotros; *-cie*, vosotros.' },
        { q: '*Rozumiem* es «entiendo». ¿Cómo preguntas «¿entiendes?»?', ops: ['Rozumiesz?', 'Rozumiemy?', 'Rozumie?', 'Rozumiecie?'], pl: true, nota: '*-esz*: tú. *Rozumie* sería «entiende» (él, ella o usted).' },
        { q: '¿A quién le dices esto?', show: 'Możesz powtórzyć?', ops: ['A ti (tú)', 'A usted', 'A vosotros', 'A ella'], nota: '*-esz* es tú. A la madre, de usted: *Może Pani powtórzyć?* (el verbo, como con «ella»).' }
      ]
    },
    {
      id: 'sm-scie', dia: 16, titulo: '-m, -ś, -śmy, -ście: las mismas piezas en todas partes',
      idea: 'Cuatro piezas dicen quién y se pegan a muchas palabras: *-m* (yo), *-ś* (tú), *-śmy* (nosotros), *-ście* (vosotros). Están en *jest-* (ser), en el pasado y en *żeby* (que). Por eso *żebyśmy* es *żeby* + *-śmy*: «que (nosotros)».',
      filas: [
        ['jest·em / jest·eś / jest·eśmy / jest·eście', 'soy / eres / somos / sois (y estoy, estás…)'],
        ['żeby·m / żeby·ś / żeby·śmy / żeby·ście', 'que (yo) / que (tú) / que (nosotros) / que (vosotros)'],
        ['pozna·li·śmy / pozna·li·ście', 'nos conocimos / os conocisteis'],
        ['Żeby·śmy za rok znowu byli razem!', '¡Que el año que viene volvamos a estar juntos!'],
        ['Żeby·ś szybko nauczył się polskiego!', '¡Que aprendas polaco pronto!']
      ],
      ej: [
        { q: '¿Qué quiere decir *-śmy* en *żebyśmy*?', show: 'Żebyśmy za rok znowu byli razem!', ops: ['Nosotros', 'Vosotros', 'Yo', 'Tú'], nota: '*Żeby* (que) + *-śmy* (nosotros). La misma que en *jesteśmy* (somos) y *poznaliśmy* (nos conocimos).' },
        { q: '*Jesteście* es «sois» o «estáis». ¿Cómo se dice «somos»?', ops: ['jesteśmy', 'jestem', 'jesteś', 'jest'], pl: true, nota: '*-eśmy*: nosotros. *Jestem*, soy; *jesteś*, eres; *jest*, es.' },
        { q: '¿Cuál es «nos conocimos»?', ops: ['Poznaliśmy się.', 'Poznaliście się.'], pl: true, nota: '*-śmy* es nosotros; *-ście*, vosotros: *Jak się poznaliście?*, ¿cómo os conocisteis?' },
        { q: '¿A quién se lo desean?', show: 'Żebyś szybko nauczył się polskiego!', ops: ['A ti', 'A nosotros', 'A vosotros', 'A ellos'], nota: '*Żeby* + *-ś* (tú), como *jesteś* (eres): «que (tú) aprendas polaco pronto».' }
      ]
    },
    {
      id: 'pasado', dia: 13, titulo: 'El pasado: la -ł-',
      idea: 'El pasado lleva *-ł-*: *był* (estaba, él), *było* (estaba, eso), *byli* (estaban). Si hablas tú y eres chico, *-łem*: *byłem*, *dostałem*, *najadłem się*. Una chica dice *-łam*: *byłam*, *dostałam*.',
      filas: [
        ['był / był·a / był·o / by·li', 'estaba: él / ella / eso / ellos'],
        ['Wszystko był·o pyszne!', '¡Estaba todo buenísimo!'],
        ['Dosta·łem / Dosta·łam', 'Me han regalado (lo dice él / lo dice ella)'],
        ['Już się na·jadł·em.', 'Ya he comido bastante (él).'],
        ['Kto to przy·gotowa·ł?', '¿Quién lo ha preparado? (si fue ella: przygotowała)']
      ],
      ej: [
        { q: '*Dostałem* («me han regalado») lo dice un chico. ¿Cómo lo dice tu novia?', ops: ['Dostałam', 'Dostałem', 'Dostał', 'Dostali'], pl: true, nota: '*-łem*, chico; *-łam*, chica. *Dostał*: «le han regalado» (a él).' },
        { q: '¿Qué es *było*?', show: 'Wszystko było pyszne!', ops: ['Estaba', 'Está', 'Estará', 'Estaban'], nota: 'El pasado de *jest* (está). Con *-o* porque es «eso»: *wszystko*, todo.' },
        { q: 'Si te dicen *Mama przygotowała*, ¿quién lo preparó?', ops: ['Ella, su madre', 'Él', 'Ellos', 'Tú'], nota: '*-ła*: ella. *Przygotował*, él; *przygotowali*, ellos.' },
        { q: '¿Cómo dice un chico «ya he comido bastante»?', ops: ['Już się najadłem.', 'Już się najadłam.', 'Już się najadł.'], pl: true, nota: '*-łem*: yo, chico. Una chica: *najadłam się*. *Najadł* es «se ha llenado» (él).' }
      ]
    },
    {
      id: 'gustar', dia: 17, titulo: 'Tres formas de «me gusta»',
      idea: '*Lubię* es «me gusta» en general, lo que te gusta siempre; el que gusta eres tú: *lubi-ę*, yo. *Podoba mi się* va como nuestro «me gusta»: la cosa te gusta *mi* (a mí); es para lo que ves o vives ahora: un sitio, un regalo. *Smakuje mi* es «me sabe bien»: la comida.',
      filas: [
        ['Lubi·ę kawę.', 'Me gusta el café (siempre, en general).'],
        ['Bardzo mi się tu podoba.', 'Me gusta mucho estar aquí.'],
        ['Bardzo mi się podoba!', '¡Me gusta mucho! (un regalo)'],
        ['Smaku·je ci? / Bardzo mi smaku·je.', '¿Te gusta? (la comida) / Me gusta mucho.'],
        ['Podoba ci się w Polsce?', '¿Te gusta Polonia?']
      ],
      ej: [
        { q: 'La madre te pregunta esto. ¿De qué habla?', show: 'Smakuje ci?', ops: ['De la comida', 'De Polonia', 'De un regalo', 'Del viaje'], nota: '*Smakuje* viene de *smak*, el sabor: «¿te sabe bien?».' },
        { q: 'Abres un regalo y te encanta. ¿Qué dices?', ops: ['Bardzo mi się podoba!', 'Bardzo mi smakuje!', 'Lubię kawę.'], pl: true, nota: 'Lo que ves o te dan: *podoba mi się*. La comida: *smakuje mi*.' },
        { q: '¿Qué es *mi* en *podoba mi się*?', ops: ['Me, a mí', 'Mi (de mí)', 'Yo', 'Mío'], nota: 'Ojo: el *mi* polaco es «me»: *podaj mi* (pásame), *miło mi* (me es grato). «Mi novia» es *moja dziewczyna*.' },
        { q: '«Me gusta el café» (siempre, en general):', ops: ['Lubię kawę.', 'Podoba mi się kawa.'], pl: true, nota: 'Lo que te gusta en general: *lubię*. *Podoba mi się* es para lo que ves o vives ahora.' }
      ]
    },
    {
      id: 'tiempo', dia: 17, titulo: 'El tiempo: czas, długo, raz, temu',
      idea: '*Czas* es «el tiempo», la cosa: *nie mam czasu* (no tengo tiempo). *Długo* es «mucho rato», de *długi* (largo): *jak długo…?* es «¿cómo de largo…?», ¿cuánto tiempo? *Raz* es «una vez» (*pierwszy raz*). *Temu* es «hace», y va detrás: *dwa lata temu*. Y *za* con tiempo, «dentro de»: *za rok*.',
      filas: [
        ['Nie mam czasu.', 'No tengo tiempo.'],
        ['Jak dług·o jesteście razem?', '¿Cuánto tiempo («cómo de largo») lleváis juntos?'],
        ['Pierwszy raz jem karpia.', 'Es la primera vez que como carpa.'],
        ['dwa lata temu / tydzień temu', 'hace dos años / hace una semana'],
        ['za rok', 'dentro de un año']
      ],
      ej: [
        { q: '¿Por qué «cuánto tiempo» es *jak długo*?', show: 'Jak długo jesteście razem?', ops: ['Długo es «largo»: ¿cómo de largo?', 'Długo es «tiempo», como czas', 'Długo es «cuándo»'], nota: '*Długi* es largo; *długo*, «mucho rato». El tiempo, la cosa, es *czas*: *nie mam czasu*.' },
        { q: '«Hace dos años»:', ops: ['dwa lata temu', 'temu dwa lata', 'za dwa lata'], pl: true, nota: '*Temu* va detrás. *Za dwa lata* es «dentro de dos años».' },
        { q: '«No tengo tiempo»:', ops: ['Nie mam czasu.', 'Nie mam długo.', 'Nie mam razu.'], pl: true, nota: 'El tiempo, la cosa, es *czas* (aquí *czasu*: con *nie mam*, en la forma de «de»).' },
        { q: '¿Qué es *za rok*?', show: 'Żebyśmy za rok znowu byli razem!', ops: ['Dentro de un año', 'Hace un año', 'Por un año', 'Todo el año'], nota: '*Za* + tiempo: «dentro de». «Hace un año» sería *rok temu*.' }
      ]
    },
    {
      id: 'w-z-do', dia: 3, titulo: 'W, z, do: en, de, a',
      idea: '*W* es «en», dentro: *w Madrycie*. *Z* es «de», de dónde vienes: *z Hiszpanii*; y también «con»: *z uszkami*. *Do* es «a», hacia: *do Madrytu*. La palabra de detrás cambia: *Madryt* → *w Madrycie*, *z Madrytu*, *do Madrytu*.',
      filas: [
        ['Mieszkam w Madrycie.', 'Vivo en Madrid.'],
        ['Jestem z Hiszpanii. / Jestem z Madrytu.', 'Soy de España. / Soy de Madrid.'],
        ['Zapraszam do Madrytu!', '¡Os invito a Madrid!'],
        ['barszcz z uszkami', 'borsch con uszka (z: con)'],
        ['Pierwszy raz spędzam święta w Polsce.', 'Es la primera vez que paso la Navidad en Polonia.']
      ],
      ej: [
        { q: '«Soy de España»:', ops: ['Jestem z Hiszpanii.', 'Jestem w Hiszpanii.', 'Jestem do Hiszpanii.'], pl: true, nota: '*Z*: de dónde vienes. *W Hiszpanii* es «en España», estar allí.' },
        { q: '«Vivo en Madrid»:', ops: ['Mieszkam w Madrycie.', 'Mieszkam z Madrytu.', 'Mieszkam do Madrytu.'], pl: true, nota: '*W*: en, dentro. Fíjate en cómo cambia *Madryt*: *w Madrycie*.' },
        { q: '«¡Os invito a Madrid!»:', ops: ['Zapraszam do Madrytu!', 'Zapraszam w Madrycie!', 'Zapraszam z Madrytu!'], pl: true, nota: '*Do*: a, hacia un sitio.' },
        { q: 'En *pierogi z kapustą*, ¿qué es *z*?', ops: ['Con', 'De dónde', 'En', 'A'], nota: '*Z* también es «con»: *z kapustą i grzybami*, con col y setas. En español decimos «de».' },
        { q: '¿Qué te preguntan?', show: 'Skąd jesteś?', ops: ['¿De dónde eres?', '¿Dónde vives?', '¿Dónde estás?'], nota: '*Skąd*, de dónde: se contesta con *z*. *Gdzie* (dónde) va con *w*: *Gdzie mieszkasz? W Madrycie.*' }
      ]
    },
    {
      id: 'pros', dia: 8, titulo: 'Pros-, pras-: pedir',
      idea: '*Pros-* o *pras-* es «pedir». *Proszę*: (te) pido, por favor. Con *po-*, *poproszę*: «pediré», quisiera. Con *prze-*, *przepraszam*: pido perdón. Con *za-*, *zapraszam*: pido que vengas, invito; y *zaproszenie*, la invitación.',
      filas: [
        ['Prosz·ę.', 'Por favor; de nada; tome.'],
        ['Po·prosz·ę szklankę wody.', 'Un vaso de agua, por favor.'],
        ['Prze·prasz·am.', 'Perdón; disculpe.'],
        ['Dziękuję za za·prosz·enie.', 'Gracias por la invitación.'],
        ['Za·prasz·am do Madrytu!', '¡Os invito a Madrid!']
      ],
      ej: [
        { q: '¿Qué raíz comparten *proszę*, *przepraszam* y *zapraszam*?', ops: ['Pedir', 'Invitar', 'Perdonar', 'Agradecer'], nota: '*Pros-*, *pras-*: pedir. Perdón es «pido perdón»; invitar, «pido que vengas».' },
        { q: 'Para pedir algo en la mesa:', ops: ['Poproszę…', 'Przepraszam…', 'Zapraszam…'], pl: true, nota: '*Poproszę*: quisiera. *Przepraszam* es perdón; *zapraszam*, os invito.' },
        { q: '¿Qué es *zaproszenie*?', show: 'Dziękuję za zaproszenie.', ops: ['La invitación', 'El perdón', 'El favor', 'La petición'], nota: '*Za-* + *pros-* (pedir) + *-enie* (como «-ción»): la invitación. *Zapraszam*: invito.' }
      ]
    },
    {
      id: 'za-dla', dia: 8, titulo: 'Za, «por», y dla, «para»',
      idea: '*Za* es «por» al dar las gracias y al brindar: *dziękuję za…*, *za rodzinę!* Con tiempo es «dentro de»: *za rok*. Y *dla* es «para»: *to dla Pani*, es para usted.',
      filas: [
        ['Dziękuję za zaproszenie. / Dziękuję za wszystko.', 'Gracias por la invitación. / Gracias por todo.'],
        ['Za rodzinę!', '¡Por la familia!'],
        ['Żebyśmy za rok znowu byli razem!', '¡Que dentro de un año («el año que viene») volvamos a estar juntos!'],
        ['Proszę, to dla Pani.', 'Tome, es para usted.']
      ],
      ej: [
        { q: '«Gracias por el regalo»:', ops: ['Dziękuję za prezent!', 'Dziękuję dla prezent!', 'Dziękuję na prezent!'], pl: true, nota: 'Lo que agradeces va con *za*.' },
        { q: 'Brindando, «¡por la familia!»:', ops: ['Za rodzinę!', 'Dla rodziny!', 'Na rodzinę!'], pl: true, nota: 'Se brinda «por» algo con *za*. *Dla rodziny* es «para la familia».' },
        { q: '«Es para usted» (a la madre):', ops: ['To dla Pani.', 'To za Pani.', 'To z Pani.'], pl: true, nota: '*Dla*: para. *To dla ciebie*: es para ti.' }
      ]
    },
    {
      id: 'deseos', dia: 15, titulo: 'Los deseos van con «de»',
      idea: 'Al desear algo, en polaco se desea «de»: *życzę zdrowia*, «te deseo de salud». Por eso cambian los finales: *zdrowie* → *zdrowia*, *szczęście* → *szczęścia*, *wszystko* → *wszystkiego*. Aunque no se diga *życzę* (deseo), está ahí: *Wesołych Świąt!* es «(te deseo) alegres fiestas».',
      filas: [
        ['Życzę ci wszystk·iego naj·lepsz·ego.', 'Te deseo todo lo mejor.'],
        ['Zdrowi·a, szczęści·a, po·myśl·ności!', '¡Salud, felicidad y prosperidad!'],
        ['Wesoł·ych Świąt!', '¡Feliz Navidad! (de wesołe święta, alegres fiestas)'],
        ['Dużo zdrowi·a!', '¡Mucha salud!'],
        ['Smaczn·ego!', '¡Que aproveche! (de smaczny, sabroso)']
      ],
      ej: [
        { q: '¿Por qué *zdrowia* y no *zdrowie*?', show: 'Życzę Pani zdrowia i szczęścia.', ops: ['Lo que deseas va en la forma de «de»', 'Porque es plural', 'Porque es pasado', 'Porque es de usted'], nota: '*Życzę* (deseo) + la forma de «de»: *zdrowia*, *szczęścia*.' },
        { q: 'En *Wszystkiego najlepszego!*, ¿qué palabra se calla?', ops: ['Życzę (deseo)', 'Jest (es)', 'Mam (tengo)', 'Dziękuję (gracias)'], nota: '«(Życzę) wszystkiego najlepszego»: te deseo de todo lo mejor. Igual en *Wesołych Świąt!* y *Smacznego!*' },
        { q: '«¡Mucha salud!»:', ops: ['Dużo zdrowia!', 'Dużo zdrowie!'], pl: true, nota: 'Detrás de *dużo* (mucho) también va la forma de «de»: *zdrowia*.' },
        { q: '*Naj-* en *najlepszego* es…', ops: ['El más', 'No', 'Muy poco', 'Otra vez'], nota: '*Lepszy*, mejor; *najlepszy*, el mejor: «de todo lo mejor».' }
      ]
    },
    {
      id: 'delante', dia: 9, titulo: 'Lo que va delante: prze-, naj-, wy-, na-, roz-',
      idea: 'Muchas palabras son una raíz con algo delante, como en español (hacer, deshacer). Si reconoces la raíz, ya sabes de qué va. *Prze-* refuerza (*przepyszne*, buenísimo); *naj-* es «el más» (*najlepszy*); *wy-*, «fuera» (*na wynos*, para llevar); *na-*, hasta llenar (*najeść się*); *roz-*, «des-» (*rozbierz się*, quítate el abrigo).',
      filas: [
        ['pyszne → prze·pyszne', 'riquísimo → ¡buenísimo!'],
        ['lepszy → naj·lepszy', 'mejor → el mejor'],
        ['na wy·nos', 'para llevar (wy-: fuera; nos: llevar)'],
        ['Już się na·jadłem.', 'Ya he comido bastante (na-: hasta llenar).'],
        ['Roz·bierz się!', '¡Quítate el abrigo! (roz-: des-)']
      ],
      ej: [
        { q: '¿Qué añade *prze-* a *pyszne*?', show: 'Przepyszne!', ops: ['Más: ¡buenísimo!', 'Lo contrario: malo', 'Menos: un poco rico'], nota: '*Prze-* refuerza: *pyszne* (riquísimo) → *przepyszne*.' },
        { q: '*Na wynos*: si *wy-* es «fuera» y *nos*, «llevar», ¿qué es?', ops: ['Para llevar', 'Para tomar aquí', 'Para compartir'], nota: '«Para llevar fuera». *Na miejscu* es «para tomar aquí».' },
        { q: 'Llegas a su casa y te dicen esto. ¿Qué quieren?', show: 'Rozbierz się!', ops: ['Que te quites el abrigo', 'Que te sientes', 'Que te quites los zapatos', 'Que te sirvas'], nota: '*Roz-* es «des-»: «desvístete», quítate el abrigo. Los zapatos son *zdjąć buty*.' }
      ]
    },
    {
      id: 'pequenas', dia: 3, titulo: 'Mi, ci, się, Pani: las palabras pequeñas',
      idea: '*Mi* es «me» (a mí); *ci*, «te» (a ti); *się*, «se». Van pegadas al verbo. Ojo: *mi* no es el «mi» de «mi casa» (*mój dom*). *Pani* (a una señora) y *Pan* (a un señor) son «usted», con el verbo como con «ella» o «él», y cambian: *Panią*, *Panu*. Delante de otra palabra van las preposiciones (*w*, *z*, *do*, *za*, *dla*), y le cambian el final.',
      filas: [
        ['Miło mi.', 'Encantado («me es grato»).'],
        ['Podaj mi, proszę, sól.', 'Pásame la sal, por favor.'],
        ['Nałożyć ci jeszcze?', '¿Te sirvo más?'],
        ['Jak się masz?', '¿Qué tal estás? («¿cómo te tienes?»)'],
        ['Proszę, to dla Pani. / Życzę Panu zdrowia.', 'Tome, es para usted (a ella). / Le deseo salud (a él).']
      ],
      ej: [
        { q: '¿Qué es *mi* aquí?', show: 'Podaj mi, proszę, sól.', ops: ['Me (a mí)', 'Mi (de mí)', 'Yo', 'La'], nota: '*Mi*: me, a mí. El «mi» de «mi novia» es *moja*: *moja dziewczyna*.' },
        { q: '¿A quién sirven más?', show: 'Nałożyć ci jeszcze?', ops: ['A ti', 'A mí', 'A ella', 'A todos'], nota: '*Ci*: te, a ti.' },
        { q: 'A su madre, «le deseo salud»:', ops: ['Życzę Pani zdrowia.', 'Życzę Panu zdrowia.', 'Życzę ci zdrowia.'], pl: true, nota: '*Pani*: usted, a una señora. *Panu*, a un señor; *ci*, a ti.' },
        { q: '¿Qué tipo de palabra es *z* en *Jestem z Hiszpanii*?', ops: ['Una preposición: «de»', 'Una conjunción: «y»', 'Un verbo: «soy»'], nota: 'Las preposiciones (*w*, *z*, *do*, *na*, *za*, *dla*) van delante de otra palabra y le cambian el final: *Hiszpania* → *z Hiszpanii*.' }
      ]
    },
    {
      id: 'mente', dia: 13, titulo: '-o, -e, -ie: como nuestro «-mente»',
      idea: 'De un adjetivo sale un adverbio cambiando el final por *-o*, *-e* o *-ie*, como nuestro «-mente»: *długi* (largo) → *długo* (mucho rato); *dobry* (bueno) → *dobrze* (bien); *piękny* (bonito) → *pięknie*. Y *-iej* es «más»: *wolniej* (más despacio), *później* (más tarde).',
      filas: [
        ['dobry → dobrz·e', 'bueno → bien'],
        ['długi → dług·o', 'largo → mucho rato (jak długo?, ¿cuánto tiempo?)'],
        ['piękny → piękn·ie', 'bonito → qué bonito (Jak tu pięknie!)'],
        ['świetny → świetn·ie', 'estupendo → de maravilla'],
        ['wolno → woln·iej / późno → późn·iej', 'despacio → más despacio / tarde → más tarde']
      ],
      ej: [
        { q: '*Dobry* es «bueno». ¿«Bien»?', ops: ['dobrze', 'dobra', 'dobrego'], pl: true, nota: '*Dobrze, dziękuję*: bien, gracias. *Dobra* es «buena» (*dobra noc*).' },
        { q: '¿Qué añade *-iej* en *wolniej*?', show: 'Wolniej, proszę.', ops: ['Más', 'Menos', 'Muy', 'No'], nota: '*Wolno*, despacio; *wolniej*, más despacio. *Później*: más tarde.' },
        { q: '¿Qué es *pięknie* aquí?', show: 'Jak tu pięknie!', ops: ['Bonito (cómo está todo)', 'La belleza', 'Bonita (ella)'], nota: 'De *piękny* (bonito), con *-ie*: el adverbio. ¡Qué bonito está esto!' }
      ]
    },
    {
      id: 'ito', dia: 10, titulo: '-ek, -ka, -eczka: como nuestro «-ito»',
      idea: 'Como nuestro «-ito», el polaco hace las cosas pequeñas (y cariñosas) con *-ek*, *-ka*, *-eczka*. En la mesa se usa mucho: suena amable.',
      filas: [
        ['trochę → trosz·eczkę', 'un poco → un poquito (Tylko troszeczkę.)'],
        ['gwiazda → gwiazd·ka', 'estrella → estrellita (la primera, en Nochebuena)'],
        ['ucho → usz·ka', 'oreja → orejitas (los uszka del barszcz)'],
        ['kawał → kawał·ek', 'trozo → trocito'],
        ['łaźnia → łazien·ka', 'los baños → el cuarto de baño']
      ],
      ej: [
        { q: '¿Cuánto quieres?', show: 'Tylko troszeczkę.', ops: ['Solo un poquito', 'Mucho', 'Nada', 'Otro trozo'], nota: '*Trochę* (un poco) en pequeño: *troszeczkę*.' },
        { q: 'En Nochebuena esperan a la *pierwsza gwiazdka*. ¿Qué es?', ops: ['La primera estrella', 'La primera nieve', 'El primer plato', 'La primera vela'], nota: '*Gwiazda* (estrella) + *-ka*: la estrellita. Cuando sale, empieza la cena.' },
        { q: '*Barszcz z uszkami*: ¿qué son los *uszka*?', ops: ['«Orejitas»: raviolis pequeños', 'Setas', 'Patatas', 'Pan'], nota: 'De *ucho* (oreja): *uszka*, orejitas. Son raviolis de setas.' }
      ]
    },
    {
      id: 'latin', dia: 12, titulo: 'Palabras que ya sabes: vienen del latín',
      idea: 'Algunas palabras de la Nochebuena vienen del latín, como el español. Si buscas el parecido, se te quedan.',
      filas: [
        ['Wigilia', 'Nochebuena (del latín vigilia: la víspera, la vela)'],
        ['opłatek', 'la oblea (del latín oblata: la ofrenda)'],
        ['kolęda', 'el villancico (del latín calendae, como «calendario»)'],
        ['herbata', 'el té (del latín herba thea, «hierba de té»)'],
        ['prezent / kompot / problem', 'regalo («presente») / compota / problema']
      ],
      ej: [
        { q: '*Wigilia* viene del latín *vigilia*, la víspera. ¿Qué es?', ops: ['La cena de Nochebuena', 'El día de Navidad', 'Año Nuevo', 'Reyes'], nota: 'La víspera de Navidad: Nochebuena y su cena.' },
        { q: '¿Qué es un *prezent*?', ops: ['Un regalo', 'El presente (ahora)', 'Una presentación'], nota: 'Como el «presente» de «hacer un presente»: un regalo. *Prezenty*: regalos.' },
        { q: '*Herbata* viene del latín *herba thea*. ¿Qué es?', ops: ['El té', 'Las hierbas aromáticas', 'La ensalada'], nota: '«Hierba de té»: *herbata*. *Napijesz się herbaty?*: ¿te tomas un té?' }
      ]
    }
  ]
};
