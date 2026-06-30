import { prisma } from '@/lib/prisma';
import { getSession, hasAccess } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || !hasAccess(session.role, ['ADMIN_CONTENT'])) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await request.json();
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
      industryIds,
    } = body;

    const existing = await prisma.service.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }

    // Check slug collision
    if (slug !== existing.slug) {
      const slugCollision = await prisma.service.findUnique({
        where: { slug },
      });
      if (slugCollision) {
        return NextResponse.json({ error: 'Slug already in use' }, { status: 400 });
      }
    }

    // Delete existing industry links
    await prisma.industryService.deleteMany({
      where: { serviceId: id },
    });

    // Update service and create new industry links
    const updated = await prisma.service.update({
      where: { id },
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

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Failed to update service:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || !hasAccess(session.role, ['ADMIN_CONTENT'])) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await context.params;

    await prisma.service.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete service:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
