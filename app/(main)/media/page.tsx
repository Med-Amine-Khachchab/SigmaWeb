import MediaClient from './media-client';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Media - Sigma Embedded',
  description: 'Photos, videos, and highlights from Sigma Embedded events and projects.',
};

export default function MediaPage() {
  return <MediaClient />;
}
