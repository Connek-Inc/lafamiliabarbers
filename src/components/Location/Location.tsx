import { address, links, mapsEmbed, mapsLink, whatsappHref } from '../../content/site';
import { useHours, useMontrealNow } from '../../content/liveHours';
import { specialRows, weekRows } from '../../lib/hours';

export function Location({ onBook }: { onBook: () => void }) {
  const live = useHours();
  const now = useMontrealNow();
  const wa = whatsappHref('Bonjour La Familia, j’aimerais prendre rendez-vous.');

  return (
    <section className="location" id="nous-trouver" aria-labelledby="location-title">
      <div className="wrap location-grid">
        <div className="location-info">
          <p className="kicker" data-reveal="">Nous trouver</p>
          <h2 className="title" id="location-title" data-reveal="">
            On se retrouve <em>à Montréal.</em>
          </h2>

          <address className="location-address" data-reveal="">
            {address.street}
            <br />
            {address.city}
          </address>

          <div className="location-hours" data-reveal="">
            <p className="location-label">Heures d’ouverture</p>
            <dl>
              {[...weekRows(live, now), ...specialRows(live, now)].map((h) => (
                <div key={h.days} className={`${h.today ? 'is-today' : ''}${h.closed ? ' is-closed' : ''}`.trim() || undefined}>
                  <dt>
                    {h.days}
                    {h.today && <span className="location-today">Aujourd’hui</span>}
                  </dt>
                  <dd>{h.time}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="location-actions" data-reveal="">
            <button type="button" className="btn btn--red" onClick={onBook} data-magnetic="">Réserver maintenant</button>
            <a className="btn btn--line" href={mapsLink} target="_blank" rel="noreferrer">Obtenir l’itinéraire</a>
            {wa && (
              <a className="underline-link" href={wa} target="_blank" rel="noreferrer">WhatsApp</a>
            )}
          </div>
        </div>

        <div className="location-map" data-reveal="wipe">
          <iframe
            title={`Carte — ${address.mapsQuery}`}
            src={mapsEmbed}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          {links.googleReview && (
            <a className="location-review" href={links.googleReview} target="_blank" rel="noreferrer">
              Laisser un avis Google
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
