export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const body = await request.json();
    const member = await prisma.teamMember.update({
      where: { id: params?.id },
      data: {
        name: body?.name,
        role: body?.role,
        bio: body?.bio,
        image: body?.image,
        socialLinks: body?.socialLinks,
        order: body?.order,
      },
    });
    return NextResponse.json(member);
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to update member' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    await prisma.teamMember.delete({ where: { id: params?.id } });
    return NextResponse.json({ message: 'Member deleted' });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to delete member' }, { status: 500 });
  }
}
