import type { RateRow } from "./delivery-pick";

export type FlagOrder = {
  wilayaCode: number | null;
  deliveryType: string | null;
  shippingFeeDzd: number;
};

// True when the seller should check the delivery fee before shipping.
// An order saved with 0 is fine only if the seller really chose free delivery for that wilaya.
export function needsDeliveryFee(order: FlagOrder, rates: RateRow[]): boolean {
  if (!order.wilayaCode || !order.deliveryType) return false;
  if (order.shippingFeeDzd > 0) return false;
  const rate = rates.find((r) => r.wilayaCode === order.wilayaCode);
  if (!rate) return true;
  const current = order.deliveryType === "HOME" ? rate.homeDzd : rate.stopdeskDzd;
  return current > 0;
}