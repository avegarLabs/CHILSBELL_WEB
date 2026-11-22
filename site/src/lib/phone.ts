const COUNTRY_CODE = '53';

const digitsOnly = (value: string) => value.replace(/\D/g, '');

export function formatPhone(value: string): string {
  const d = digitsOnly(value);
  return `${d.slice(0, 4)} ${d.slice(4)}`;
}

export function telHref(value: string): string {
  return `tel:+${COUNTRY_CODE}${digitsOnly(value)}`;
}
