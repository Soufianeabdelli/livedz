import { prisma } from "./db";
import { dedupeByOffer } from "./offer-dedupe";
import type { RateRow } from "./delivery-pick";
import type { VariantInput } from "./variant-groups";

export type StoreProduct = {
  token: string;
  code: string;
  name: string;
  priceDzd: number;
  variants: VariantInput[];
};

export type StoreData = {
  slug: string;
  name: string;
  city: string | null;
  isLive: boolean;
  activeCode: string | null;
  products: StoreProduct[];
  rates: RateRow[];
};

// Everything the public store page needs, scoped to one store. Returns plain data only.
export async function loadStore(slug: string): Promise<StoreData | null> {
  if (typeof slug !== "string" || slug.length === 0 || slug.length > 60) return null;

  const merchant = await prisma.merchant.findUnique({
    where: { slug },
    select: {
      id: true,
      name: true,
      activeCardId: true,
      storeProfile: { select: { displayName: true, city: true } },
      liveSessions: { where: { status: "RUNNING" }, take: 1, select: { id: true } },
      deliveryRates: { select: { wilayaCode: true, homeDzd: true, stopdeskDzd: true } },
    },
  });
  if (!merchant) return null;

  const raw = await prisma.card.findMany({
    where: { merchantId: merchant.id, isActive: true, product: { isActive: true } },
    orderBy: { createdAt: "desc" },
    take: 20,
    select: {
      id: true,
      token: true,
      merchantId: true,
      productId: true,
      affiliateId: true,
      product: {
        select: {
          code: true,
          name: true,
          priceDzd: true,
          variants: { select: { id: true, size: true, color: true, stock: true, reserved: true } },
        },
      },
    },
  });

  const cards = dedupeByOffer(raw).filter(
    (c): c is typeof c & { product: NonNullable<typeof c.product> } => c.product !== null,
  );

  const products: StoreProduct[] = cards.map((c) => ({
    token: c.token,
    code: c.product.code,
    name: c.product.name,
    priceDzd: c.product.priceDzd,
    variants: c.product.variants.map((v) => ({
      id: v.id,
      size: v.size,
      color: v.color,
      available: Math.max(0, v.stock - v.reserved),
    })),
  }));
  products.sort((x, y) => x.code.localeCompare(y.code, undefined, { numeric: true }));

  const active = cards.find((c) => c.id === merchant.activeCardId);

  return {
    slug,
    name: merchant.storeProfile?.displayName?.trim() || merchant.name,
    city: merchant.storeProfile?.city ?? null,
    isLive: merchant.liveSessions.length > 0,
    activeCode: active ? active.product.code : null,
    products,
    rates: merchant.deliveryRates,
  };
}