import { describe, expect, it } from "vitest";
import { feeFor, orderTotal, pickDelivery } from "./delivery-pick";

const rates = [
  { wilayaCode: 16, homeDzd: 600, stopdeskDzd: 400 },
  { wilayaCode: 31, homeDzd: 0, stopdeskDzd: 0 },
];

describe("delivery pick", () => {
  it("returns the seller prices when set", () => {
    const p = pickDelivery(rates, 16);
    expect(p).toEqual({ known: true, homeDzd: 600, stopdeskDzd: 400 });
    expect(feeFor(p, "HOME")).toBe(600);
    expect(feeFor(p, "STOPDESK")).toBe(400);
  });

  it("returns unknown when the seller never set a price", () => {
    const p = pickDelivery(rates, 5);
    expect(p).toEqual({ known: false });
    expect(feeFor(p, "HOME")).toBeNull();
  });

  it("a saved 0 is a real price (free delivery), not unknown", () => {
    const p = pickDelivery(rates, 31);
    expect(p.known).toBe(true);
    expect(feeFor(p, "HOME")).toBe(0);
  });

  it("total includes the fee when it is known", () => {
    expect(orderTotal(3200, 2, 600)).toEqual({ goods: 6400, fee: 600, feeKnown: true, total: 7000 });
  });

  it("total excludes the fee and says so when it is unknown", () => {
    expect(orderTotal(3200, 1, null)).toEqual({ goods: 3200, fee: null, feeKnown: false, total: 3200 });
  });
});