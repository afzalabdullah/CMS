import { prisma } from '@/lib/prisma';
import { getSession, hasAccess } from '@/lib/auth';
import { NextResponse } from 'next/server';

// GET all sections for homepage admin panel
export async function GET() {
  try {
    const sections = await prisma.homepageSection.findMany({
      orderBy: { order: 'asc' },
    });

    const stats = await prisma.statsCounter.findMany({
      orderBy: { order: 'asc' },
    });

    const partners = await prisma.partner.findMany({
      orderBy: { order: 'asc' },
    });

    const testimonials = await prisma.testimonial.findMany({
      orderBy: { order: 'asc' },
    });

    return NextResponse.json({
      sections,
      stats,
      partners,
      testimonials,
    });
  } catch (error) {
    console.error('Failed to load homepage builder config:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT update a specific homepage section (admin only)
export async function PUT(request: Request) {
  try {
    const session = await getSession();
    if (!session || !hasAccess(session.role, ['ADMIN_CONTENT'])) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id, title, subtitle, description, image, buttonText, buttonLink, order, isActive } = await request.json();

    if (!id) {
      return NextResponse.json({ error: 'Section ID is required' }, { status: 400 });
    }

    const updatedSection = await prisma.homepageSection.update({
      where: { id },
      data: {
        title,
        subtitle,
        description,
        image,
        buttonText,
        buttonLink,
        order: order !== undefined ? order : undefined,
        isActive: isActive !== undefined ? isActive : undefined,
      },
    });

    return NextResponse.json(updatedSection);
  } catch (error) {
    console.error('Failed to update homepage section:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
