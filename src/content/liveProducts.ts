import { useSyncExternalStore } from 'react';

/*
  Boutique en vivo: sale de Connek (GET /api/connek/products), solo lo que el dueño marca para
  mostrar en la web. Sin productos (o si Connek no responde) la sección no aparece: aquí no hay
  lista de respaldo, para no enseñar artículos ni precios que el salón no vende.
*/

export interface Product {
  id: number;
  name: string;
  price: number | null;
  description: string | null;
  image: string | null;
  inStock: boolean;
}

const EMPTY: readonly Product[] = [];
let products = EMPTY;
let started = false;
const listeners = new Set<() => void>();

function load() {
  if (started) return;
  started = true;
  fetch('/api/connek/products')
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
    .then((j: { data?: Product[] }) => {
      const list = Array.isArray(j.data) ? j.data.filter((p) => p && p.name) : [];
      if (list.length) {
        products = list;
        listeners.forEach((l) => l());
      }
    })
    .catch(() => undefined);
}

function subscribe(l: () => void) {
  listeners.add(l);
  load();
  return () => { listeners.delete(l); };
}

export function useProducts(): readonly Product[] {
  return useSyncExternalStore(subscribe, () => products, () => EMPTY);
}

/** «25$» o «24,50$»: los céntimos, solo si los hay. */
export const productPrice = (price: number) =>
  `${Number.isInteger(price) ? price : price.toFixed(2).replace('.', ',')}$`;
