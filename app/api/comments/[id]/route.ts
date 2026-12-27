export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Login required' }, { status: 401 });
    }

    const comment = await prisma.comment.findUnique({ where: { id: params?.id } });
    if (!comment) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const isOwner = comment.userId === session.user.id;
    const isAdmin = session.user.role === 'ADMIN';
    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const content = (body?.content ?? '').trim();
    if (!content || content.length > 2000) {
      return NextResponse.json({ error: 'Comment must be 1-2000 characters' }, { status: 400 });
    }

    const updated = await prisma.comment.update({
      where: { id: params?.id },
      data: { content },
      include: { user: { select: { id: true, name: true, email: true, image: true } } },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    console.error('Comment update error:', error);
    return NextResponse.json({ error: 'Failed to update comment' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Login required' }, { status: 401 });
    }

    const comment = await prisma.comment.findUnique({ where: { id: params?.id } });
    if (!comment) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const isOwner = comment.userId === session.user.id;
    const isAdmin = session.user.role === 'ADMIN';
    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await prisma.comment.delete({ where: { id: params?.id } });
    return NextResponse.json({ message: 'Comment deleted' });
  } catch (error: any) {
    console.error('Comment delete error:', error);
    return NextResponse.json({ error: 'Failed to delete comment' }, { status: 500 });
  }
}
