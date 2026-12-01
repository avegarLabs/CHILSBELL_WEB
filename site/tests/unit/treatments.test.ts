import { describe, it, expect } from 'vitest';
import { treatments, allTreatments, formatPrice, currency } from '../../src/data/treatments';

describe('treatments', () => {
  it('publica los servicios y precios de la lista de la clínica', () => {
    const prices = Object.fromEntries(treatments.map((t) => [t.id, t.price]));
    expect(prices).toEqual({
      urgencias: 1500,
      consulta: 500,
      resina: 5000,
      reconstruccion: 8000,
      limpieza: 4000,
      profilaxis: 2000,
      blanqueamiento: 15000,
      recromia: 15000,
      carilla: 5000,
      tpr: 10000,
      sellados: 1000,
      extraccion: 5000,
      ortodoncia: null,
      protesis: null,
    });
  });

  it('usa ids y nombres únicos (la lista impresa repite la resina)', () => {
    const ids = allTreatments().map((t) => t.id);
    const names = allTreatments().map((t) => t.name);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(names).size).toBe(names.length);
  });

  it('solo urgencias se marca como urgente', () => {
    expect(treatments.filter((t) => t.urgent).map((t) => t.id)).toEqual(['urgencias']);
  });

  it('expresa todos los precios en pesos cubanos', () => {
    expect(currency).toBe('CUP');
  });

  it('formatea los precios como en los afiches', () => {
    expect(formatPrice(500)).toBe('$500');
    expect(formatPrice(15000)).toBe('$15,000');
  });

  it('no contiene afirmaciones absolutas prohibidas por la spec', () => {
    const text = JSON.stringify(treatments).toLowerCase();
    for (const banned of ['100%', 'sin dolor', 'indoloro']) {
      expect(text).not.toContain(banned);
    }
  });
});
