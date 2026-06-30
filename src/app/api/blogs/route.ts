import { prisma } from '@/lib/prisma';
import { getSession, hasAccess } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get('slug');
    const categorySlug = searchParams.get('category');
    const admin = searchParams.get('admin');

    // Fetch single blog detail by slug
    if (slug) {
      const blog = await prisma.blog.findUnique({
        where: { slug },
        include: { category: true },
      });

      if (!blog) {
        return NextResponse.json({ error: 'Blog not found' }, { status: 404 });
      }

      if (blog.status === 'DRAFT' && admin !== 'true') {
        const session = await getSession();
        if (!session || !hasAccess(session.role, ['ADMIN_CONTENT'])) {
          return NextResponse.json({ error: 'Unauthorized to view draft blog' }, { status: 403 });
        }
      }

      return NextResponse.json(blog);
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

    if (categorySlug) {
      where.category = { slug: categorySlug };
    }

    const blogs = await prisma.blog.findMany({
      where,
      include: { category: true },
      orderBy: { publishDate: 'desc' },
    });

    return NextResponse.json(blogs);
  } catch (error) {
    console.error('Failed to fetch blogs:', error);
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
    } = await request.json();

    if (!title || !slug || !categoryId || !shortDescription || !fullContent || !author) {
      return NextResponse.json({ error: 'Required fields missing' }, { status: 400 });
    }

    const existing = await prisma.blog.findUnique({
      where: { slug },
    });

    if (existing) {
      return NextResponse.json({ error: 'Slug already in use' }, { status: 400 });
    }

    const blog = await prisma.blog.create({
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

    return NextResponse.json(blog, { status: 201 });
  } catch (error) {
    console.error('Failed to create blog:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
