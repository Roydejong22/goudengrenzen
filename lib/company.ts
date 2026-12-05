export const company = {
  name: "Elvyn",
  kvk: "42225012",
  address: "R. Ritzemastraat 11b, 9965 TD Leens",
} as const;

export const product = {
  name: "Gouden Grenzen",
  description: "Digitaal werkboek (PDF)",
  amount: 1700, // in centen, incl. 21% btw
  currency: "eur",
  vatRate: 0.21,
  file: "gouden-grenzen.pdf",
} as const;

export const euro = (cents: number) =>
  new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(cents / 100);

export const vatIncluded = (cents: number, rate: number) =>
  Math.round(cents - cents / (1 + rate));
