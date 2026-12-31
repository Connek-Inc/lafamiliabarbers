import { useEffect, useState, useSyncExternalStore } from 'react';
import { montrealNow, FALLBACK_HOURS } from './site';
import type { Hours } from '../lib/hours';

/*
  Horario en vivo: sale de Connek (GET /api/connek/hours), feriados incluidos, tal como el dueño lo
  tiene en la app. El de site.ts solo se ve si Connek no responde.
*/

let hours: Hours = FALLBACK_HOURS;
let started = false;
const listeners = new Set<() => void>();

function load() {
  if (started) return;
  started = true;
  fetch('/api/connek/hours')
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
    .then((j: { data?: Partial<Hours> }) => {
      if (!j.data?.week) return;
      hours = { week: j.data.week, special: j.data.special ?? {} };
      listeners.forEach((l) => l());
    })
    .catch(() => undefined);
}

function subscribe(l: () => void) {
  listeners.add(l);
  load();
  return () => { listeners.delete(l); };
}

export function useHours(): Hours {
  return useSyncExternalStore(subscribe, () => hours, () => FALLBACK_HOURS);
}

/** Hora de Montreal, refrescada cada minuto. */
export function useMontrealNow(): Date {
  const [now, setNow] = useState(montrealNow);
  useEffect(() => {
    const t = window.setInterval(() => setNow(montrealNow()), 60_000);
    return () => window.clearInterval(t);
  }, []);
  return now;
}
