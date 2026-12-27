import ContactClient from './contact-client';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Contact - Sigma Embedded',
  description: 'Get in touch with Sigma Embedded for partnerships, sponsorships, and collaborations.',
};

export default function ContactPage() {
  return <ContactClient />;
}
