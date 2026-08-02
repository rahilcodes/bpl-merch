import { db } from '@/lib/db/client';
import { categories } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export function slugify(str: string) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export function normalizeTags(tags: unknown): string[] | null {
  if (Array.isArray(tags)) {
    const clean = tags.map(t => String(t).trim()).filter(Boolean);
    return clean.length > 0 ? clean : null;
  }
  if (typeof tags === 'string') {
    const clean = tags.split(',').map(t => t.trim()).filter(Boolean);
    return clean.length > 0 ? clean : null;
  }
  return null;
}

export async function resolveCategoryId(categorySlug: unknown): Promise<string | null> {
  if (!categorySlug || typeof categorySlug !== 'string') return null;
  const [cat] = await db
    .select({ id: categories.id })
    .from(categories)
    .where(eq(categories.slug, categorySlug))
    .limit(1);
  return cat?.id ?? null;
}

export function validatePrices(basePrice: unknown, compareAtPrice: unknown): string | null {
  const base = Number(basePrice);
  if (!Number.isFinite(base) || base <= 0) return 'Base price must be a positive number';
  if (compareAtPrice !== undefined && compareAtPrice !== null && compareAtPrice !== '') {
    const compare = Number(compareAtPrice);
    if (!Number.isFinite(compare) || compare <= 0) return 'Compare-at price must be a positive number';
  }
  return null;
}
