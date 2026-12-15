import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdmin } from '@/lib/admin-auth';
import { sendContactReplyEmail } from '@/lib/email';
import { ObjectId } from 'mongodb';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await authenticateAdmin(request);
    if (auth.error || !auth.db) {
      return NextResponse.json(
        { error: auth.error || 'Authentication failed' },
        { status: auth.status }
      );
    }

    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid message id' }, { status: 400 });
    }

    const { message } = await request.json();
    if (!message || typeof message !== 'string' || !message.trim()) {
      return NextResponse.json({ error: 'Reply message is required' }, { status: 400 });
    }
    if (message.trim().length > 5000) {
      return NextResponse.json({ error: 'Reply is too long' }, { status: 400 });
    }

    const contactMessagesCollection = auth.db.collection('contactMessages');
    const doc = await contactMessagesCollection.findOne({ _id: new ObjectId(id) });

    if (!doc) {
      return NextResponse.json({ error: 'Message not found' }, { status: 404 });
    }

    const replyText = message.trim();
    const adminEmail = auth.user?.email || 'admin';

    // Send the reply email to the person who submitted the contact form
    await sendContactReplyEmail(doc.email, {
      firstName: doc.firstName,
      subject: `Re: ${doc.contactReason}`,
      body: replyText,
    });

    const now = new Date();
    await contactMessagesCollection.updateOne(
      { _id: new ObjectId(id) },
      {
        $push: {
          replies: {
            adminEmail,
            message: replyText,
            sentAt: now,
          } as any,
        },
        $set: {
          status: 'replied',
          updatedAt: now,
        },
      }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Send contact reply error:', error);
    return NextResponse.json(
      { error: 'Failed to send reply email' },
      { status: 500 }
    );
  }
}
