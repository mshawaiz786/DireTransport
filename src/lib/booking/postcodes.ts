/**
 * Postcode formats per country (PROJECT_BRIEF §8: address forms adapt per country).
 * `example` is shown in error messages so users know how to fix the input.
 * Countries without an entry accept any 2–10 character value.
 */
const formats: Record<string, { pattern: RegExp; example: string }> = {
  AT: { pattern: /^\d{4}$/, example: "1010" },
  BE: { pattern: /^\d{4}$/, example: "1000" },
  BG: { pattern: /^\d{4}$/, example: "1000" },
  CH: { pattern: /^\d{4}$/, example: "8001" },
  CY: { pattern: /^\d{4}$/, example: "1010" },
  CZ: { pattern: /^\d{3} ?\d{2}$/, example: "110 00" },
  DE: { pattern: /^\d{5}$/, example: "10115" },
  DK: { pattern: /^\d{4}$/, example: "1050" },
  EE: { pattern: /^\d{5}$/, example: "10111" },
  ES: { pattern: /^\d{5}$/, example: "28001" },
  FI: { pattern: /^\d{5}$/, example: "00100" },
  FR: { pattern: /^\d{5}$/, example: "75001" },
  GB: { pattern: /^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i, example: "SW1A 1AA" },
  GR: { pattern: /^\d{3} ?\d{2}$/, example: "105 57" },
  HR: { pattern: /^\d{5}$/, example: "10000" },
  HU: { pattern: /^\d{4}$/, example: "1011" },
  IE: { pattern: /^[A-Z]\d[\dW] ?[A-Z\d]{4}$/i, example: "D02 X285" },
  IT: { pattern: /^\d{5}$/, example: "00118" },
  LT: { pattern: /^(LT-?)?\d{5}$/i, example: "01100" },
  LU: { pattern: /^(L-?)?\d{4}$/i, example: "1009" },
  LV: { pattern: /^(LV-?)?\d{4}$/i, example: "LV-1050" },
  MT: { pattern: /^[A-Z]{3} ?\d{4}$/i, example: "VLT 1117" },
  NL: { pattern: /^\d{4} ?[A-Z]{2}$/i, example: "1012 AB" },
  NO: { pattern: /^\d{4}$/, example: "0150" },
  PL: { pattern: /^\d{2}-\d{3}$/, example: "00-001" },
  PT: { pattern: /^\d{4}-\d{3}$/, example: "1000-001" },
  RO: { pattern: /^\d{6}$/, example: "010011" },
  SE: { pattern: /^\d{3} ?\d{2}$/, example: "111 22" },
  SI: { pattern: /^\d{4}$/, example: "1000" },
  SK: { pattern: /^\d{3} ?\d{2}$/, example: "811 01" },
};

export function postcodeExample(country: string): string | undefined {
  return formats[country]?.example;
}

export function isValidPostcode(country: string, value: string): boolean {
  const trimmed = value.trim();
  const format = formats[country];
  if (!format) return trimmed.length >= 2 && trimmed.length <= 10;
  return format.pattern.test(trimmed);
}

/** Countries that need customs data (outside the EU customs union). */
const NON_EU = new Set(["CH", "GB", "NO", "IS", "LI", "AL", "BA", "ME", "MK", "RS", "TR", "UA", "MD"]);

export function needsCustoms(fromCountry: string, toCountry: string) {
  return NON_EU.has(fromCountry) || NON_EU.has(toCountry);
}
