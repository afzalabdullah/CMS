import { prisma } from '@/lib/prisma';
import { getSession, hasAccess } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get('slug');
    const admin = searchParams.get('admin');

    if (slug) {
      const service = await prisma.service.findUnique({
        where: { slug },
        include: {
          industries: {
            include: {
              industry: true,
            },
          },
        },
      });

      if (!service) {
        return NextResponse.json({ error: 'Service not found' }, { status: 404 });
      }

      if (service.status === 'DRAFT' && admin !== 'true') {
        const session = await getSession();
        if (!session || !hasAccess(session.role, ['ADMIN_CONTENT'])) {
          return NextResponse.json({ error: 'Unauthorized to view draft service' }, { status: 403 });
        }
      }

      return NextResponse.json(service);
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

    const services = await prisma.service.findMany({
      where,
      orderBy: { title: 'asc' },
    });

    return NextResponse.json(services);
  } catch (error) {
    console.error('Failed to fetch services:', error);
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
      title,
      slug,
      shortDescription,
      fullDescription,
      icon,
      bannerImage,
      galleryImages,
      features,
      benefits,
      process,
      status,
      seoTitle,
      seoDescription,
      seoKeywords,
      industryIds, // Array of industry ids to link
    } = await request.json();

    if (!title || !slug || !shortDescription || !fullDescription) {
      return NextResponse.json({ error: 'Required fields missing' }, { status: 400 });
    }

    const existing = await prisma.service.findUnique({
      where: { slug },
    });

    if (existing) {
      return NextResponse.json({ error: 'Slug already in use' }, { status: 400 });
    }

    // Create service and link industries in join table
    const service = await prisma.service.create({
      data: {
        title,
        slug: slug.toLowerCase().trim(),
        shortDescription,
        fullDescription,
        icon,
        bannerImage,
        galleryImages: galleryImages || [],
        features: features || [],
        benefits: benefits || [],
        process: process || [],
        status: status || 'DRAFT',
        seoTitle,
        seoDescription,
        seoKeywords,
        industries: {
          create: (industryIds || []).map((indId: string) => ({
            industry: { connect: { id: indId } },
          })),
        },
      },
    });

    return NextResponse.json(service, { status: 201 });
  } catch (error) {
    console.error('Failed to create service:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
