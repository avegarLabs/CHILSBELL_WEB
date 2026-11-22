export interface Treatment {
  id: string;
  name: string;
  summary: string;
  detail: string;
}

export interface TreatmentFamily {
  id: string;
  name: string;
  intro: string;
  treatments: Treatment[];
}

export const families: TreatmentFamily[] = [
  {
    id: 'prevencion',
    name: 'Cuidado y prevención',
    intro: 'Lo que mantiene sanos tus dientes y evita tratamientos mayores.',
    treatments: [
      {
        id: 'limpieza',
        name: 'Limpieza profunda con pulido',
        summary: 'Quitamos sarro y placa con ultrasonido y pulimos la superficie.',
        detail:
          'Recomendada cada 6 meses. Elimina el sarro que el cepillo no alcanza, reduce el sangrado de encías y deja los dientes lisos, lo que retrasa que la placa vuelva a acumularse.',
      },
      {
        id: 'resina',
        name: 'Restauraciones con resina',
        summary: 'Reparamos caries y fracturas con resina del color de tu diente.',
        detail:
          'Retiramos la parte dañada y reconstruimos el diente con resina compuesta. También sustituimos empastes oscuros antiguos por resina del tono natural.',
      },
    ],
  },
  {
    id: 'estetica',
    name: 'Estética de la sonrisa',
    intro: 'Color, forma y armonía, siempre después de comprobar que la boca está sana.',
    treatments: [
      {
        id: 'blanqueamiento',
        name: 'Blanqueamiento profesional',
        summary: 'Aclaramos el tono de los dientes de forma controlada.',
        detail:
          'Antes de blanquear revisamos caries y encías. Usamos protección para las encías y ajustamos la concentración para reducir la sensibilidad.',
      },
      {
        id: 'recromia',
        name: 'Recromía',
        summary: 'Corregimos manchas internas del esmalte que el blanqueamiento no quita.',
        detail:
          'Indicada para manchas por medicamentos, flúor en exceso o golpes. Valoramos el origen de la mancha para elegir la técnica adecuada.',
      },
      {
        id: 'carillas',
        name: 'Carillas estéticas',
        summary: 'Láminas finas que corrigen forma, color y pequeñas separaciones.',
        detail:
          'Diseñamos contigo la forma de la sonrisa antes de empezar. Pueden ser de resina (una sesión) o de cerámica, según el caso.',
      },
    ],
  },
  {
    id: 'especializados',
    name: 'Tratamientos especializados',
    intro: 'Para salvar dientes, alinearlos o retirarlos cuando no hay otra opción.',
    treatments: [
      {
        id: 'endodoncia',
        name: 'Endodoncia (TPR)',
        summary: 'Tratamiento pulporradicular para conservar un diente infectado.',
        detail:
          'Limpiamos y sellamos los conductos del diente con instrumental rotatorio. Se hace con anestesia local y permite conservar la pieza natural.',
      },
      {
        id: 'ortodoncia',
        name: 'Ortodoncia',
        summary: 'Alineamos dientes y corregimos la mordida.',
        detail:
          'Tras un estudio de la mordida te proponemos el tipo de aparato, la duración estimada y la frecuencia de las revisiones.',
      },
      {
        id: 'extracciones',
        name: 'Extracciones',
        summary: 'Retiramos piezas que no se pueden conservar, incluidas muelas del juicio.',
        detail:
          'Con anestesia local y técnica cuidadosa. Te damos por escrito las indicaciones para las primeras 48 horas.',
      },
    ],
  },
];

export const allTreatments = (): Treatment[] => families.flatMap((f) => f.treatments);
