'use strict';
const assert = require('node:assert/strict');
const O = require('../js/oido.js');
const dia = 20810;
assert.equal(O.banco.length, O.porPalabra.size);
for (const w of O.banco) {
  assert.equal(new Set(w.opciones).size, 3);
  assert.equal(w.escenas.length, 2);
  assert.notEqual(w.escenas[0][0], w.escenas[1][0]);
  for (const e of w.escenas) {
    assert.equal(e.length, 6);
    assert.ok(e[0].toLowerCase().includes(w.pl));
    assert.equal(new Set(e.slice(2, 5)).size, 3);
  }
}
function completar(d, s, acierto = true) {
  while (s.i < s.q.length) {
    assert.ok(s.i < 18);
    O.terminarPaso(d, s, acierto);
    s.i++;
  }
}
const datos = {}, s = O.ronda(datos, dia);
assert.equal(s.q.length, 9);
assert.equal(s.q[0].tipo, 'oido');
assert.equal(s.q[3].tipo, 'contexto');
assert.equal(s.q[6].tipo, 'voz');
completar(datos, s);
assert.equal(datos['samochód'].leer, undefined);
assert.equal(datos['samochód'].oido.dias, 1);
assert.ok(!O.ronda(datos, dia).palabras.includes('samochód'));
const manana = O.ronda(datos, dia + 1);
assert.equal(manana.q[0].tipo, 'contexto');
assert.equal(manana.q.find(x => x.tipo === 'contexto').v, 1);
completar(datos, manana);
assert.equal(datos['samochód'].contexto.dias, 2);
assert.equal(datos['samochód'].contexto.vence, dia + 4);
assert.equal(O.ronda(datos, dia + 4).q[0].tipo, 'voz');
const rep = {}, ayuda = O.ronda(rep, dia);
const pl = ayuda.q[0].pl;
O.anotar(rep, pl, 'oido', dia, false, false);
ayuda.q[0].leer = true;
O.terminarPaso(rep, ayuda, true);
O.terminarPaso(rep, ayuda, true);
assert.equal(ayuda.resultados.length, 1);
assert.equal(ayuda.q.length, 10);
assert.equal(rep[pl].leer.estado, 'bien');
assert.equal(rep[pl].oido.estado, 'repasar');
ayuda.i++;
O.terminarPaso(rep, ayuda, true, true);
ayuda.i++;
completar(rep, ayuda);
assert.equal(rep[pl].oido.estado, 'con ayuda');
assert.equal(rep[pl].oido.dias, 0);
assert.equal(rep[pl].oido.vence, dia + 1);
assert.equal(rep[ayuda.q[1].pl].oido.dias, 0);
assert.equal(rep[pl].contexto.dias, 1);
const todo = {};
for (let i = 0; i < Math.ceil(O.banco.length / 3); i++) completar(todo, O.ronda(todo, dia), false);
assert.equal(O.ronda(todo, dia).q.length, 0);
assert.ok(O.ronda(todo, dia + 1).q.length > 0);
console.log('Oído: contenido, reintentos, lectura, pistas y repaso en otro día OK');
