import { prisma } from '@/lib/prisma';
import { getSession, hasAccess } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const admin = searchParams.get('admin');

    if (id) {
      const job = await prisma.jobOpening.findUnique({
        where: { id },
      });

      if (!job) {
        return NextResponse.json({ error: 'Job opening not found' }, { status: 404 });
      }

      if (job.status === 'CLOSED' && admin !== 'true') {
        const session = await getSession();
        if (!session || !hasAccess(session.role, ['HR'])) {
          return NextResponse.json({ error: 'Unauthorized to view closed jobs' }, { status: 403 });
        }
      }

      return NextResponse.json(job);
    }

    const where: any = {};
    if (admin === 'true') {
      const session = await getSession();
      if (!session || !hasAccess(session.role, ['HR'])) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
    } else {
      where.status = 'OPEN';
    }

    const jobs = await prisma.jobOpening.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(jobs);
  } catch (error) {
    console.error('Failed to fetch job openings:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || !hasAccess(session.role, ['HR'])) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      title,
      department,
      location,
      jobType,
      experience,
      salaryRange,
      description,
      requirements,
      status,
    } = await request.json();

    if (!title || !department || !location || !experience || !description) {
      return NextResponse.json({ error: 'Required fields missing' }, { status: 400 });
    }

    const job = await prisma.jobOpening.create({
      data: {
        title,
        department,
        location,
        jobType: jobType || 'FULL_TIME',
        experience,
        salaryRange,
        description,
        requirements: requirements || [],
        status: status || 'OPEN',
      },
    });

    return NextResponse.json(job, { status: 201 });
  } catch (error) {
    console.error('Failed to create job opening:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
