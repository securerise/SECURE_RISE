import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { connectToDatabase } from '@/lib/mongodb';
import { getUserByAuth } from '@/lib/bot-helpers';
import { serializeReport, TELEGRAM_REPORTS } from '@/lib/telegram-reports';

export const dynamic = 'force-dynamic';

const ACCOUNT_MODES = new Set(['demo', 'live']);

/**
 * The signed-in user's private completion-report library.
 * Launch announcements are admin/channel-only and never returned here.
 */
export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser?.userId) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const db = await connectToDatabase();
    const user = await getUserByAuth(db, authUser);
    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }
    const userId = String(user._id);

    const filter: Record<string, unknown> = {
      userId,
      reportType: 'completion',
      'image.fileId': { $exists: true, $nin: [null, ''] },
    };
    const mode = request.nextUrl.searchParams.get('accountMode');
    if (mode && ACCOUNT_MODES.has(mode)) filter.accountMode = mode;

    const reports = await db
      .collection(TELEGRAM_REPORTS)
      .find(filter, {
        projection: {
          payload: 0,
          caption: 0,
          telegramDeliveryError: 0,
          generationError: 0,
          publicationError: 0,
          approvalHistory: 0,
        },
      })
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray();

    return NextResponse.json({
      success: true,
      reports: reports.map((r) => ({
        ...serializeReport(r),
        imageUrl: `/api/user/trading-reports/${r._id}/image`,
      })),
    });
  } catch (error) {
    console.error('User trading reports error:', error);
    return NextResponse.json({ success: false, error: 'Failed to load reports' }, { status: 500 });
  }
}
