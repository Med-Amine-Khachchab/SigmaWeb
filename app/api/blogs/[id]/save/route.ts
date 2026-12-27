export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    const post = await prisma.blogPost.findFirst({
      where: { OR: [{ id: params?.id }, { slug: params?.id }] },
      select: { id: true },
    });
    if (!post) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    let saved = false;
    if (session?.user?.id) {
      const existing = await prisma.blogSave.findUnique({
        where: { userId_postId: { userId: session.user.id, postId: post.id } },
      });
      saved = !!existing;
    }
    return NextResponse.json({ saved });
  } catch (error: any) {
    return NextResponse.json({ saved: false });
  }
}

export async function POST(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Login required' }, { status: 401 });
    }

    const post = await prisma.blogPost.findFirst({
      where: { OR: [{ id: params?.id }, { slug: params?.id }] },
      select: { id: true },
    });
    if (!post) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const existing = await prisma.blogSave.findUnique({
      where: { userId_postId: { userId: session.user.id, postId: post.id } },
    });

    if (existing) {
      await prisma.blogSave.delete({ where: { id: existing.id } });
    } else {
      await prisma.blogSave.create({ data: { userId: session.user.id, postId: post.id } });
    }

    return NextResponse.json({ saved: !existing });
  } catch (error: any) {
    console.error('Save toggle error:', error);
    return NextResponse.json({ error: 'Failed to toggle save' }, { status: 500 });
  }
}
