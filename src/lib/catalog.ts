import { collection, getDocs, orderBy, query } from "firebase/firestore";

import { FALLBACK_CATEGORIES, FALLBACK_OFFERS } from "@/data/site";
import { FALLBACK_PRODUCTS } from "@/data/fallback-products";
import { getDb } from "@/lib/firebase";
import type { Category, Offer, Product } from "@/lib/types";

export interface Catalog {
  products: Product[];
  categories: Category[];
}

/**
 * Mirrors the original site: read live products + categories, fall back to the
 * bundled catalogue if the database is empty or unreachable.
 */
export async function loadCatalog(): Promise<Catalog> {
  try {
    const db = getDb();

    let categories: Category[] = [];
    try {
      const catSnap = await getDocs(collection(db, "categories"));
      categories = catSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as Category);
    } catch {
      categories = [];
    }
    if (categories.length === 0) categories = FALLBACK_CATEGORIES;

    const snap = await getDocs(query(collection(db, "products"), orderBy("timestamp", "desc")));
    const products = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Product);
    if (products.length === 0) throw new Error("Database is empty");

    // Assign sequential product IDs to any products that lack them.
    let nextId = 1;
    for (const p of products) {
      if (typeof p.productId !== "number") p.productId = nextId;
      if (p.productId >= nextId) nextId = p.productId + 1;
    }

    return { products, categories };
  } catch {
    return { products: FALLBACK_PRODUCTS, categories: FALLBACK_CATEGORIES };
  }
}

export async function loadOffers(): Promise<Offer[]> {
  try {
    const db = getDb();
    const snap = await getDocs(query(collection(db, "offers"), orderBy("timestamp", "desc")));
    if (snap.empty) return [];
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Offer);
  } catch {
    return FALLBACK_OFFERS;
  }
}
