import { prisma } from '@/lib/prisma';
import { getSession, hasAccess } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || !hasAccess(session.role, ['HR'])) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await request.json();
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
    } = body;

    const existing = await prisma.jobOpening.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Job opening not found' }, { status: 404 });
    }

    const updated = await prisma.jobOpening.update({
      where: { id },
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

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Failed to update job:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || !hasAccess(session.role, ['HR'])) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;

    await prisma.jobOpening.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete job:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
