// Datos del negocio. Fuente: export del cliente (La-Familia-Barber-V2.zip, brand-spec.md) y el
// conector de Punta Cana Barbers (mismo salón). Lo marcado "por confirmar" no lo ha
// validado el salón todavía.

import type { Hours } from '../lib/hours';

export const BRAND = 'La Familia';
export const BRAND_FULL = 'La Familia — Salon de barbier';

export const address = {
  // Confirmada con la ficha de Google Maps del salón (2026-11-26).
  street: '3981 Boul. Saint-Laurent',
  city: 'Montréal (QC) H2W 1Y4',
  mapsQuery: 'La Familia Barbershop, 3981 Boulevard Saint-Laurent, Montréal, QC H2W 1Y4',
};

export const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address.mapsQuery)}`;
export const mapsEmbed = `https://www.google.com/maps?q=${encodeURIComponent(address.mapsQuery)}&hl=fr&z=16&output=embed`;

/**
 * Horario de respaldo: el que el salón tenía en Connek el 2026-12-30. El que manda se lee de
 * Connek (`liveHours.ts`); este solo se ve si Connek no responde.
 */
export const FALLBACK_HOURS: Hours = {
  week: {
    monday: [['11:00', '19:00']],
    tuesday: [['11:00', '19:00']],
    wednesday: [['11:00', '19:00']],
    thursday: [['11:00', '20:00']],
    friday: [['11:00', '20:00']],
    saturday: [['11:00', '20:00']],
    sunday: [['11:00', '19:00']],
  },
  special: {},
};

/**
 * Redes y contacto (Instagram: @lafamiliabarbershop, del flyer de precios). Lo que está vacío
 * no se muestra. WhatsApp: solo dígitos con indicativo (p. ej. 15145550100).
 */
export const links = {
  instagram: 'https://www.instagram.com/lafamiliabarbershop/',
  whatsapp: '',
  googleReview: '',
};

export const whatsappHref = (text: string) =>
  links.whatsapp ? `https://wa.me/${links.whatsapp}?text=${encodeURIComponent(text)}` : '';

/** Hora actual en Montreal (America/Toronto), sin depender de la zona del visitante. */
export function montrealNow(): Date {
  return new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Toronto' }));
}
