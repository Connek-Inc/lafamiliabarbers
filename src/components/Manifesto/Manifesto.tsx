import { Fragment, type CSSProperties } from 'react';

// Párrafo de la portada del export (con "La Familia" en lugar de "Punta Cana Barbier"). Las
// palabras entre * van en rojo. Se encienden una a una al hacer scroll (--p, src/lib/motion.ts).
const TEXT =
  'Une coupe précise, une attention personnalisée et une expérience pensée dans les moindres détails. Chez *La* *Familia,* chaque visite combine savoir-faire professionnel, élégance urbaine et bonne ambiance.';
const WORDS = TEXT.split(' ');

// Textos del export del cliente ("Pourquoi nous — Le détail fait la différence").
const VALUES = [
  { name: 'Professionnalisme', text: 'Des barbiers formés aux techniques classiques et modernes, exigeants sur chaque détail.' },
  { name: 'Attention personnalisée', text: 'Chaque coupe commence par une vraie conversation sur ce que vous voulez.' },
  { name: 'Rapidité & efficacité', text: 'Un service précis, sans jamais sacrifier la qualité.' },
  { name: 'Ambiance urbaine', text: 'Un salon pensé comme un lieu de vie, pas seulement un rendez-vous.' },
  { name: 'Produits premium', text: 'Des soins et produits capillaires haut de gamme, sélectionnés avec soin.' },
];

// Foto REAL del local. Basta con dejar `salon-800.webp` y `salon-1600.webp` en assets/photos: sin
// ellas no hay foto (las de interior y sillón que ya hay son de ambiente, no de este salón).
const SALON = import.meta.glob<string>('../../assets/photos/salon-*.webp', { eager: true, query: '?url', import: 'default' });
const salonLg = SALON['../../assets/photos/salon-1600.webp'];
const salonSm = SALON['../../assets/photos/salon-800.webp'] ?? salonLg;

export function Manifesto() {
  return (
    <section className="manifesto" id="manifeste" aria-labelledby="manifesto-title">
      <div className="wrap manifesto-grid">
        <div className="manifesto-copy">
          <p className="kicker" data-reveal="">Le salon</p>
          <p className="manifesto-text" data-parallax="" style={{ '--wn': WORDS.length } as CSSProperties}>
            <span className="sr-only">{TEXT.replace(/\*/g, '')}</span>
            <span aria-hidden="true">
              {WORDS.map((w, i) => (
                <Fragment key={i}>
                  {i > 0 && ' '}
                  <span className={`mw${w.startsWith('*') ? ' is-em' : ''}`} style={{ '--wi': i } as CSSProperties}>
                    {w.replace(/\*/g, '')}
                  </span>
                </Fragment>
              ))}
            </span>
          </p>

          {salonLg && (
            <figure className="manifesto-media" data-reveal="wipe">
              <img
                src={salonLg}
                srcSet={`${salonSm} 800w, ${salonLg} 1600w`}
                sizes="(max-width: 1488px) 92vw, 1360px"
                alt="L’intérieur du salon La Familia, boulevard Saint-Laurent à Montréal"
                loading="lazy"
                decoding="async"
              />
            </figure>
          )}

          <h2 className="title manifesto-title" id="manifesto-title" data-reveal="">
            Le détail fait <em>la différence.</em>
          </h2>

          <ol className="values">
            {VALUES.map((v, i) => (
              <li key={v.name} className="value" data-reveal="" style={{ '--delay': `${i * 70}ms` } as CSSProperties}>
                <span className="value-num">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="value-name">{v.name}</h3>
                <p className="value-text">{v.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
