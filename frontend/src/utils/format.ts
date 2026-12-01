/** Formats a price in Brazilian reais using the UI locale (e.g. "R$ 15,00" / "R$15.00"). */
export function formatPrice(value: number, locale: string): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency: 'BRL' }).format(value)
}
