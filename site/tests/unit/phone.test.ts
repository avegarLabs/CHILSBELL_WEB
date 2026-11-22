import { describe, it, expect } from 'vitest';
import { formatPhone, telHref } from '../../src/lib/phone';

describe('formatPhone', () => {
  it('agrupa un móvil cubano de 8 dígitos en 4+4', () => {
    expect(formatPhone('54668207')).toBe('5466 8207');
  });
  it('ignora espacios y guiones de entrada', () => {
    expect(formatPhone('5494-2985 ')).toBe('5494 2985');
  });
});

describe('telHref', () => {
  it('antepone el prefijo internacional de Cuba', () => {
    expect(telHref('54668207')).toBe('tel:+5354668207');
  });
});
