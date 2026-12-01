/** Formats a price in Brazilian reais using the UI locale (e.g. "R$ 15,00" / "R$15.00"). */
export function formatPrice(value: number, locale: string): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

/** Formats an ISO date in the UI locale (e.g. "1 de dezembro de 2026" / "December 1, 2026"). */
export function formatDate(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(
    new Date(iso),
  );
}
