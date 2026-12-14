import { NextRequest, NextResponse } from 'next/server';
import { GridFSBucket, ObjectId } from 'mongodb';
import { getReportAdminContext, REPORT_GRIDFS_BUCKET, TELEGRAM_REPORTS } from '@/lib/telegram-reports';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = await getReportAdminContext(request);
    if (ctx.status !== 200) {
      return NextResponse.json({ success: false, error: ctx.error }, { status: ctx.status });
    }
    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: 'Invalid report id' }, { status: 400 });
    }
    const report = await ctx.db.collection(TELEGRAM_REPORTS).findOne(
      { _id: new ObjectId(id) },
      { projection: { 'image.fileId': 1, 'image.mimeType': 1 } }
    );
    const fileId = report?.image?.fileId;
    if (!fileId) {
      return NextResponse.json({ success: false, error: 'Report image not generated yet' }, { status: 404 });
    }

    const bucket = new GridFSBucket(ctx.db, { bucketName: REPORT_GRIDFS_BUCKET });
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
    console.error('Telegram report image error:', error);
    return NextResponse.json({ success: false, error: 'Failed to load report image' }, { status: 500 });
  }
}
