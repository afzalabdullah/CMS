import { prisma } from '@/lib/prisma';
import { getSession, hasAccess } from '@/lib/auth';
import { NextResponse } from 'next/server';

// GET menus list
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const all = searchParams.get('all'); // If true, return inactive items as well for admin

    const where: any = {};
    if (all !== 'true') {
      where.isActive = true;
    } else {
      const session = await getSession();
      if (!session || !hasAccess(session.role, ['ADMIN_CONTENT'])) {
        where.isActive = true; // restricted to active only if not admin
      }
    }

    const menus = await prisma.menu.findMany({
      where,
      orderBy: { order: 'asc' },
    });

    // Structure into hierarchies: parent-child links
    const rootMenus = menus.filter((m: any) => !m.parentId);
    const childMenus = menus.filter((m: any) => m.parentId);

    const structured = rootMenus.map((parent: any) => {
      return {
        ...parent,
        children: childMenus
          .filter((child: any) => child.parentId === parent.id)
          .sort((a: any, b: any) => a.order - b.order),
      };
    });

    return NextResponse.json(structured);
  } catch (error) {
    console.error('Failed to fetch menus:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST create menu item
export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || !hasAccess(session.role, ['ADMIN_CONTENT'])) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { label, parentId, url, order, openInNewTab, isActive } = await request.json();

    if (!label || !url) {
      return NextResponse.json({ error: 'Label and URL are required' }, { status: 400 });
    }

    const newMenuItem = await prisma.menu.create({
      data: {
        label,
        parentId: parentId || null,
        url,
        order: order || 0,
        openInNewTab: !!openInNewTab,
        isActive: isActive !== false,
      },
    });

    return NextResponse.json(newMenuItem, { status: 201 });
  } catch (error) {
    console.error('Failed to create menu item:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT batch update menu order and parentIds
export async function PUT(request: Request) {
  try {
    const session = await getSession();
    if (!session || !hasAccess(session.role, ['ADMIN_CONTENT'])) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { items } = await request.json(); // Array of { id, order, parentId }

    if (!Array.isArray(items)) {
      return NextResponse.json({ error: 'Items array required' }, { status: 400 });
    }

    // Run updates in transaction
    const updatePromises = items.map((item) =>
      prisma.menu.update({
        where: { id: item.id },
        data: {
          order: item.order,
          parentId: item.parentId || null,
        },
      })
    );

    await prisma.$transaction(updatePromises);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to update menus order:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
