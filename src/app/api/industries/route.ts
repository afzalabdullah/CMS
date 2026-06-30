import { prisma } from '@/lib/prisma';
import { getSession, hasAccess } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get('slug');
    const admin = searchParams.get('admin');

    if (slug) {
      const industry = await prisma.industry.findUnique({
        where: { slug },
        include: {
          services: {
            include: {
              service: true,
            },
          },
        },
      });

      if (!industry) {
        return NextResponse.json({ error: 'Industry not found' }, { status: 404 });
      }

      if (industry.status === 'DRAFT' && admin !== 'true') {
        const session = await getSession();
        if (!session || !hasAccess(session.role, ['ADMIN_CONTENT'])) {
          return NextResponse.json({ error: 'Unauthorized to view draft industry' }, { status: 403 });
        }
      }

      return NextResponse.json(industry);
    }

    const where: any = {};
    if (admin === 'true') {
      const session = await getSession();
      if (!session || !hasAccess(session.role, ['ADMIN_CONTENT'])) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
    } else {
      where.status = 'PUBLISHED';
    }

    const industries = await prisma.industry.findMany({
      where,
      orderBy: { name: 'asc' },
    });

    return NextResponse.json(industries);
  } catch (error) {
    console.error('Failed to fetch industries:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || !hasAccess(session.role, ['ADMIN_CONTENT'])) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      name,
      slug,
      overview,
      challenges,
      solutions,
      bannerImage,
      status,
      seoTitle,
      seoDescription,
      seoKeywords,
      serviceIds,
    } = await request.json();

    if (!name || !slug || !overview || !challenges || !solutions) {
      return NextResponse.json({ error: 'Required fields missing' }, { status: 400 });
    }

    const existing = await prisma.industry.findUnique({
      where: { slug },
    });

    if (existing) {
      return NextResponse.json({ error: 'Slug already in use' }, { status: 400 });
    }

    const industry = await prisma.industry.create({
      data: {
        name,
        slug: slug.toLowerCase().trim(),
        overview,
        challenges,
        solutions,
        bannerImage,
        status: status || 'DRAFT',
        seoTitle,
        seoDescription,
        seoKeywords,
        services: {
          create: (serviceIds || []).map((servId: string) => ({
            service: { connect: { id: servId } },
          })),
        },
      },
    });

    return NextResponse.json(industry, { status: 201 });
  } catch (error) {
    console.error('Failed to create industry:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
