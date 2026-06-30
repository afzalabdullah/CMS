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
      category,
      slug,
      shortDescription,
      fullDescription,
      images,
      specifications,
      brochureUrl,
      status,
      seoTitle,
      seoDescription,
      seoKeywords,
    } = body;

    const existing = await prisma.product.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    if (slug !== existing.slug) {
      const slugCollision = await prisma.product.findUnique({
        where: { slug },
      });
      if (slugCollision) {
        return NextResponse.json({ error: 'Slug already in use' }, { status: 400 });
      }
    }

    const updated = await prisma.product.update({
      where: { id },
      data: {
        name,
        category,
        slug: slug.toLowerCase().trim(),
        shortDescription,
        fullDescription,
        images: images || [],
        specifications: specifications || {},
        brochureUrl,
        status: status || 'DRAFT',
        seoTitle,
        seoDescription,
        seoKeywords,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Failed to update product:', error);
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

    await prisma.product.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete product:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
