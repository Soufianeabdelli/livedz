import { describe, expect, it } from "vitest";
import { needsDeliveryFee } from "./delivery-flag";

const rates = [
  { wilayaCode: 16, homeDzd: 600, stopdeskDzd: 400 },
  { wilayaCode: 31, homeDzd: 0, stopdeskDzd: 0 },
];
const base = { wilayaCode: 16, deliveryType: "HOME", shippingFeeDzd: 0 };

describe("needsDeliveryFee", () => {
  it("flags an order saved with 0 in a wilaya the seller never priced", () => {
    expect(needsDeliveryFee({ ...base, wilayaCode: 5 }, rates)).toBe(true);
  });

  it("does not flag an order that already has a fee", () => {
    expect(needsDeliveryFee({ ...base, shippingFeeDzd: 600 }, rates)).toBe(false);
  });

  it("does not flag deliberate free delivery (saved price 0)", () => {
    expect(needsDeliveryFee({ ...base, wilayaCode: 31 }, rates)).toBe(false);
  });

  it("flags a 0 fee when the seller later set a price above 0 for that delivery type", () => {
    expect(needsDeliveryFee(base, rates)).toBe(true);
    expect(needsDeliveryFee({ ...base, deliveryType: "STOPDESK" }, rates)).toBe(true);
  });

  it("ignores orders without a wilaya or delivery type", () => {
    expect(needsDeliveryFee({ wilayaCode: null, deliveryType: null, shippingFeeDzd: 0 }, rates)).toBe(false);
    expect(needsDeliveryFee({ wilayaCode: 16, deliveryType: null, shippingFeeDzd: 0 }, rates)).toBe(false);
  });
});