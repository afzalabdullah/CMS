import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { name, email, phone, company, subject, message, inquiryType } = await request.json();

    if (!name || !email || !phone || !subject || !message) {
      return NextResponse.json({ error: 'Required fields missing' }, { status: 400 });
    }

    const inquiry = await prisma.contactInquiry.create({
      data: {
        name,
        email,
        phone,
        company,
        subject,
        message,
        inquiryType: inquiryType || 'GENERAL',
        status: 'NEW',
      },
    });

    return NextResponse.json(inquiry, { status: 201 });
  } catch (error) {
    console.error('Failed to submit contact inquiry:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
