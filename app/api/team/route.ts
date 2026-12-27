export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
  try {
    const members = await prisma.teamMember.findMany({ orderBy: { order: 'asc' } });
    return NextResponse.json(members);
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to fetch team' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const body = await request.json();
    const { name, role, bio, image, socialLinks, order } = body ?? {};
    if (!name || !role) return NextResponse.json({ error: 'Name and role required' }, { status: 400 });
    const member = await prisma.teamMember.create({
      data: { name, role, bio: bio || '', image: image || '', socialLinks: socialLinks || '{}', order: order ?? 0 },
    });
    return NextResponse.json(member, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to create member' }, { status: 500 });
  }
}
