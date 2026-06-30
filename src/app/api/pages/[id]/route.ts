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
    const { title, slug, content, bannerImage, status, seoTitle, seoDescription, seoKeywords } = body;

    if (!title || !slug || !content) {
      return NextResponse.json({ error: 'Title, slug, and content are required' }, { status: 400 });
    }

    const existingPage = await prisma.page.findUnique({
      where: { id },
    });

    if (!existingPage) {
      return NextResponse.json({ error: 'Page not found' }, { status: 404 });
    }

    // Check slug collision
    if (slug !== existingPage.slug) {
      const slugCollision = await prisma.page.findUnique({
        where: { slug },
      });
      if (slugCollision) {
        return NextResponse.json({ error: 'Slug is already in use by another page' }, { status: 400 });
      }
    }

    const updatedPage = await prisma.page.update({
      where: { id },
      data: {
        title,
        slug: slug.toLowerCase().trim().replace(/^\//, ''),
        content,
        bannerImage,
        status: status || 'DRAFT',
        seoTitle,
        seoDescription,
        seoKeywords,
      },
    });

    return NextResponse.json(updatedPage);
  } catch (error) {
    console.error('Failed to update page:', error);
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

    const page = await prisma.page.findUnique({
      where: { id },
    });

    if (!page) {
      return NextResponse.json({ error: 'Page not found' }, { status: 404 });
    }

    if (page.type === 'SYSTEM') {
      return NextResponse.json({ error: 'System pages cannot be deleted' }, { status: 400 });
    }

    await prisma.page.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete page:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
