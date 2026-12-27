export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const body = await request.json();
    const msg = await prisma.contactMessage.update({
      where: { id: params?.id },
      data: { status: body?.status || 'READ' },
    });
    return NextResponse.json(msg);
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to update message' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    await prisma.contactMessage.delete({ where: { id: params?.id } });
    return NextResponse.json({ message: 'Message deleted' });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to delete message' }, { status: 500 });
  }
}
