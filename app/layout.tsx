import './globals.css';
import { ThemeProvider } from '@/components/theme-provider';
import { Toaster } from '@/components/ui/sonner';
import { ChunkLoadErrorHandler } from '@/components/chunk-load-error-handler';
import Providers from './providers';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Sigma Embedded - Learn Embedded Systems',
  description: 'Master embedded systems, microcontrollers, IoT, and electronics with Sigma Embedded. Courses, tutorials, blogs, and a thriving community.',
  icons: {
    icon: '/logo.png',
    shortcut: '/logo.png',
  },
  openGraph: {
    title: 'Sigma Embedded - Learn Embedded Systems',
    description: 'Master embedded systems, microcontrollers, IoT, and electronics.',
    images: ['/og-image.png'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script src="https://apps.abacus.ai/chatllm/appllm-lib.js"></script>
      </head>
      <body className="font-sans bg-[#0a0e1a] text-gray-100">
        <Providers>
          <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
            {children}
            <Toaster />
            <ChunkLoadErrorHandler />
          </ThemeProvider>
        </Providers>
      </body>
    </html>
  );
}
