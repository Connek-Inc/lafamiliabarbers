// node --test server/hours.test.mjs   (Node 22.18+: lee el .ts tal cual)
import test from "node:test";
import assert from "node:assert/strict";
import { hourlyTimes, openStatus, specialRows, spansLeft, spansOn, weekRows } from "../src/lib/hours.ts";

const de = (a, b) => [[a, b]];
const h = {
  week: { monday: de("11:00", "19:00"), tuesday: de("11:00", "19:00"), wednesday: de("11:00", "19:00"),
    thursday: de("11:00", "20:00"), friday: de("11:00", "20:00"), saturday: de("11:00", "20:00"), sunday: de("11:00", "19:00") },
  special: { "2027-01-01": [], "2027-01-06": de("12:00", "16:30"), "2027-06-24": [] },
};
const plano = (t) => t.replaceAll("\u00a0", " ");
const estado = (...f) => { const s = openStatus(h, new Date(...f)); return [s.open, plano(s.label)]; };

test("los días seguidos con el mismo horario van juntos", () => {
  const filas = weekRows(h, new Date(2026, 11, 30, 12));
  assert.deepEqual(filas.map((f) => [f.days, plano(f.time), f.today]), [
    ["Lundi — Mercredi", "11 h – 19 h", true], ["Jeudi — Samedi", "11 h – 20 h", false], ["Dimanche", "11 h – 19 h", false],
  ]);
});

test("las fechas especiales cercanas se anuncian y mandan sobre la semana", () => {
  const ahora = new Date(2027, 0, 1, 12);
  assert.deepEqual(specialRows(h, ahora).map((f) => [plano(f.days), plano(f.time), f.closed, f.today]), [
    ["Vendredi 1er janvier", "Fermé", true, true], ["Mercredi 6 janvier", "12 h – 16 h 30", false, false],
  ]);
  assert.ok(weekRows(h, ahora).every((f) => !f.today));
  assert.deepEqual(spansOn(h, ahora), []);
  assert.deepEqual(hourlyTimes(h, ahora), []);
  assert.deepEqual(hourlyTimes(h, new Date(2027, 0, 6)), ["12:00", "13:00", "14:00", "15:00"]);
});

test("abierto o cerrado, contando feriados", () => {
  assert.deepEqual(estado(2026, 11, 30, 10, 59), [false, "Fermé · ouvre aujourd’hui à 11 h"]);
  assert.deepEqual(estado(2026, 11, 30, 11, 0), [true, "Ouvert · jusqu’à 19 h"]);
  assert.deepEqual(estado(2026, 11, 30, 19, 0), [false, "Fermé · ouvre demain à 11 h"]);
  assert.deepEqual(estado(2026, 11, 31, 21, 0), [false, "Fermé · ouvre samedi à 11 h"]);
  assert.deepEqual(estado(2027, 0, 1, 15, 0), [false, "Fermé · ouvre demain à 11 h"]);
});

test("sin cita: hoy solo mientras siga abierto; un feriado, no", () => {
  const hoy = new Date(2026, 11, 30, 12);
  assert.equal(spansLeft(h, hoy, new Date(2026, 11, 30, 18, 59)).length, 1);
  assert.equal(spansLeft(h, hoy, new Date(2026, 11, 30, 19, 0)).length, 0);
  assert.equal(spansLeft(h, new Date(2027, 0, 4), hoy).length, 1);
  assert.equal(spansLeft(h, new Date(2027, 0, 1), hoy).length, 0);
});

test("descansos y cierres después de medianoche", () => {
  const n = { week: { friday: [["10:00", "13:00"], ["14:00", "19:00"]], saturday: de("18:00", "02:00") }, special: {} };
  assert.equal(plano(openStatus(n, new Date(2027, 0, 8, 13, 30)).label), "Fermé · ouvre aujourd’hui à 14 h");
  assert.equal(plano(openStatus(n, new Date(2027, 0, 10, 1, 0)).label), "Ouvert · jusqu’à 2 h");
  assert.equal(openStatus(n, new Date(2027, 0, 10, 2, 0)).open, false);
  assert.equal(openStatus({ week: {}, special: {} }, new Date(2027, 0, 10)).label, "Fermé");
});
