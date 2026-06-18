import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { storage } from '@/lib/firebase';

export async function POST(request: NextRequest) {
  const { image, filename } = await request.json();

  if (!image || typeof image !== 'string') {
    return NextResponse.json({ error: 'Image data is required' }, { status: 400 });
  }

  const matches = image.match(/^data:image\/([\w]+);base64,(.+)$/);
  if (!matches) {
    return NextResponse.json({ error: 'Invalid image data' }, { status: 400 });
  }

  const ext = matches[1];
  const data = Buffer.from(matches[2], 'base64');
  const name = filename || `${crypto.randomUUID()}.${ext}`;
  const filePath = `tasks/${crypto.randomUUID()}/${name}`;

  const bucket = storage();
  const file = bucket.file(filePath);

  await file.save(data, {
    metadata: { contentType: `image/${ext}` },
  });

  const [url] = await file.getSignedUrl({
    action: 'read',
    expires: '01-01-2100',
  });

  return NextResponse.json({ url }, { status: 201 });
}
