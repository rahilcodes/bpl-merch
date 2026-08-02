import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { db } from '@/lib/db/client';
import { products, productVariants, productImages, categories } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { getAllTeams } from '@/lib/db/queries';
import { EditProductForm } from './edit-product-form';

export const metadata: Metadata = { title: 'Edit Product' };
export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditProductPage({ params }: Props) {
  const { id } = await params;

  const [product, teams, variants, images] = await Promise.all([
    db.select().from(products).where(eq(products.id, id)).then(r => r[0]),
    getAllTeams(),
    db.select().from(productVariants).where(eq(productVariants.productId, id)).orderBy(productVariants.sortOrder),
    db.select().from(productImages).where(eq(productImages.productId, id)).orderBy(productImages.sortOrder),
  ]);

  if (!product) notFound();

  // Resolve the category slug (categoryId takes priority over the legacy text column)
  let currentCategory = product.category ?? 'jerseys';
  if (product.categoryId) {
    const [cat] = await db
      .select({ slug: categories.slug })
      .from(categories)
      .where(eq(categories.id, product.categoryId))
      .limit(1);
    if (cat) currentCategory = cat.slug;
  }

  const sizes = variants.map(v => v.size).filter(Boolean) as string[];
  const imageUrls = images.map(img => img.url).filter(Boolean);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/admin/products"><ArrowLeft className="w-4 h-4 mr-1" />Back</Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Edit Product</h1>
          <p className="text-muted-foreground text-sm font-mono">{product.slug}</p>
        </div>
      </div>
      <EditProductForm
        product={product}
        teams={teams}
        existingSizes={sizes}
        existingImages={imageUrls}
        currentCategory={currentCategory}
        existingTags={product.tags ?? []}
      />
    </div>
  );
}
