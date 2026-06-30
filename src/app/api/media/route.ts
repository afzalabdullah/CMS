import { prisma } from '@/lib/prisma';
import { getSession, hasAccess } from '@/lib/auth';
import { uploadFile } from '@/lib/upload';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const session = await getSession();
    if (!session || !hasAccess(session.role, ['ADMIN_CONTENT'])) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const files = await prisma.mediaFile.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(files);
  } catch (error) {
    console.error('Failed to fetch media files:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    // Allow HR users to upload CVs as well, or restrict media library upload to Admin
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const savedFile = await uploadFile(file);

    return NextResponse.json(savedFile, { status: 201 });
  } catch (error: any) {
    console.error('Failed to upload file:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
