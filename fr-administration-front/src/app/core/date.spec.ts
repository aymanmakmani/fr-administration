import { toBackendDate } from './date';

describe('toBackendDate', () => {
  it('convertit AAAA-MM-JJ en JJ/MM/AAAA', () => {
    expect(toBackendDate('2026-12-12')).toBe('12/12/2026');
    expect(toBackendDate('2025-01-05')).toBe('05/01/2025');
  });
});
