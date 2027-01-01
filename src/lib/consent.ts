/**
 * Etiqueta de Google Ads, sólo con permiso: hasta que la persona acepta no se
 * descarga nada de Google ni se guarda ninguna cookie suya.
 */
const ADS_ID = 'AW-17668543543';
const KEY = 'lafamilia-temoins';
export type Choice = 'oui' | 'non';

type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window { dataLayer?: unknown[]; gtag?: Gtag }
}

export function readChoice(): Choice | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'oui' || v === 'non' ? v : null;
  } catch {
    return null;
  }
}

/** La etiqueta tal como la da Google, una sola vez por página. */
export function startAds() {
  if (window.gtag) return;
  const layer = (window.dataLayer = window.dataLayer || []);
  // `arguments` y no un arreglo: es lo que gtag.js sabe leer.
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    layer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', ADS_ID);
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${ADS_ID}`;
  document.head.append(s);
}

export function saveChoice(choice: Choice) {
  try {
    localStorage.setItem(KEY, choice);
  } catch {
    /* Navegación privada: vale para esta visita. */
  }
  if (choice === 'oui') return startAds();
  if (!window.gtag) return;
  // Cambió de idea: fuera las cookies de Google Ads, y la página sin etiqueta.
  const host = location.hostname.replace(/^www\./, '');
  document.cookie.split(';').forEach((c) => {
    const name = c.split('=')[0].trim();
    if (!/^_g(cl|a|ac)/.test(name)) return;
    for (const domain of ['', `; domain=.${host}`]) {
      document.cookie = `${name}=; max-age=0; path=/${domain}`;
    }
  });
  location.reload();
}
