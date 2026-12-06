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

/** Formats an ISO date with its time in the UI locale (e.g. "06/12/2026, 19:04"). */
export function formatDateTime(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(iso));
}

/** Formats a phone stored as 10 or 11 digits (e.g. "(85) 91234-5678"). */
export function formatPhone(digits: string): string {
  return digits.replace(/^(\d{2})(\d{4,5})(\d{4})$/, "($1) $2-$3");
}

/** Link that opens a WhatsApp chat with a Brazilian phone stored as digits. */
export function whatsappUrl(digits: string): string {
  return `https://wa.me/55${digits}`;
}
