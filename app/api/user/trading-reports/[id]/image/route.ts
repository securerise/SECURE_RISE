import { NextRequest, NextResponse } from 'next/server';
import { GridFSBucket, ObjectId } from 'mongodb';
import { getAuthUser } from '@/lib/auth';
import { connectToDatabase } from '@/lib/mongodb';
import { getUserByAuth } from '@/lib/bot-helpers';
import { REPORT_GRIDFS_BUCKET, TELEGRAM_REPORTS } from '@/lib/telegram-reports';

export const dynamic = 'force-dynamic';

/** Streams a report image — only to the report's owning user. */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser?.userId) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: 'Invalid report id' }, { status: 400 });
    }
    const db = await connectToDatabase();
    const user = await getUserByAuth(db, authUser);
    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    const report = await db.collection(TELEGRAM_REPORTS).findOne(
      {
        _id: new ObjectId(id),
        userId: String(user._id),
        reportType: 'completion',
      },
      { projection: { 'image.fileId': 1, 'image.mimeType': 1 } }
    );
    const fileId = report?.image?.fileId;
    if (!fileId) {
      return NextResponse.json({ success: false, error: 'Report image not generated yet' }, { status: 404 });
    }

    const bucket = new GridFSBucket(db, { bucketName: REPORT_GRIDFS_BUCKET });
    const stream = bucket.openDownloadStream(fileId instanceof ObjectId ? fileId : new ObjectId(String(fileId)));
    const chunks: Buffer[] = [];
    await new Promise<void>((resolve, reject) => {
      stream.on('data', (chunk: Buffer) => chunks.push(chunk));
      stream.on('end', () => resolve());
      stream.on('error', reject);
    });
    const buffer = Buffer.concat(chunks);

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type': report?.image?.mimeType || 'image/png',
        'Content-Length': String(buffer.length),
        'Cache-Control': 'private, max-age=300',
      },
    });
  } catch (error) {
    console.error('User trading report image error:', error);
    return NextResponse.json({ success: false, error: 'Failed to load report image' }, { status: 500 });
  }
}
