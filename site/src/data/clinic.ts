export interface Address {
  street: string;
  locality: string;
  region: string;
  reference: string;
  mapUrl: string;
}

export interface OpeningHours {
  days: string;
  schemaDays: string[];
  opens: string;
  closes: string;
}

export interface TeamMember {
  name: string;
  role: string;
}

export interface Clinic {
  name: string;
  legalName: string;
  tagline: string;
  phones: string[];
  whatsapp: string;
  address: Address | null;
  hours: OpeningHours[];
  team: TeamMember[];
  url: string;
}

// address, hours y team se rellenan con los datos que entregue la clínica
// (spec §7). Mientras estén vacíos, los componentes muestran la alternativa
// "escríbenos y te indicamos" en lugar de inventar datos.
export const clinic: Clinic = {
  name: 'CHILSBEL',
  legalName: 'Clínica estomatológica CHILSBEL',
  tagline: 'Cuidamos tu boca y tu sonrisa, con calma y explicándote cada paso.',
  phones: ['54668207', '54942985'],
  whatsapp: '5354668207',
  address: null,
  hours: [],
  team: [],
  url: 'https://chilsbel.pages.dev',
};
