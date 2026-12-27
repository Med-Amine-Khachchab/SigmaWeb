export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { calculateReadingTime } from '@/lib/helpers';

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const post = await prisma.blogPost.findFirst({
      where: {
        OR: [{ id: params?.id }, { slug: params?.id }],
      },
      include: {
        author: { select: { name: true, email: true } },
        category: true,
        tags: true,
        _count: { select: { likes: true, comments: true, saves: true } },
      },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    return NextResponse.json(post);
  } catch (error: any) {
    console.error('Blog fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch post' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { title, excerpt, content, featuredImage, categoryId, tagIds, status } = body ?? {};

    const updateData: any = {};
    if (title !== undefined) updateData.title = title;
    if (excerpt !== undefined) updateData.excerpt = excerpt;
    if (content !== undefined) {
      updateData.content = content;
      updateData.readingTime = calculateReadingTime(content);
    }
    if (featuredImage !== undefined) updateData.featuredImage = featuredImage;
    if (categoryId !== undefined) updateData.categoryId = categoryId || null;
    if (status !== undefined) updateData.status = status;

    if (tagIds !== undefined) {
      updateData.tags = {
        set: [],
        connect: (tagIds as string[]).map((id: string) => ({ id })),
      };
    }

    const post = await prisma.blogPost.update({
      where: { id: params?.id },
      data: updateData,
      include: { author: { select: { name: true } }, category: true, tags: true },
    });

    return NextResponse.json(post);
  } catch (error: any) {
    console.error('Blog update error:', error);
    return NextResponse.json({ error: 'Failed to update post' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await prisma.blogPost.delete({ where: { id: params?.id } });
    return NextResponse.json({ message: 'Post deleted' });
  } catch (error: any) {
    console.error('Blog delete error:', error);
    return NextResponse.json({ error: 'Failed to delete post' }, { status: 500 });
  }
}
