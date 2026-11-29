import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { GlassButton, GlassCard, GlassInput, GlassPanel, ThemeShell } from "@/components/ui/glass";
import { LanguageSwitcher, ThemeToggle } from "@/components/ui/store-controls";
import { LOCALE_COOKIE, dirFor } from "@/lib/i18n";
import { PAGE_DICT } from "@/lib/i18n-page";
import { matchProductCode } from "@/lib/product-code";
import { loadStore } from "@/lib/store-data";
import { THEME_COOKIE, resolveStoreLocale, resolveTheme } from "@/lib/store-prefs";
import { StoreOrder } from "./store-order";

export const metadata: Metadata = {
  title: "PinCasting",
  description: "Order from your seller in seconds. Cash on delivery.",
};

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ code?: string | string[] }>;
};

async function Content({ params, searchParams }: Props) {
  await connection();
  const { slug } = await params;
  const { code } = await searchParams;

  const store = await loadStore(slug);
  if (!store) notFound();

  const jar = await cookies();
  const theme = resolveTheme(jar.get(THEME_COOKIE)?.value);
  const locale = resolveStoreLocale(jar.get(LOCALE_COOKIE)?.value);
  const t = PAGE_DICT[locale];

  const asked = typeof code === "string" ? code.slice(0, 20) : "";
  const matched = asked ? matchProductCode(asked, store.products.map((p) => p.code)) : null;
  const byCode = matched ? store.products.find((p) => p.code === matched) : undefined;
  const byActive = store.activeCode ? store.products.find((p) => p.code === store.activeCode) : undefined;
  const initial = byCode ?? byActive ?? store.products[0];

  // One order key per product, so ordering B after A is never treated as a duplicate of A
  const keys: Record<string, string> = {};
  for (const p of store.products) keys[p.token] = randomUUID();

  return (
    <ThemeShell mode={theme} className="px-4 py-5">
      <div dir={dirFor(locale)} className="mx-auto w-full max-w-[420px] space-y-3">
        <div className="flex items-center justify-between" dir="ltr">
          <LanguageSwitcher current={locale} />
          <ThemeToggle current={theme} />
        </div>

        <GlassPanel className="rounded-2xl px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h1 className="truncate text-lg font-extrabold">{store.name}</h1>
              {store.city ? <p className="text-xs opacity-70">{store.city}</p> : null}
            </div>
            {store.isLive ? (
              <span className="shrink-0 rounded-full bg-rose-600 px-3 py-1 text-xs font-bold text-white">{t.liveNow}</span>
            ) : null}
          </div>
        </GlassPanel>

        {initial ? (
          <>
            <form method="get" className="flex items-end gap-2">
              <div className="flex-1" dir="ltr">
                <GlassInput label={t.codeLabel} name="code" autoComplete="off" maxLength={20} placeholder="01" defaultValue={asked} />
              </div>
              <div className="w-28">
                <GlassButton type="submit">{t.codeOpen}</GlassButton>
              </div>
            </form>
            {asked && !byCode ? <p role="alert" className="text-xs font-bold text-rose-400">{t.codeNotFound}</p> : null}

            <GlassCard className="p-4">
              <StoreOrder
                key={initial.token}
                products={store.products}
                rates={store.rates}
                locale={locale}
                keys={keys}
                initialToken={initial.token}
              />
            </GlassCard>
          </>
        ) : (
          <GlassCard className="p-6 text-center text-sm">{t.noOffers}</GlassCard>
        )}

        <p className="pt-1 text-center text-[11px] opacity-60">PinCasting</p>
      </div>
    </ThemeShell>
  );
}

export default function StorePage(props: Props) {
  return (
    <Suspense fallback={null}>
      <Content {...props} />
    </Suspense>
  );
}