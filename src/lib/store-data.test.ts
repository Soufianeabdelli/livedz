import { randomBytes } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "./db";
import { loadStore } from "./store-data";

const tag = "sd-" + Date.now();
const slugA = tag + "-a";
const slugB = tag + "-b";
let a = "";
let b = "";
const token = () => randomBytes(12).toString("base64url");

async function addProduct(merchantId: string, code: string, name: string, price: number, active: boolean, stock: number, reserved: number) {
  const p = await prisma.product.create({
    data: { merchantId, code, name, priceDzd: price, isActive: active, variants: { create: [{ stock, reserved }] } },
  });
  await prisma.card.create({ data: { token: token(), merchantId, productId: p.id } });
}

beforeAll(async () => {
  a = (await prisma.merchant.create({ data: { name: "Store A", slug: slugA } })).id;
  b = (await prisma.merchant.create({ data: { name: "Store B", slug: slugB } })).id;
  await addProduct(a, "01", "Strap", 3200, true, 10, 3);
  await addProduct(a, "10", "Earbuds", 4800, true, 5, 5);
  await addProduct(a, "9", "Wallet", 2900, true, 4, 0);
  await addProduct(a, "02", "Hidden", 100, false, 1, 0);
  await addProduct(b, "01", "Other store item", 999, true, 7, 0);
  await prisma.deliveryRate.create({ data: { merchantId: a, wilayaCode: 16, homeDzd: 600, stopdeskDzd: 400 } });
});

afterAll(async () => {
  await prisma.merchant.deleteMany({ where: { id: { in: [a, b] } } });
  await prisma.$disconnect();
});

describe("loadStore", () => {
  it("returns null for an unknown slug", async () => {
    expect(await loadStore("no-such-store-" + tag)).toBeNull();
  });

  it("returns only active products, sorted by code, with available stock", async () => {
    const s = await loadStore(slugA);
    expect(s?.products.map((p) => p.code)).toEqual(["01", "9", "10"]);
    expect(s?.products[0].variants[0].available).toBe(7);
    expect(s?.products[2].variants[0].available).toBe(0);
    expect(s?.products[0].priceDzd).toBe(3200);
  });

  it("never mixes in another store's products", async () => {
    const s = await loadStore(slugA);
    expect(s?.products.some((p) => p.name === "Other store item")).toBe(false);
    const other = await loadStore(slugB);
    expect(other?.products).toHaveLength(1);
    expect(other?.products[0].name).toBe("Other store item");
  });

  it("returns only this store's delivery prices", async () => {
    expect((await loadStore(slugA))?.rates).toEqual([{ wilayaCode: 16, homeDzd: 600, stopdeskDzd: 400 }]);
    expect((await loadStore(slugB))?.rates).toEqual([]);
  });

  it("falls back to the merchant name, no city, not live", async () => {
    const s = await loadStore(slugA);
    expect(s?.name).toBe("Store A");
    expect(s?.city).toBeNull();
    expect(s?.isLive).toBe(false);
    expect(s?.activeCode).toBeNull();
  });
});