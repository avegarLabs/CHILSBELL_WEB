import type { Clinic } from '../data/clinic';
import { allTreatments, currency } from '../data/treatments';

export function dentistJsonLd(clinic: Clinic): Record<string, unknown> {
  const ld: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Dentist',
    name: clinic.legalName,
    url: clinic.url,
    telephone: `+53${clinic.phones[0]}`,
    availableService: allTreatments().map((t) => ({
      '@type': 'MedicalProcedure',
      name: t.name,
      description: t.summary,
      ...(t.price !== null && {
        offers: { '@type': 'Offer', price: t.price, priceCurrency: currency },
      }),
    })),
  };

  if (clinic.address) {
    ld.address = {
      '@type': 'PostalAddress',
      streetAddress: clinic.address.street,
      addressLocality: clinic.address.locality,
      addressRegion: clinic.address.region,
      addressCountry: 'CU',
    };
  }

  if (clinic.hours.length > 0) {
    ld.openingHoursSpecification = clinic.hours.map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: h.schemaDays,
      opens: h.opens,
      closes: h.closes,
    }));
  }

  return ld;
}
