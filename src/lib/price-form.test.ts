import { describe, expect, it } from "vitest";
import { parsePriceForm } from "./price-form";

const form = (o: Record<string, string>) => (k: string) => o[k] ?? "";

describe("parsePriceForm", () => {
  it("ignores wilayas where both fields are empty", () => {
    expect(parsePriceForm(form({}))).toEqual({ ok: true, rows: [] });
  });

  it("reads filled rows and trims spaces", () => {
    const r = parsePriceForm(form({ h_16: "600", s_16: "400", h_31: " 750 ", s_31: "500" }));
    expect(r).toEqual({
      ok: true,
      rows: [
        { wilayaCode: 16, homeDzd: 600, stopdeskDzd: 400 },
        { wilayaCode: 31, homeDzd: 750, stopdeskDzd: 500 },
      ],
    });
  });

  it("0 is a valid price (free delivery on purpose)", () => {
    expect(parsePriceForm(form({ h_5: "0", s_5: "0" }))).toEqual({
      ok: true,
      rows: [{ wilayaCode: 5, homeDzd: 0, stopdeskDzd: 0 }],
    });
  });

  it("requires both prices for a row", () => {
    expect(parsePriceForm(form({ h_16: "600" }))).toEqual({ ok: false, error: "both_required", wilayaCode: 16 });
    expect(parsePriceForm(form({ s_9: "300" }))).toEqual({ ok: false, error: "both_required", wilayaCode: 9 });
  });

  it("rejects negative, decimal, text and too large values", () => {
    for (const bad of ["-5", "12.5", "abc", "100001", "1e3"]) {
      expect(parsePriceForm(form({ h_16: bad, s_16: "400" }))).toEqual({ ok: false, error: "bad_fee", wilayaCode: 16 });
    }
  });

  it("accepts the maximum allowed fee", () => {
    const r = parsePriceForm(form({ h_1: "100000", s_1: "100000" }));
    expect(r.ok).toBe(true);
  });
});