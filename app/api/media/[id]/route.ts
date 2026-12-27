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
    const item = await prisma.mediaGallery.update({
      where: { id: params?.id },
      data: { title: body?.title, imageUrl: body?.imageUrl, category: body?.category },
    });
    return NextResponse.json(item);
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to update media' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    await prisma.mediaGallery.delete({ where: { id: params?.id } });
    return NextResponse.json({ message: 'Media deleted' });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to delete media' }, { status: 500 });
  }
}
