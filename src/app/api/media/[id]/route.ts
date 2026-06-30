import { deleteFile } from '@/lib/upload';
import { getSession, hasAccess } from '@/lib/auth';
import { NextResponse } from 'next/server';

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

    await deleteFile(id);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Failed to delete media file:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
