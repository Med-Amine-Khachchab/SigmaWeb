export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const messages = await prisma.contactMessage.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(messages);
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, organization, subject, message, inquiryType } = body ?? {};

    if (!name || !email || !subject || !message) {
      return NextResponse.json({ error: 'Name, email, subject, and message are required' }, { status: 400 });
    }

    const contactMessage = await prisma.contactMessage.create({
      data: { name, email, organization: organization || '', subject, message, inquiryType: inquiryType || 'General' },
    });

    // Send email to all admin users
    try {
      const admins = await prisma.user.findMany({ where: { role: 'ADMIN' } });
      const appUrl = process.env.NEXTAUTH_URL || '';
      const appName = appUrl ? new URL(appUrl).hostname?.split('.')?.[0] : 'Sigma Embedded';

      const htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0a0e1a; padding: 30px; border-radius: 12px;">
          <h2 style="color: #dc2626; border-bottom: 2px solid #dc2626; padding-bottom: 10px;">New Contact Form Submission</h2>
          <div style="background: #111827; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="color: #d1d5db; margin: 10px 0;"><strong style="color: #dc2626;">Name:</strong> ${name}</p>
            <p style="color: #d1d5db; margin: 10px 0;"><strong style="color: #dc2626;">Email:</strong> <a href="mailto:${email}" style="color: #06b6d4;">${email}</a></p>
            <p style="color: #d1d5db; margin: 10px 0;"><strong style="color: #dc2626;">Organization:</strong> ${organization || 'N/A'}</p>
            <p style="color: #d1d5db; margin: 10px 0;"><strong style="color: #dc2626;">Inquiry Type:</strong> ${inquiryType || 'General'}</p>
            <p style="color: #d1d5db; margin: 10px 0;"><strong style="color: #dc2626;">Subject:</strong> ${subject}</p>
            <p style="color: #d1d5db; margin: 10px 0;"><strong style="color: #dc2626;">Message:</strong></p>
            <div style="background: #1f2937; padding: 15px; border-radius: 4px; border-left: 4px solid #dc2626; color: #d1d5db;">
              ${message}
            </div>
          </div>
        </div>
      `;

      for (const admin of admins ?? []) {
        await fetch('https://e2ip.abacus.ai/api/sendNotificationEmail', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            deployment_token: process.env.ABACUSAI_API_KEY,
            app_id: process.env.WEB_APP_ID,
            notification_id: process.env.NOTIF_ID_CONTACT_FORM_SUBMISSION,
            subject: `[Sigma Embedded] New ${inquiryType || 'General'} Inquiry from ${name}`,
            body: htmlBody,
            is_html: true,
            recipient_email: admin.email,
            reply_to: email,
            sender_email: `noreply@${appUrl ? new URL(appUrl).hostname : 'sigmaembedded.com'}`,
            sender_alias: 'Sigma Embedded',
          }),
        });
      }
    } catch (emailError: any) {
      console.error('Email notification error:', emailError);
    }

    return NextResponse.json({ message: 'Message sent successfully', id: contactMessage.id }, { status: 201 });
  } catch (error: any) {
    console.error('Contact error:', error);
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 });
  }
}
