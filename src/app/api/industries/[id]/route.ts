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
    } = body;

    const existing = await prisma.industry.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Industry not found' }, { status: 404 });
    }

    if (slug !== existing.slug) {
      const slugCollision = await prisma.industry.findUnique({
        where: { slug },
      });
      if (slugCollision) {
        return NextResponse.json({ error: 'Slug already in use' }, { status: 400 });
      }
    }

    // Delete existing service links
    await prisma.industryService.deleteMany({
      where: { industryId: id },
    });

    // Update and create new links
    const updated = await prisma.industry.update({
      where: { id },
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

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Failed to update industry:', error);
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

    await prisma.industry.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete industry:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
