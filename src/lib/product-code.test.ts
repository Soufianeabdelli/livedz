import { describe, expect, it } from "vitest";
import { matchProductCode, normalizeCode } from "./product-code";

describe("product code matching", () => {
  it("ignores #, spaces and letter case", () => {
    expect(normalizeCode(" #k 1 ")).toBe("K1");
    expect(matchProductCode("#01", ["01", "02"])).toBe("01");
    expect(matchProductCode("k1", ["K1", "K2"])).toBe("K1");
  });

  it("treats 1 and 01 as the same number", () => {
    expect(matchProductCode("1", ["01", "02"])).toBe("01");
    expect(matchProductCode("01", ["1", "2"])).toBe("1");
  });

  it("an exact match wins when both 1 and 01 exist", () => {
    expect(matchProductCode("1", ["01", "1"])).toBe("1");
    expect(matchProductCode("01", ["01", "1"])).toBe("01");
  });

  it("accepts Arabic-Indic and Persian digits", () => {
    expect(matchProductCode("\u0660\u0661", ["01", "02"])).toBe("01");
    expect(matchProductCode("\u06F0\u06F2", ["01", "02"])).toBe("02");
  });

  it("returns null for unknown or empty input", () => {
    expect(matchProductCode("", ["01"])).toBeNull();
    expect(matchProductCode("   ", ["01"])).toBeNull();
    expect(matchProductCode("99", ["01", "02"])).toBeNull();
  });
});