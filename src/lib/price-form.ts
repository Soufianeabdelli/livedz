export type PriceRow = { wilayaCode: number; homeDzd: number; stopdeskDzd: number };
export type ParseResult =
  | { ok: true; rows: PriceRow[] }
  | { ok: false; error: "bad_fee" | "both_required"; wilayaCode: number };

const MAX_FEE = 100000;
const COURIER_WILAYAS = 58;

function toFee(raw: string): number | null {
  const s = raw.trim();
  if (!/^\d{1,6}$/.test(s)) return null;
  const n = Number(s);
  return n <= MAX_FEE ? n : null;
}

// Fields are named h_<code> (home) and s_<code> (stop desk). Empty row = price not set.
export function parsePriceForm(get: (key: string) => string): ParseResult {
  const rows: PriceRow[] = [];
  for (let code = 1; code <= COURIER_WILAYAS; code++) {
    const h = get("h_" + code).trim();
    const s = get("s_" + code).trim();
    if (h === "" && s === "") continue;
    if (h === "" || s === "") return { ok: false, error: "both_required", wilayaCode: code };
    const home = toFee(h);
    const desk = toFee(s);
    if (home === null || desk === null) return { ok: false, error: "bad_fee", wilayaCode: code };
    rows.push({ wilayaCode: code, homeDzd: home, stopdeskDzd: desk });
  }
  return { ok: true, rows };
}