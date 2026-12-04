const esCoFormatter = new Intl.NumberFormat("es-CO", {
  style: "decimal",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatCop(amountCop: number): string {
  if (!Number.isInteger(amountCop) || amountCop <= 0) {
    throw new Error(`Invalid COP amount: ${String(amountCop)}`);
  }
  return `$${esCoFormatter.format(amountCop)} COP`;
}