import { describe, it, expect } from 'vitest';
import { buildBookingMessage, formatDateEs, treatmentMessage, whatsappUrl } from '../../src/lib/whatsapp';

describe('formatDateEs', () => {
  it('convierte ISO a fecha legible sin desfase de zona horaria', () => {
    expect(formatDateEs('2026-12-03')).toBe('jueves 3 de diciembre');
  });
});

describe('buildBookingMessage', () => {
  it('incluye nombre y tratamiento', () => {
    const msg = buildBookingMessage({ name: 'Camila', treatment: 'Blanqueamiento profesional' });
    expect(msg).toBe(
      'Hola, soy Camila. Quisiera pedir cita para: Blanqueamiento profesional.',
    );
  });

  it('añade fecha y nota cuando existen, recortando espacios', () => {
    const msg = buildBookingMessage({
      name: '  Camila ',
      treatment: 'Limpieza profunda con pulido',
      preferredDate: '2026-12-03',
      note: ' Me sangran las encías ',
    });
    expect(msg).toBe(
      'Hola, soy Camila. Quisiera pedir cita para: Limpieza profunda con pulido.\n' +
        'Me vendría bien el jueves 3 de diciembre.\n' +
        'Nota: Me sangran las encías',
    );
  });
});

describe('whatsappUrl', () => {
  it('codifica el mensaje en el parámetro text', () => {
    expect(whatsappUrl('5354668207', 'Hola, ¿cita?')).toBe(
      'https://wa.me/5354668207?text=Hola%2C%20%C2%BFcita%3F',
    );
  });
  it('omite text si no hay mensaje', () => {
    expect(whatsappUrl('5354668207')).toBe('https://wa.me/5354668207');
  });
});

describe('treatmentMessage', () => {
  it('redacta un mensaje anónimo para un tratamiento', () => {
    expect(treatmentMessage('Ortodoncia')).toBe('Hola, quisiera pedir cita para: Ortodoncia.');
  });
});
