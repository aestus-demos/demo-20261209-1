export interface InvoiceLine {
  description: string;
  amountCents: number;
}

export interface Invoice {
  lines: InvoiceLine[];
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
}

/** Builds an invoice. `taxRate` is a fraction, e.g. 0.2 for 20%. */
export function buildInvoice(lines: InvoiceLine[], taxRate: number): Invoice {
  if (taxRate < 0 || taxRate > 1) throw new RangeError("taxRate must be between 0 and 1");
  const subtotalCents = lines.reduce((sum, line) => sum + line.amountCents, 0);
  const taxCents = Math.round(subtotalCents * taxRate);
  return { lines, subtotalCents, taxCents, totalCents: subtotalCents + taxCents };
}
