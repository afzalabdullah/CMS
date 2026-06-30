import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { jobOpeningId, name, email, phone, cvUrl, coverLetter } = await request.json();

    if (!jobOpeningId || !name || !email || !phone || !cvUrl) {
      return NextResponse.json({ error: 'Required fields missing' }, { status: 400 });
    }

    const job = await prisma.jobOpening.findUnique({
      where: { id: jobOpeningId },
    });

    if (!job || job.status === 'CLOSED') {
      return NextResponse.json({ error: 'Job opening is closed or does not exist' }, { status: 400 });
    }

    const application = await prisma.jobApplication.create({
      data: {
        jobOpeningId,
        name,
        email,
        phone,
        cvUrl,
        coverLetter,
        status: 'NEW',
      },
    });

    return NextResponse.json(application, { status: 201 });
  } catch (error) {
    console.error('Failed to submit application:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
