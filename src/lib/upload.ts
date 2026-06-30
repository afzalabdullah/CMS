import { prisma } from '@/lib/prisma';
import fs from 'fs/promises';
import path from 'path';

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads');

export interface UploadResult {
  id: string;
  filename: string;
  filepath: string;
  filetype: string;
  filesize: number;
}

/**
 * Validates and saves a file locally, recording it in the MediaFile DB table.
 */
export async function uploadFile(file: File): Promise<UploadResult> {
  // 1. Ensure directory exists
  try {
    await fs.access(UPLOAD_DIR);
  } catch {
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
  }

  // 2. Validate file size and type
  const MAX_SIZE = 10 * 1024 * 1024; // 10MB limit
  if (file.size > MAX_SIZE) {
    throw new Error('File size exceeds the 10MB limit');
  }

  // Allow images and documents (PDF, Docx, etc.)
  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/svg+xml',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];

  if (!allowedTypes.includes(file.type)) {
    throw new Error('Unsupported file type');
  }

  // 3. Generate unique filename to prevent collision
  const timestamp = Date.now();
  const fileExtension = path.extname(file.name);
  const cleanBaseName = path.basename(file.name, fileExtension).replace(/[^a-z0-9]/gi, '_').toLowerCase();
  const uniqueName = `${cleanBaseName}_${timestamp}${fileExtension}`;
  const absolutePath = path.join(UPLOAD_DIR, uniqueName);
  const webPath = `/uploads/${uniqueName}`;

  // 4. Save to disk
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  await fs.writeFile(absolutePath, buffer);

  // 5. Save metadata to DB
  const mediaFile = await prisma.mediaFile.create({
    data: {
      filename: file.name,
      filepath: webPath,
      filetype: file.type,
      filesize: file.size,
    },
  });

  return {
    id: mediaFile.id,
    filename: mediaFile.filename,
    filepath: mediaFile.filepath,
    filetype: mediaFile.filetype,
    filesize: mediaFile.filesize,
  };
}

/**
 * Delete a media file from disk and DB
 */
export async function deleteFile(id: string): Promise<void> {
  const mediaFile = await prisma.mediaFile.findUnique({
    where: { id },
  });

  if (!mediaFile) {
    throw new Error('File not found in database');
  }

  // Delete from disk
  const absolutePath = path.join(process.cwd(), 'public', mediaFile.filepath);
  try {
    await fs.unlink(absolutePath);
  } catch (err) {
    console.warn(`File could not be deleted from disk: ${absolutePath}. It may have already been removed.`, err);
  }

  // Delete from DB
  await prisma.mediaFile.delete({
    where: { id },
  });
}
