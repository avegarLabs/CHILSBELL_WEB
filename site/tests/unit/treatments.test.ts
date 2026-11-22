import { describe, it, expect } from 'vitest';
import { families, allTreatments } from '../../src/data/treatments';

describe('treatments', () => {
  it('agrupa los 8 tratamientos programables en 3 familias', () => {
    expect(families.map((f) => f.id)).toEqual(['prevencion', 'estetica', 'especializados']);
    expect(allTreatments()).toHaveLength(8);
  });

  it('usa ids únicos', () => {
    const ids = allTreatments().map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('no contiene afirmaciones absolutas prohibidas por la spec', () => {
    const text = JSON.stringify(families).toLowerCase();
    for (const banned of ['100%', 'sin dolor', 'indoloro']) {
      expect(text).not.toContain(banned);
    }
  });
});
