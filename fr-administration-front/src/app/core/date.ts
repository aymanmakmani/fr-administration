/** <input type="date"> donne « 2026-12-12 » ; le backend attend « 12/12/2026 ». */
export function toBackendDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}
