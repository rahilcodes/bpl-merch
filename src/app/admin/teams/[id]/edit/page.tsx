import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { db } from '@/lib/db/client';
import { teams } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { TeamForm } from '../../team-form';

export const metadata: Metadata = { title: 'Edit Team' };
export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditTeamPage({ params }: Props) {
  const { id } = await params;
  const [team] = await db.select().from(teams).where(eq(teams.id, id)).limit(1);
  if (!team) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/admin/teams"><ArrowLeft className="w-4 h-4 mr-1" />Back</Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Edit Team</h1>
          <p className="text-muted-foreground text-sm font-mono">{team.slug}</p>
        </div>
      </div>
      <TeamForm
        initial={{
          id: team.id,
          name: team.name,
          slug: team.slug,
          city: team.city ?? '',
          abbreviation: team.abbreviation ?? '',
          primaryColor: team.primaryColor ?? '#dc2626',
          secondaryColor: team.secondaryColor ?? '#111111',
          logoUrl: team.logoUrl ?? '',
          bannerUrl: team.bannerUrl ?? '',
          description: team.description ?? '',
          isActive: team.isActive,
          sortOrder: team.sortOrder ?? 0,
        }}
      />
    </div>
  );
}
