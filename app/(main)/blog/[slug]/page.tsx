import BlogDetailClient from './blog-detail-client';
import { prisma } from '@/lib/db';
import { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  try {
    const post = await prisma.blogPost.findFirst({
      where: { slug: params?.slug ?? '' },
      select: { title: true, excerpt: true, featuredImage: true },
    });
    if (!post) return { title: 'Post Not Found - Sigma Embedded' };
    return {
      title: `${post.title} - Sigma Embedded`,
      description: post.excerpt ?? `Read ${post.title} on Sigma Embedded`,
      openGraph: {
        title: post.title,
        description: post.excerpt ?? `Read ${post.title} on Sigma Embedded`,
        type: 'article',
        images: post.featuredImage ? [post.featuredImage] : [],
      },
      twitter: {
        card: 'summary_large_image',
        title: post.title,
        description: post.excerpt ?? '',
        images: post.featuredImage ? [post.featuredImage] : [],
      },
    };
  } catch {
    return { title: 'Blog - Sigma Embedded' };
  }
}

export default function BlogDetailPage({ params }: { params: { slug: string } }) {
  return <BlogDetailClient slug={params?.slug ?? ''} />;
}
