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
      categoryId,
      featuredImage,
      shortDescription,
      fullContent,
      author,
      publishDate,
      status,
      seoTitle,
      seoDescription,
      seoKeywords,
    } = body;

    const existing = await prisma.blog.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Blog not found' }, { status: 404 });
    }

    if (slug !== existing.slug) {
      const slugCollision = await prisma.blog.findUnique({
        where: { slug },
      });
      if (slugCollision) {
        return NextResponse.json({ error: 'Slug already in use' }, { status: 400 });
      }
    }

    const updated = await prisma.blog.update({
      where: { id },
      data: {
        title,
        slug: slug.toLowerCase().trim(),
        categoryId,
        featuredImage,
        shortDescription,
        fullContent,
        author,
        publishDate: publishDate ? new Date(publishDate) : undefined,
        status: status || 'DRAFT',
        seoTitle,
        seoDescription,
        seoKeywords,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Failed to update blog:', error);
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

    await prisma.blog.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete blog:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
