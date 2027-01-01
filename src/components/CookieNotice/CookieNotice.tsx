import { useEffect, useState } from 'react';
import { readChoice, saveChoice, startAds, type Choice } from '../../lib/consent';

/** El pie lo vuelve a abrir, para poder cambiar de idea. */
export const COOKIES_EVENT = 'lafamilia:temoins';

export function CookieNotice() {
  const [open, setOpen] = useState(() => readChoice() === null);

  useEffect(() => {
    if (readChoice() === 'oui') startAds();
    const show = () => setOpen(true);
    window.addEventListener(COOKIES_EVENT, show);
    return () => window.removeEventListener(COOKIES_EVENT, show);
  }, []);

  if (!open) return null;
  const choose = (choice: Choice) => {
    setOpen(false);
    saveChoice(choice);
  };

  return (
    <section className="cookies theme-dark" aria-label="Témoins (cookies)">
      <p>
        Acceptez-vous les témoins (cookies) de Google Ads&nbsp;? Ils nous aident à mesurer nos
        publicités. Rien n’est activé sans votre accord.
      </p>
      <div className="cookies-actions">
        <button type="button" className="btn btn--line" onClick={() => choose('non')}>Refuser</button>
        <button type="button" className="btn btn--line" onClick={() => choose('oui')}>Accepter</button>
      </div>
    </section>
  );
}
