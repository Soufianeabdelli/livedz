"use client";

import { useRef, useState, useTransition } from "react";
import { listCommunes } from "@/app/store-actions";
import { GlassSelect } from "@/components/ui/glass";
import type { CommuneRow } from "@/lib/countries/dz/communes";
import { resolveDzRegion } from "@/lib/countries/dz/regions";
import { WILAYAS_69 } from "@/lib/countries/dz/regions-2026";
import { feeFor, pickDelivery, type RateRow } from "@/lib/delivery-pick";
import { ORDER_FORM_DICT, type Locale } from "@/lib/i18n";
import { PAGE_DICT } from "@/lib/i18n-page";
import { STORE_DICT } from "@/lib/i18n-store";

export type DeliveryType = "HOME" | "STOPDESK";
// fee is null when the seller never set a price for the chosen wilaya (never shown as 0)
export type LocationInfo = { hasRegion: boolean; fee: number | null };

const fmt = new Intl.NumberFormat("fr-DZ");

function feesFor(rates: RateRow[], key: string) {
  const r = resolveDzRegion(key);
  const pk = r ? pickDelivery(rates, r.courierCode) : null;
  return {
    hasRegion: Boolean(r),
    home: pk ? feeFor(pk, "HOME") : null,
    desk: pk ? feeFor(pk, "STOPDESK") : null,
  };
}

export function LocationFields({
  locale,
  rates,
  onChange,
}: {
  locale: Locale;
  rates: RateRow[];
  onChange: (info: LocationInfo) => void;
}) {
  const t = STORE_DICT[locale];
  const p = PAGE_DICT[locale];
  const f = ORDER_FORM_DICT[locale];
  const ar = locale === "ar";

  const [regionKey, setRegionKey] = useState("");
  const [communes, setCommunes] = useState<CommuneRow[]>([]);
  const [commune, setCommune] = useState("");
  const [delivery, setDelivery] = useState<DeliveryType>("HOME");
  const [loading, startLoad] = useTransition();
  const latest = useRef("");

  const fees = feesFor(rates, regionKey);
  const selectedFee = delivery === "HOME" ? fees.home : fees.desk;

  function onRegion(key: string) {
    setRegionKey(key);
    setCommunes([]);
    setCommune("");
    latest.current = key;
    const next = feesFor(rates, key);
    onChange({ hasRegion: next.hasRegion, fee: delivery === "HOME" ? next.home : next.desk });
    startLoad(async () => {
      const rows = await listCommunes(key);
      if (latest.current !== key) return;
      setCommunes(rows);
      setCommune(rows[0]?.name ?? "");
    });
  }

  function onDelivery(d: DeliveryType) {
    setDelivery(d);
    onChange({ hasRegion: fees.hasRegion, fee: d === "HOME" ? fees.home : fees.desk });
  }

  const money = (n: number) => (
    <span dir="ltr" className="g-num inline-flex items-baseline gap-1">
      <span>{fmt.format(n)}</span>
      <span>{t.currency}</span>
    </span>
  );

  return (
    <div className="space-y-3">
      <input type="hidden" name="deliveryType" value={delivery} />

      <div className="grid grid-cols-2 gap-2.5">
        <GlassSelect label={t.wilaya} name="region" value={regionKey} required onChange={(e) => onRegion(e.target.value)}>
          <option value="" disabled>{t.chooseWilaya}</option>
          {WILAYAS_69.map((w) => (
            <option key={w.key} value={w.key}>{w.code} - {ar ? w.nameAr : w.name}</option>
          ))}
        </GlassSelect>
        <GlassSelect label={t.commune} name="commune" value={commune} required onChange={(e) => setCommune(e.target.value)} disabled={!regionKey || loading}>
          <option value="" disabled>{loading ? t.loading : t.chooseCommune}</option>
          {communes.map((c) => (
            <option key={c.name} value={c.name}>{ar ? c.nameAr : c.name}</option>
          ))}
        </GlassSelect>
      </div>

      <div role="radiogroup" aria-label={f.delivery} className="grid grid-cols-2 gap-2">
        {(["HOME", "STOPDESK"] as const).map((d) => {
          const fee = d === "HOME" ? fees.home : fees.desk;
          return (
            <button
              key={d}
              type="button"
              role="radio"
              aria-checked={delivery === d}
              onClick={() => onDelivery(d)}
              className="g-seg flex min-h-[52px] flex-col items-center justify-center rounded-xl text-sm font-bold"
            >
              <span>{d === "HOME" ? t.home : t.stopDesk}</span>
              <span className="text-[11px] font-semibold opacity-80">
                {fees.hasRegion && fee !== null ? money(fee) : <span>&nbsp;</span>}
              </span>
            </button>
          );
        })}
      </div>

      {fees.hasRegion && selectedFee === null ? (
        <p role="note" className="text-xs font-bold text-amber-400">{p.deliveryTbd}</p>
      ) : null}

      {delivery === "HOME" ? (
        <div className="space-y-1">
          <label htmlFor="address" className="text-xs font-bold text-emerald-100/90">{f.address}</label>
          <textarea
            id="address"
            name="address"
            required
            minLength={5}
            maxLength={200}
            rows={2}
            placeholder={f.addressPlaceholder}
            className="g-input w-full rounded-xl px-3.5 py-2.5 text-base"
          />
        </div>
      ) : null}
    </div>
  );
}