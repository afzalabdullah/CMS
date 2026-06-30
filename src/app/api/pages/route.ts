import { prisma } from '@/lib/prisma';
import { getSession, hasAccess } from '@/lib/auth';
import { NextResponse } from 'next/server';

// GET all pages or filter by slug
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get('slug');
    const status = searchParams.get('status'); // DRAFT or PUBLISHED

    if (slug) {
      const page = await prisma.page.findUnique({
        where: { slug },
      });

      if (!page) {
        return NextResponse.json({ error: 'Page not found' }, { status: 404 });
      }

      // If page is draft, make sure user is admin
      if (page.status === 'DRAFT') {
        const session = await getSession();
        if (!session || !hasAccess(session.role, ['ADMIN_CONTENT'])) {
          return NextResponse.json({ error: 'Unauthorized to view draft page' }, { status: 403 });
        }
      }

      return NextResponse.json(page);
    }

    // Default filters
    const where: any = {};
    if (status) {
      where.status = status;
    } else {
      // If not admin, only show PUBLISHED
      const session = await getSession();
      if (!session || !hasAccess(session.role, ['ADMIN_CONTENT'])) {
        where.status = 'PUBLISHED';
      }
    }

    const pages = await prisma.page.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(pages);
  } catch (error) {
    console.error('Failed to fetch pages:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST create page (Admin content manager allowed)
export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || !hasAccess(session.role, ['ADMIN_CONTENT'])) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { title, slug, content, bannerImage, status, seoTitle, seoDescription, seoKeywords } = await request.json();

    if (!title || !slug || !content) {
      return NextResponse.json({ error: 'Title, slug, and content are required' }, { status: 400 });
    }

    // Validate slug uniqueness
    const existingPage = await prisma.page.findUnique({
      where: { slug },
    });

    if (existingPage) {
      return NextResponse.json({ error: 'Slug must be unique. This slug already exists.' }, { status: 400 });
    }

    const newPage = await prisma.page.create({
      data: {
        title,
        slug: slug.toLowerCase().trim().replace(/^\//, ''), // remove leading slash
        content,
        bannerImage,
        status: status || 'DRAFT',
        seoTitle,
        seoDescription,
        seoKeywords,
      },
    });

    return NextResponse.json(newPage, { status: 201 });
  } catch (error) {
    console.error('Failed to create page:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
