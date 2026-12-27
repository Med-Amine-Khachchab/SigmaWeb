import TeamClient from './team-client';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Our Team - Sigma Embedded',
  description: 'Meet the team behind Sigma Embedded.',
};

export default function TeamPage() {
  return <TeamClient />;
}
