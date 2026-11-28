"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { submitOrder } from "@/app/q/[token]/actions";
import { GlassButton, GlassInput } from "@/components/ui/glass";
import { VariantChips } from "@/components/ui/variant-chips";
import { orderTotal, type RateRow } from "@/lib/delivery-pick";
import { ORDER_FORM_DICT, type Locale } from "@/lib/i18n";
import { PAGE_DICT } from "@/lib/i18n-page";
import { STORE_DICT } from "@/lib/i18n-store";
import type { OrderFormState } from "@/lib/order-form";
import type { StoreProduct } from "@/lib/store-data";
import { LocationFields, type LocationInfo } from "./location-fields";
import { Money, SuccessBox, errorText } from "./order-parts";

const INIT: OrderFormState = { status: "idle" };

function ProductForm({ product, locale, rates, idemKey }: { product: StoreProduct; locale: Locale; rates: RateRow[]; idemKey: string }) {
  const t = STORE_DICT[locale];
  const p = PAGE_DICT[locale];
  const f = ORDER_FORM_DICT[locale];
  const [state, action, pending] = useActionState(submitOrder, INIT);
  const [qty, setQty] = useState(1);
  const [loc, setLoc] = useState<LocationInfo>({ hasRegion: false, fee: null });
  const sum = orderTotal(product.priceDzd, qty, loc.fee);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => action(fd));
  }

  if (state.status === "success") {
    return (
      <SuccessBox
        locale={locale}
        refCode={state.ref}
        total={state.totalDzd + (state.shippingFeeDzd ?? 0)}
        feeKnown={sum.feeKnown}
      />
    );
  }

  const message = errorText(state, locale);
  const variantInvalid = state.status === "error" && state.fields.includes("variantId");

  return (
    <form method="post" onSubmit={onSubmit} className="space-y-3">
      <input type="hidden" name="token" value={product.token} />
      <input type="hidden" name="idempotencyKey" value={idemKey} />
      <input type="hidden" name="quantity" value={qty} />

      <VariantChips variants={product.variants} locale={locale} invalid={variantInvalid} />

      <div className="flex items-center justify-between rounded-2xl border border-white/10 px-3 py-2">
        <span className="text-xs font-bold">{p.quantity}</span>
        <div className="flex items-center gap-2" dir="ltr">
          <button type="button" aria-label="-" onClick={() => setQty((n) => Math.max(1, n - 1))} className="g-seg min-h-[44px] min-w-[44px] rounded-xl text-lg font-extrabold">-</button>
          <span className="g-num w-6 text-center text-base font-extrabold">{qty}</span>
          <button type="button" aria-label="+" onClick={() => setQty((n) => Math.min(5, n + 1))} className="g-seg min-h-[44px] min-w-[44px] rounded-xl text-lg font-extrabold">+</button>
        </div>
      </div>

      <GlassInput label={t.fullName} name="customerName" autoComplete="name" placeholder={t.fullName} required />
      <div className="space-y-1">
        <label htmlFor="phone" className="text-xs font-bold text-emerald-100/90">{t.phone}</label>
        <div className="flex gap-2" dir="ltr">
          <span className="g-input g-num flex min-h-[48px] items-center rounded-xl px-3 text-sm font-bold">+213</span>
          <input id="phone" name="phone" type="tel" inputMode="numeric" autoComplete="tel" placeholder="0551 23 45 67" required className="g-input g-num min-h-[48px] w-full rounded-xl px-3.5 text-base" />
        </div>
      </div>

      <LocationFields locale={locale} rates={rates} onChange={setLoc} />

      <label className="flex items-start gap-2 text-xs">
        <input type="checkbox" name="consent" className="mt-0.5 h-4 w-4" />
        <span>{f.consent}</span>
      </label>

      <div className="flex items-end justify-between px-1">
        <span className="text-[11px] uppercase tracking-wider opacity-70">{t.total}</span>
        <span className="text-xl font-extrabold"><Money amount={sum.total} locale={locale} /></span>
      </div>

      {message ? <p role="alert" className="text-xs font-bold text-rose-400">{message}</p> : null}

      <GlassButton type="submit" disabled={pending}>{pending ? p.submitting : t.orderNow}</GlassButton>
      <p className="text-center text-[11px] opacity-70">{t.privacy}</p>
    </form>
  );
}

export function StoreOrder({ products, rates, locale, keys, initialToken }: {
  products: StoreProduct[];
  rates: RateRow[];
  locale: Locale;
  keys: Record<string, string>;
  initialToken?: string;
}) {
  const [token, setToken] = useState(initialToken ?? products[0]?.token ?? "");
  const product = products.find((x) => x.token === token) ?? products[0];
  if (!product) return null;

  return (
    <div className="space-y-3">
      <div className="flex gap-1.5 overflow-x-auto pb-1" role="tablist">
        {products.map((x) => (
          <button
            key={x.token}
            type="button"
            role="tab"
            aria-selected={x.token === product.token}
            onClick={() => setToken(x.token)}
            className={"g-num min-h-[44px] shrink-0 rounded-xl px-4 text-xs font-bold " + (x.token === product.token ? "g-btn" : "g-input")}
          >
            #{x.code}
          </button>
        ))}
      </div>
      <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
        <h2 className="text-base font-extrabold">{product.name}</h2>
        <p className="mt-0.5 text-lg font-extrabold text-emerald-300"><Money amount={product.priceDzd} locale={locale} /></p>
      </div>
      <ProductForm key={product.token} product={product} locale={locale} rates={rates} idemKey={keys[product.token] ?? ""} />
    </div>
  );
}