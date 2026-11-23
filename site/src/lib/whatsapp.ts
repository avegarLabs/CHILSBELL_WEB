export interface BookingRequest {
  name: string;
  treatment: string;
  preferredDate?: string;
  note?: string;
}

const DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MONTHS = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

export function formatDateEs(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  // Date.UTC evita que la zona horaria del navegador mueva el día.
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `${DAYS[weekday]} ${d} de ${MONTHS[m - 1]}`;
}

export function buildBookingMessage(req: BookingRequest): string {
  const lines = [`Hola, soy ${req.name.trim()}. Quisiera pedir cita para: ${req.treatment}.`];
  if (req.preferredDate) lines.push(`Me vendría bien el ${formatDateEs(req.preferredDate)}.`);
  const note = req.note?.trim();
  if (note) lines.push(`Nota: ${note}`);
  return lines.join('\n');
}

export function whatsappUrl(phone: string, message?: string): string {
  const base = `https://wa.me/${phone}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export const treatmentMessage = (treatment: string): string =>
  `Hola, quisiera pedir cita para: ${treatment}.`;
