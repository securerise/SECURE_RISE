import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdmin } from '@/lib/admin-auth';
import { ObjectId } from 'mongodb';

export async function GET(request: NextRequest) {
  try {
    const auth = await authenticateAdmin(request);
    if (auth.error || !auth.db) {
      return NextResponse.json(
        { error: auth.error || 'Authentication failed' },
        { status: auth.status }
      );
    }

    const contactMessagesCollection = auth.db.collection('contactMessages');

    const messages = await contactMessagesCollection
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    const formatted = messages.map((msg: any) => ({
      id: msg._id.toString(),
      firstName: msg.firstName,
      lastName: msg.lastName,
      email: msg.email,
      contactReason: msg.contactReason,
      message: msg.message,
      status: msg.status || 'new',
      replies: (msg.replies || []).map((r: any) => ({
        adminEmail: r.adminEmail,
        message: r.message,
        sentAt: r.sentAt,
      })),
      createdAt: msg.createdAt,
      updatedAt: msg.updatedAt,
    }));

    return NextResponse.json({ success: true, messages: formatted });
  } catch (error) {
    console.error('Fetch contact messages error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch contact messages' },
      { status: 500 }
    );
  }
}
