import { prisma } from '@/lib/prisma';
import { getSession, hasAccess } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || !hasAccess(session.role, ['ADMIN_CONTENT'])) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { label, value, icon, order, isActive } = await request.json();

    if (!label || !value) {
      return NextResponse.json({ error: 'Label and Value are required' }, { status: 400 });
    }

    const newStat = await prisma.statsCounter.create({
      data: {
        label,
        value,
        icon,
        order: order || 0,
        isActive: isActive !== false,
      },
    });

    return NextResponse.json(newStat, { status: 201 });
  } catch (error) {
    console.error('Failed to create stat:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getSession();
    if (!session || !hasAccess(session.role, ['ADMIN_CONTENT'])) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id, label, value, icon, order, isActive } = await request.json();

    if (!id || !label || !value) {
      return NextResponse.json({ error: 'ID, label, and value are required' }, { status: 400 });
    }

    const updatedStat = await prisma.statsCounter.update({
      where: { id },
      data: {
        label,
        value,
        icon,
        order: order !== undefined ? order : undefined,
        isActive: isActive !== undefined ? isActive : undefined,
      },
    });

    return NextResponse.json(updatedStat);
  } catch (error) {
    console.error('Failed to update stat:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getSession();
    if (!session || !hasAccess(session.role, ['ADMIN_CONTENT'])) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    await prisma.statsCounter.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete stat:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
