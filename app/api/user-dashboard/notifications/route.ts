import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { connectToDatabase } from '@/lib/mongodb';
import { getAuthUser } from '@/lib/auth';

const getUser = async (request: NextRequest) => {
  const authUser = await getAuthUser(request);
  if (!authUser?.email) return null;

  const db = await connectToDatabase();
  return db.collection('users').findOne({ email: authUser.email });
};

export async function GET(request: NextRequest) {
  try {
    const user = await getUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = await connectToDatabase();
    const notifications = await db.collection('notifications')
      .find({ userId: user._id })
      .sort({ createdAt: -1 })
      .limit(200)
      .toArray();

    return NextResponse.json({
      success: true,
      notifications: notifications.map(n => ({
        ...n,
        _id: n._id?.toString(),
      })),
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    return NextResponse.json({ error: 'Failed to fetch notifications' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { id, all } = body;

    const db = await connectToDatabase();
    const notificationsCollection = db.collection('notifications');

    if (all) {
      await notificationsCollection.updateMany(
        { userId: user._id, isRead: false },
        { $set: { isRead: true } }
      );
    } else if (id) {
      await notificationsCollection.updateOne(
        { _id: new ObjectId(id), userId: user._id },
        { $set: { isRead: true } }
      );
    } else {
      return NextResponse.json({ error: 'Missing notification id' }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Mark notification read error:', error);
    return NextResponse.json({ error: 'Failed to update notification' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const all = searchParams.get('all') === 'true';

    const db = await connectToDatabase();
    const notificationsCollection = db.collection('notifications');

    if (all) {
      await notificationsCollection.deleteMany({ userId: user._id });
    } else if (id) {
      await notificationsCollection.deleteOne({
        _id: new ObjectId(id),
        userId: user._id,
      });
    } else {
      return NextResponse.json({ error: 'Missing notification id' }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete notification error:', error);
    return NextResponse.json({ error: 'Failed to delete notification' }, { status: 500 });
  }
}
