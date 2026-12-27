export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { calculateReadingTime, slugify } from '@/lib/helpers';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') ?? '1');
    const limit = parseInt(searchParams.get('limit') ?? '9');
    const search = searchParams.get('search') ?? '';
    const category = searchParams.get('category') ?? '';
    const sort = searchParams.get('sort') ?? 'latest';
    const status = searchParams.get('status') ?? 'PUBLISHED';

    const where: any = {};
    if (status !== 'ALL') {
      where.status = status;
    }
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { excerpt: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (category) {
      where.category = { slug: category };
    }

    const orderBy = sort === 'oldest' ? { createdAt: 'asc' as const } : { createdAt: 'desc' as const };
    const skip = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      prisma.blogPost.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          author: { select: { name: true, email: true } },
          category: true,
          tags: true,
          _count: { select: { likes: true, comments: true, saves: true } },
        },
      }),
      prisma.blogPost.count({ where }),
    ]);

    return NextResponse.json({
      posts,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
    });
  } catch (error: any) {
    console.error('Blog fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch blogs' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { title, excerpt, content, featuredImage, categoryId, tagIds, status } = body ?? {};

    if (!title || !content) {
      return NextResponse.json({ error: 'Title and content are required' }, { status: 400 });
    }

    const slug = slugify(title);
    const existing = await prisma.blogPost.findUnique({ where: { slug } });
    const finalSlug = existing ? `${slug}-${Date.now()}` : slug;

    const readingTime = calculateReadingTime(content);

    const post = await prisma.blogPost.create({
      data: {
        title,
        slug: finalSlug,
        excerpt: excerpt || '',
        content,
        featuredImage: featuredImage || '',
        categoryId: categoryId || null,
        authorId: session.user.id,
        status: status || 'DRAFT',
        readingTime,
        tags: tagIds?.length ? { connect: (tagIds as string[]).map((id: string) => ({ id })) } : undefined,
      },
      include: { author: { select: { name: true } }, category: true, tags: true },
    });

    return NextResponse.json(post, { status: 201 });
  } catch (error: any) {
    console.error('Blog create error:', error);
    return NextResponse.json({ error: 'Failed to create blog post' }, { status: 500 });
  }
}
