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

    const count = await prisma.blogLike.count({ where: { postId: post.id } });
    let liked = false;
    if (session?.user?.id) {
      const existing = await prisma.blogLike.findUnique({
        where: { userId_postId: { userId: session.user.id, postId: post.id } },
      });
      liked = !!existing;
    }
    return NextResponse.json({ count, liked });
  } catch (error: any) {
    console.error('Like fetch error:', error);
    return NextResponse.json({ count: 0, liked: false });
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

    const existing = await prisma.blogLike.findUnique({
      where: { userId_postId: { userId: session.user.id, postId: post.id } },
    });

    if (existing) {
      await prisma.blogLike.delete({ where: { id: existing.id } });
    } else {
      await prisma.blogLike.create({ data: { userId: session.user.id, postId: post.id } });
    }

    const count = await prisma.blogLike.count({ where: { postId: post.id } });
    return NextResponse.json({ count, liked: !existing });
  } catch (error: any) {
    console.error('Like toggle error:', error);
    return NextResponse.json({ error: 'Failed to toggle like' }, { status: 500 });
  }
}
