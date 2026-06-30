import { prisma } from '@/lib/prisma';
import { getSession, hasAccess } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get('slug');
    const admin = searchParams.get('admin');

    if (slug) {
      const product = await prisma.product.findUnique({
        where: { slug },
      });

      if (!product) {
        return NextResponse.json({ error: 'Product not found' }, { status: 404 });
      }

      if (product.status === 'DRAFT' && admin !== 'true') {
        const session = await getSession();
        if (!session || !hasAccess(session.role, ['ADMIN_CONTENT'])) {
          return NextResponse.json({ error: 'Unauthorized to view draft product' }, { status: 403 });
        }
      }

      return NextResponse.json(product);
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

    const products = await prisma.product.findMany({
      where,
      orderBy: { name: 'asc' },
    });

    return NextResponse.json(products);
  } catch (error) {
    console.error('Failed to fetch products:', error);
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
    } = await request.json();

    if (!name || !category || !slug || !shortDescription || !fullDescription) {
      return NextResponse.json({ error: 'Required fields missing' }, { status: 400 });
    }

    const existing = await prisma.product.findUnique({
      where: { slug },
    });

    if (existing) {
      return NextResponse.json({ error: 'Slug already in use' }, { status: 400 });
    }

    const product = await prisma.product.create({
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

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error('Failed to create product:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
