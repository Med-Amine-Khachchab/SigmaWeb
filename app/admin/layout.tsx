import AdminLayoutClient from './admin-layout-client';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Admin Panel - Sigma Embedded',
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminLayoutClient>{children}</AdminLayoutClient>;
}
