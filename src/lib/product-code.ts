const ARABIC_INDIC = /[\u0660-\u0669]/g;
const PERSIAN = /[\u06F0-\u06F9]/g;

function toLatinDigits(s: string): string {
  return s
    .replace(ARABIC_INDIC, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(PERSIAN, (d) => String(d.charCodeAt(0) - 0x06f0));
}

// "#01", " 01 ", "o1" style typing noise: keep digits and letters only
export function normalizeCode(input: string): string {
  return toLatinDigits(input).replace(/[#\s]/g, "").toUpperCase();
}

// "1" and "01" are the same number, but long digit strings are left alone
function canonical(code: string): string {
  return /^\d{1,9}$/.test(code) ? String(Number(code)) : code;
}

// Returns the store's own code that the buyer meant, or null
export function matchProductCode(input: string, codes: string[]): string | null {
  const wanted = normalizeCode(input);
  if (!wanted) return null;
  const exact = codes.find((c) => normalizeCode(c) === wanted);
  if (exact) return exact;
  const w = canonical(wanted);
  return codes.find((c) => canonical(normalizeCode(c)) === w) ?? null;
}