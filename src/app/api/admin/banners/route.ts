import { NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { banners } from '@/lib/db/schema';
import { requireAdmin } from '@/lib/auth/admin';

const POSITIONS = ['hero', 'announcement', 'mid_page', 'promotional'];

export async function POST(request: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  try {
    const body = await request.json();
    const { title, subtitle, imageUrl, mobileImageUrl, ctaText, ctaUrl, position, isActive, startsAt, endsAt, sortOrder } = body;

    if (!title) {
      return NextResponse.json({ error: 'Banner title is required' }, { status: 400 });
    }
    if (position && !POSITIONS.includes(position)) {
      return NextResponse.json({ error: 'Invalid banner position' }, { status: 400 });
    }

    const [banner] = await db.insert(banners).values({
      title,
      subtitle: subtitle || null,
      imageUrl: imageUrl || null,
      mobileImageUrl: mobileImageUrl || null,
      ctaText: ctaText || null,
      ctaUrl: ctaUrl || null,
      position: position || 'hero',
      isActive: isActive ?? true,
      startsAt: startsAt ? new Date(startsAt) : null,
      endsAt: endsAt ? new Date(endsAt) : null,
      sortOrder: Number.isFinite(Number(sortOrder)) ? Number(sortOrder) : 0,
    }).returning();

    return NextResponse.json({ banner }, { status: 201 });
  } catch (error) {
    console.error('Banner creation error:', error);
    return NextResponse.json({ error: 'Failed to create banner' }, { status: 500 });
  }
}
