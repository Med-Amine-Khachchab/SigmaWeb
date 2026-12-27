import ProfileClient from './profile-client';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Profile - Sigma Embedded',
};

export default function ProfilePage() {
  return <ProfileClient />;
}
