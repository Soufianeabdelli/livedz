export type RateRow = { wilayaCode: number; homeDzd: number; stopdeskDzd: number };
export type DeliveryPick = { known: true; homeDzd: number; stopdeskDzd: number } | { known: false };

// known: false means the seller never set a price for this courier wilaya. It is never free.
export function pickDelivery(rates: RateRow[], courierCode: number): DeliveryPick {
  const r = rates.find((x) => x.wilayaCode === courierCode);
  return r ? { known: true, homeDzd: r.homeDzd, stopdeskDzd: r.stopdeskDzd } : { known: false };
}

export function feeFor(pick: DeliveryPick, type: "HOME" | "STOPDESK"): number | null {
  if (!pick.known) return null;
  return type === "HOME" ? pick.homeDzd : pick.stopdeskDzd;
}

export function orderTotal(price: number, qty: number, fee: number | null) {
  const goods = price * qty;
  return { goods, fee, feeKnown: fee !== null, total: goods + (fee ?? 0) };
}