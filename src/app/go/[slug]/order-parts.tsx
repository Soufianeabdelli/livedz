import type { Locale } from "@/lib/i18n";
import { PAGE_DICT } from "@/lib/i18n-page";
import { STORE_DICT } from "@/lib/i18n-store";
import type { OrderFormState } from "@/lib/order-form";

const fmt = new Intl.NumberFormat("fr-DZ");

// Number first, then currency, always left to right (also inside Arabic text)
export function Money({ amount, locale }: { amount: number; locale: Locale }) {
  return (
    <span dir="ltr" className="g-num inline-flex items-baseline gap-1">
      <span>{fmt.format(amount)}</span>
      <span>{STORE_DICT[locale].currency}</span>
    </span>
  );
}

export function errorText(state: OrderFormState, locale: Locale): string | null {
  if (state.status !== "error") return null;
  const p = PAGE_DICT[locale];
  if (state.error === "invalid_input" && state.fields.includes("variantId")) return p.errChooseOption;
  switch (state.error) {
    case "rate_limited": return p.errRateLimited;
    case "invalid_input": return p.errInvalidInput;
    case "out_of_stock": return p.errOutOfStock;
    case "card_not_found": return p.errCardNotFound;
    case "variant_not_found": return p.errChooseOption;
    default: return p.errServer;
  }
}

export function SuccessBox({ locale, refCode, total, feeKnown }: { locale: Locale; refCode: string; total: number; feeKnown: boolean }) {
  const p = PAGE_DICT[locale];
  return (
    <div role="status" className="space-y-2 rounded-2xl border border-emerald-400/40 bg-emerald-400/10 p-4 text-center">
      <p className="text-lg font-extrabold">{p.successTitle}</p>
      <p className="text-sm">{p.successRef}: <span dir="ltr" className="g-num font-bold">{refCode}</span></p>
      <p className="text-sm">{STORE_DICT[locale].total}: <Money amount={total} locale={locale} /></p>
      {!feeKnown ? <p className="text-xs opacity-80">{p.deliveryTbd}</p> : null}
      <p className="text-xs opacity-80">{p.successNext}</p>
    </div>
  );
}