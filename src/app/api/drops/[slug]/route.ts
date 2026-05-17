import { NextResponse } from 'next/server';
import { getDropBySlug } from '@/lib/db/queries';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const drop = await getDropBySlug(slug);
    if (!drop) {
      return NextResponse.json({ error: 'Drop not found' }, { status: 404 });
    }
    return NextResponse.json(drop);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
