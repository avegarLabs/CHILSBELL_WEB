import { describe, it, expect } from 'vitest';
import { dentistJsonLd } from '../../src/lib/schema';
import { clinic } from '../../src/data/clinic';

describe('dentistJsonLd', () => {
  it('describe la clínica como Dentist con teléfonos internacionales', () => {
    const ld = dentistJsonLd(clinic);
    expect(ld['@type']).toBe('Dentist');
    expect(ld.name).toBe('Clínica estomatológica CHILSBEL');
    expect(ld.telephone).toBe('+5354668207');
  });

  it('omite address y openingHours mientras no haya datos', () => {
    const ld = dentistJsonLd({ ...clinic, address: null, hours: [] });
    expect(ld).not.toHaveProperty('address');
    expect(ld).not.toHaveProperty('openingHoursSpecification');
  });

  it('incluye address y horario cuando existen', () => {
    const ld = dentistJsonLd({
      ...clinic,
      address: { street: 'Calle 1 #2', locality: 'La Habana', region: 'La Habana', reference: '', mapUrl: '' },
      hours: [{ days: 'Lunes a viernes', schemaDays: ['Monday'], opens: '08:00', closes: '17:00' }],
    });
    expect(ld.address).toMatchObject({ '@type': 'PostalAddress', addressCountry: 'CU' });
    expect(ld.openingHoursSpecification).toHaveLength(1);
  });

  it('lista los tratamientos como servicios', () => {
    const ld = dentistJsonLd(clinic) as { availableService: unknown[] };
    expect(ld.availableService).toHaveLength(14);
  });

  it('publica los precios en CUP y omite la oferta cuando no hay precio', () => {
    const services = (dentistJsonLd(clinic) as { availableService: Record<string, unknown>[] }).availableService;
    const byName = Object.fromEntries(services.map((s) => [s.name, s]));
    expect(byName['Consulta inicial y diagnóstico'].offers).toEqual({ '@type': 'Offer', price: 500, priceCurrency: 'CUP' });
    expect(byName['Ortodoncia']).not.toHaveProperty('offers');
  });
});
