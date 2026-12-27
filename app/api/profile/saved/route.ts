export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const saves = await prisma.blogSave.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        post: {
          include: {
            author: { select: { name: true } },
            category: true,
            tags: true,
            _count: { select: { likes: true, comments: true } },
          },
        },
      },
    });

    const posts = saves.map((s: any) => s.post).filter(Boolean);
    return NextResponse.json(posts);
  } catch (error: any) {
    console.error('Saved posts fetch error:', error);
    return NextResponse.json([]);
  }
}
