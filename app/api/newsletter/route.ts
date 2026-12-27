export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { email } = await request.json();
    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    const existing = await prisma.emailSubscriber.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ message: 'Already subscribed!' });
    }

    await prisma.emailSubscriber.create({ data: { email } });

    // Send welcome email
    try {
      const appUrl = process.env.NEXTAUTH_URL || '';
      const htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0a0e1a; padding: 30px; border-radius: 12px;">
          <h2 style="color: #dc2626;">Welcome to Sigma Embedded! ⚡</h2>
          <p style="color: #d1d5db; line-height: 1.6;">Thank you for subscribing to the Sigma Embedded newsletter!</p>
          <p style="color: #d1d5db; line-height: 1.6;">You'll receive updates on:</p>
          <ul style="color: #d1d5db;">
            <li>New tutorials and blog posts</li>
            <li>Embedded systems tips and tricks</li>
            <li>Upcoming courses and workshops</li>
            <li>Community events and projects</li>
          </ul>
          <p style="color: #d1d5db; line-height: 1.6;">Stay curious and keep building!</p>
          <p style="color: #dc2626; font-weight: bold;">- The Sigma Embedded Team</p>
        </div>
      `;

      await fetch('https://e2ip.abacus.ai/api/sendNotificationEmail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deployment_token: process.env.ABACUSAI_API_KEY,
          app_id: process.env.WEB_APP_ID,
          notification_id: process.env.NOTIF_ID_NEWSLETTER_WELCOME_EMAIL,
          subject: 'Welcome to Sigma Embedded! ⚡',
          body: htmlBody,
          is_html: true,
          recipient_email: email,
          sender_email: `noreply@${appUrl ? new URL(appUrl).hostname : 'sigmaembedded.com'}`,
          sender_alias: 'Sigma Embedded',
        }),
      });
    } catch (emailError: any) {
      console.error('Welcome email error:', emailError);
    }

    return NextResponse.json({ message: 'Successfully subscribed!' }, { status: 201 });
  } catch (error: any) {
    console.error('Newsletter error:', error);
    return NextResponse.json({ error: 'Failed to subscribe' }, { status: 500 });
  }
}
