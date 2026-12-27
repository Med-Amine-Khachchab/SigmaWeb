export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const post = await prisma.blogPost.findFirst({
      where: { OR: [{ id: params?.id }, { slug: params?.id }] },
      select: { id: true },
    });
    if (!post) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const comments = await prisma.comment.findMany({
      where: { postId: post.id },
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { id: true, name: true, email: true, image: true } } },
    });

    return NextResponse.json(comments);
  } catch (error: any) {
    console.error('Comments fetch error:', error);
    return NextResponse.json([]);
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

    const body = await request.json();
    const content = (body?.content ?? '').trim();
    if (!content || content.length > 2000) {
      return NextResponse.json({ error: 'Comment must be 1-2000 characters' }, { status: 400 });
    }

    const comment = await prisma.comment.create({
      data: { content, userId: session.user.id, postId: post.id },
      include: { user: { select: { id: true, name: true, email: true, image: true } } },
    });

    return NextResponse.json(comment, { status: 201 });
  } catch (error: any) {
    console.error('Comment create error:', error);
    return NextResponse.json({ error: 'Failed to add comment' }, { status: 500 });
  }
}
