import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import jwt from 'jsonwebtoken';
import QRCode from 'qrcode';
import clientPromise from '@/lib/mongodb';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://securerise.vercel.app';

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: 'No auth token found' },
        { status: 401 }
      );
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.NEXTAUTH_SECRET!) as {
        userId?: string;
        id?: string;
      };
    } catch {
      return NextResponse.json(
        { success: false, message: 'Invalid token' },
        { status: 401 }
      );
    }

    const userId = decoded.userId || decoded.id;
    if (!userId) {
      return NextResponse.json(
        { success: false, message: 'Invalid token' },
        { status: 401 }
      );
    }

    const client = await clientPromise;
    const db = client.db('secure-rise');
    const userObjectId = new ObjectId(userId);

    const user = await db.collection('users').findOne({ _id: userObjectId });
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      );
    }

    const referralLink = `${SITE_URL}/auth-page/register?ref=${userId}`;
    const qrCode = await QRCode.toDataURL(referralLink, {
      margin: 1,
      width: 480,
      color: { dark: '#000000', light: '#ffffff' },
    });

    const referralDocs = await db
      .collection('referrals')
      .find({ userId: userObjectId })
      .sort({ createdAt: -1 })
      .toArray();

    const stats = {
      invited: referralDocs.length,
      verified: referralDocs.filter((r) => ['verified', 'qualified'].includes(r.status)).length,
      qualified: referralDocs.filter((r) => r.status === 'qualified').length,
    };

    // Milestones live in the referralmilestones collection (seeded on first read)
    const milestonesCol = db.collection('referralmilestones');
    let milestoneDocs = await milestonesCol.find({}).sort({ referrals: 1 }).toArray();

    if (milestoneDocs.length === 0) {
      const defaults = [
        { title: 'First Milestone', referrals: 3, lp: 100, entries: 3, icon: 'user-plus' },
        { title: 'Building Momentum', referrals: 5, lp: 200, entries: 5, icon: 'users' },
        { title: 'Referral Pro', referrals: 10, lp: 500, entries: 15, icon: 'star' },
        { title: 'Prestige Ambassador', referrals: 25, lp: 1500, entries: 50, icon: 'heart-handshake' },
      ];
      await milestonesCol.insertMany(
        defaults.map((m) => ({ ...m, createdAt: new Date() }))
      );
      milestoneDocs = await milestonesCol.find({}).sort({ referrals: 1 }).toArray();
    }

    const milestones = milestoneDocs.map((m) => ({
      id: m._id.toString(),
      title: m.title,
      referrals: m.referrals,
      lp: m.lp,
      entries: m.entries,
      icon: m.icon,
      unlocked: stats.qualified >= m.referrals,
    }));

    // Look up referred users for avatars / display names
    const referredIds = referralDocs.map((r) => r.referredUserId).filter(Boolean);
    const referredUsers = await db
      .collection('users')
      .find({ _id: { $in: referredIds } })
      .project({ profileImage: 1, fullName: 1, username: 1 })
      .toArray();
    const referredById = new Map(referredUsers.map((u) => [u._id.toString(), u]));

    const referrals = referralDocs.map((r) => {
      const referredUser = r.referredUserId
        ? referredById.get(r.referredUserId.toString())
        : undefined;
      const profileImage = referredUser?.profileImage;
      const name =
        referredUser?.fullName ||
        r.referredUsername ||
        (r.referredEmail ? r.referredEmail.split('@')[0] : 'New member');
      return {
        id: r._id.toString(),
        name,
        avatar: profileImage || undefined,
        note: `Referred · +${r.xpEarned || 100} XP`,
        status: r.status === 'qualified' ? 'Qualified' : r.status === 'verified' ? 'Verified' : 'Invited',
        createdAt: r.createdAt,
      };
    });

    return NextResponse.json({
      success: true,
      data: {
        referralLink,
        qrCode,
        stats,
        milestones,
        referrals,
      },
    });
  } catch (error) {
    console.error('Error fetching referrals:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
