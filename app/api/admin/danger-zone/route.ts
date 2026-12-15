import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdmin } from '@/lib/admin-auth';
import { describeCollection } from '@/lib/collection-descriptions';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const auth = await authenticateAdmin(request);
    if (auth.error || !auth.db) {
      return NextResponse.json(
        { success: false, error: auth.error || 'Database connection failed' },
        { status: auth.status }
      );
    }

    const collections = await auth.db.listCollections().toArray();

    const result = await Promise.all(
      collections
        .map((c) => c.name)
        .filter((name) => !name.startsWith('system.'))
        .sort()
        .map(async (name) => {
          try {
            const count = await auth.db!.collection(name).estimatedDocumentCount();
            return {
              name,
              count,
              description: describeCollection(name),
            };
          } catch {
            return { name, count: -1, description: describeCollection(name) };
          }
        })
    );

    return NextResponse.json({ success: true, collections: result });
  } catch (error) {
    console.error('Danger zone list error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to list collections' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const auth = await authenticateAdmin(request);
    if (auth.error || !auth.db) {
      return NextResponse.json(
        { success: false, error: auth.error || 'Database connection failed' },
        { status: auth.status }
      );
    }

    const body = await request.json().catch(() => null);
    const names: unknown = body?.collections;

    if (!Array.isArray(names) || names.length === 0 || names.some((n) => typeof n !== 'string')) {
      return NextResponse.json(
        { success: false, error: 'Provide a non-empty "collections" array of names' },
        { status: 400 }
      );
    }

    const safe = (names as string[])
      .map((n) => n.trim())
      .filter((n) => n.length > 0 && !n.startsWith('system.'))
      .slice(0, 200);

    if (safe.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No valid collections to delete' },
        { status: 400 }
      );
    }

    const results = await Promise.all(
      safe.map(async (name) => {
        try {
          const res = await auth.db!.collection(name).deleteMany({});
          return { name, deleted: res.deletedCount, error: null as string | null };
        } catch (e: any) {
          return { name, deleted: 0, error: e?.message || 'Delete failed' };
        }
      })
    );

    return NextResponse.json({ success: true, results });
  } catch (error) {
    console.error('Danger zone delete error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete collections' },
      { status: 500 }
    );
  }
}
