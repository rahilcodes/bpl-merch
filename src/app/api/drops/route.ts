import { NextResponse } from 'next/server';
import { getAllDrops } from '@/lib/db/queries';

export async function GET() {
  try {
    const allDrops = await getAllDrops();
    return NextResponse.json(allDrops);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
