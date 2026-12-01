export type ServiceIcon =
  | 'urgencia'
  | 'consulta'
  | 'resina'
  | 'reconstruccion'
  | 'limpieza'
  | 'blanqueamiento'
  | 'recromia'
  | 'carilla'
  | 'tpr'
  | 'sellado'
  | 'extraccion'
  | 'profilaxis'
  | 'ortodoncia'
  | 'protesis';

export interface Treatment {
  id: string;
  name: string;
  /** Aclaración corta que acompaña al nombre, p. ej. "3 sesiones". */
  note?: string;
  summary: string;
  /** Precio por tratamiento tal como figura en la lista de la clínica; null = se indica tras la valoración. */
  price: number | null;
  icon: ServiceIcon;
  urgent?: boolean;
}

// Servicios y precios de la lista oficial de la clínica (desings/Untitled1.jpg y
// Untitled3.jpg). Ortodoncia y prótesis aparecen en el catálogo (Untitled.jpg)
// pero no tienen precio publicado.
export const treatments: Treatment[] = [
  {
    id: 'urgencias',
    name: 'Urgencias (dolor)',
    summary: 'Atención inmediata para aliviar el dolor.',
    price: 1500,
    icon: 'urgencia',
    urgent: true,
  },
  {
    id: 'consulta',
    name: 'Consulta inicial y diagnóstico',
    summary: 'Evaluación completa y diagnóstico preciso.',
    price: 500,
    icon: 'consulta',
  },
  {
    id: 'resina',
    name: 'Restauración con resina',
    summary: 'Recupera la forma y función de tus dientes.',
    price: 5000,
    icon: 'resina',
  },
  {
    id: 'reconstruccion',
    name: 'Reconstrucción',
    summary: 'Restaura dientes dañados con mayor estructura.',
    price: 8000,
    icon: 'reconstruccion',
  },
  {
    id: 'limpieza',
    name: 'Limpieza profunda con pulido',
    summary: 'Elimina sarro y manchas, deja tus dientes brillantes.',
    price: 4000,
    icon: 'limpieza',
  },
  {
    id: 'profilaxis',
    name: 'Profilaxis (limpieza dental)',
    summary: 'Limpieza preventiva para una boca sana.',
    price: 2000,
    icon: 'profilaxis',
  },
  {
    id: 'blanqueamiento',
    name: 'Blanqueamiento',
    note: '3 sesiones',
    summary: 'Dientes más blancos y radiantes.',
    price: 15000,
    icon: 'blanqueamiento',
  },
  {
    id: 'recromia',
    name: 'Recromía',
    note: 'blanqueamiento de diente oscuro, 3 sesiones',
    summary: 'Aclara dientes oscuros y devuelve su color natural.',
    price: 15000,
    icon: 'recromia',
  },
  {
    id: 'carilla',
    name: 'Carilla estética',
    summary: 'Mejora la forma, color y alineación de tu sonrisa.',
    price: 5000,
    icon: 'carilla',
  },
  {
    id: 'tpr',
    name: 'TPR',
    note: 'tallado, pulido y remodelación',
    summary: 'Mejora la estética y función de tus dientes.',
    price: 10000,
    icon: 'tpr',
  },
  {
    id: 'sellados',
    name: 'Sellados con ionómero de vidrio',
    note: 'niños',
    summary: 'Protección efectiva contra caries en dientes infantiles.',
    price: 1000,
    icon: 'sellado',
  },
  {
    id: 'extraccion',
    name: 'Extracción simple',
    summary: 'Extracción segura y con mínimo dolor.',
    price: 5000,
    icon: 'extraccion',
  },
  {
    id: 'ortodoncia',
    name: 'Ortodoncia',
    summary: 'Alinea los dientes y corrige la mordida.',
    price: null,
    icon: 'ortodoncia',
  },
  {
    id: 'protesis',
    name: 'Prótesis',
    summary: 'Reponemos las piezas perdidas para volver a masticar y sonreír.',
    price: null,
    icon: 'protesis',
  },
];

export const allTreatments = (): Treatment[] => treatments;

/** Moneda de todos los precios publicados (ISO 4217). */
export const currency = 'CUP';

export const formatPrice = (price: number): string => `$${price.toLocaleString('en-US')}`;
