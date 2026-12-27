export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    await prisma.tag.delete({ where: { id: params?.id } });
    return NextResponse.json({ message: 'Tag deleted' });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to delete tag' }, { status: 500 });
  }
}
