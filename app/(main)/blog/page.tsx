import BlogClient from './blog-client';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Blog - Sigma Embedded',
  description: 'Read the latest embedded systems tutorials, guides, and insights.',
};

export default function BlogPage() {
  return <BlogClient />;
}
