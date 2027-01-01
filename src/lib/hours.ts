// Horario del salón en tramos, tal como lo da Connek. Sin React ni red: se prueba con
// `node --test server/hours.test.mjs`.

export type Span = readonly [string, string];
export interface Hours {
  /** monday … sunday → tramos abiertos; [] = cerrado. */
  week: Readonly<Record<string, readonly Span[]>>;
  /** Fechas con otro horario (feriados), "2026-12-25" → tramos. Mandan sobre la semana. */
  special: Readonly<Record<string, readonly Span[]>>;
}
export interface HoursRow { days: string; time: string; closed: boolean; today: boolean }

const WEEK = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const NAMES = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const NBSP = '\u00a0';
/** Con cuántos días de adelanto se anuncia una fecha especial. */
const SPECIAL_AHEAD_DAYS = 14;

const cap = (t: string) => t[0].toUpperCase() + t.slice(1);
const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const hour = (t: string) => `${Number(t.slice(0, 2))}${NBSP}h${t.slice(3, 5) === '00' ? '' : `${NBSP}${t.slice(3, 5)}`}`;
export const text = (spans: readonly Span[]) => spans.map(([a, b]) => `${hour(a)} – ${hour(b)}`).join(', ') || 'Fermé';
/** Índice en WEEK (lunes = 0). */
const weekday = (d: Date) => (d.getDay() + 6) % 7;
const plus = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const isoDate = (d: Date) =>
  [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');

/** Tramos de una fecha: la especial si la hay; si no, los de su día de la semana. */
export function spansOn(h: Hours, d: Date): readonly Span[] {
  return h.special[isoDate(d)] ?? h.week[WEEK[weekday(d)]] ?? [];
}

/** Lo que queda abierto de una fecha: hoy, sin los tramos que ya cerraron. */
export function spansLeft(h: Hours, d: Date, now: Date): readonly Span[] {
  const spans = spansOn(h, d);
  if (isoDate(d) !== isoDate(now)) return spans;
  const at = now.getHours() * 60 + now.getMinutes();
  return spans.filter(([a, b]) => minutes(b) <= minutes(a) || at < minutes(b));
}

/** La semana, con los días seguidos de igual horario juntos ("Lundi — Mercredi"). */
export function weekRows(h: Hours, now: Date): HoursRow[] {
  const rows: Array<HoursRow & { from: number; to: number }> = [];
  WEEK.forEach((day, i) => {
    const spans = h.week[day] ?? [];
    const time = text(spans);
    const last = rows[rows.length - 1];
    if (last && last.time === time) last.to = i;
    else rows.push({ days: '', time, closed: !spans.length, today: false, from: i, to: i });
  });
  const special = isoDate(now) in h.special;
  return rows.map(({ from, to, time, closed }) => ({
    days: from === to ? cap(NAMES[from]) : `${cap(NAMES[from])} — ${cap(NAMES[to])}`,
    time,
    closed,
    today: !special && weekday(now) >= from && weekday(now) <= to,
  }));
}

/** Las fechas especiales de hoy a dos semanas ("Vendredi 1 janvier · Fermé"). */
export function specialRows(h: Hours, now: Date): HoursRow[] {
  const today = isoDate(now);
  const until = isoDate(plus(now, SPECIAL_AHEAD_DAYS));
  return Object.keys(h.special).filter((d) => d >= today && d <= until).sort().map((d) => ({
    days: cap(new Date(`${d}T12:00:00`).toLocaleDateString('fr-CA', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/ 1 /, ' 1er ')),
    time: text(h.special[d]),
    closed: !h.special[d].length,
    today: d === today,
  }));
}

/** "Ouvert · jusqu’à 19 h" / "Fermé · ouvre demain à 11 h", con la hora de Montreal en `now`. */
export function openStatus(h: Hours, now: Date): { open: boolean; label: string } {
  const at = now.getHours() * 60 + now.getMinutes();
  const today = spansOn(h, now);
  // Un tramo que cierra después de medianoche sigue abierto de madrugada.
  const overnight = spansOn(h, plus(now, -1)).find(([a, b]) => minutes(b) <= minutes(a) && at < minutes(b));
  const current = overnight ?? today.find(([a, b]) => at >= minutes(a) && (at < minutes(b) || minutes(b) <= minutes(a)));
  if (current) return { open: true, label: `Ouvert · jusqu’à ${hour(current[1])}` };
  for (let k = 0; k <= 7; k += 1) {
    const d = plus(now, k);
    const next = spansOn(h, d).find(([a]) => k > 0 || minutes(a) > at);
    if (next) {
      const when = k === 0 ? 'aujourd’hui' : k === 1 ? 'demain' : NAMES[weekday(d)];
      return { open: false, label: `Fermé · ouvre ${when} à ${hour(next[0])}` };
    }
  }
  return { open: false, label: 'Fermé' };
}

/** Horas de reserva de referencia (cada hora en punto que quepa entera) para una fecha. */
export function hourlyTimes(h: Hours, d: Date): string[] {
  const out: string[] = [];
  for (const [a, b] of spansOn(h, d)) {
    const end = minutes(b) <= minutes(a) ? 24 * 60 : minutes(b);
    for (let m = Math.ceil(minutes(a) / 60) * 60; m + 60 <= end; m += 60) out.push(`${String(m / 60).padStart(2, '0')}:00`);
  }
  return out;
}
