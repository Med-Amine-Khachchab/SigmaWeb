export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    const [members, blogs, subscribers, contacts, likes, saves, comments] = await Promise.all([
      prisma.teamMember.count(),
      prisma.blogPost.count({ where: { status: 'PUBLISHED' } }),
      prisma.emailSubscriber.count(),
      prisma.contactMessage.count(),
      prisma.blogLike.count(),
      prisma.blogSave.count(),
      prisma.comment.count(),
    ]);
    return NextResponse.json({ members, blogs, subscribers, contacts, likes, saves, comments });
  } catch (error: any) {
    return NextResponse.json({ members: 0, blogs: 0, subscribers: 0, contacts: 0, likes: 0, saves: 0, comments: 0 });
  }
}
