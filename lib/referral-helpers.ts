import { Db, ObjectId } from 'mongodb';
import { UserXP } from '@/lib/models/UserXP';

export const REFERRAL_XP_REWARD = 100;

interface ReferredInfo {
  username?: string;
  email?: string;
}

/**
 * Attributes a newly created account to the referrer identified by `refCode`
 * (the referrer's user ID, or username as a fallback).
 *
 * Records the referral in three places:
 *  - users.referrals        -> array of referred user IDs on the referrer's doc
 *  - referrals collection   -> one doc per referral carrying xpEarned (drives referral XP balance)
 *  - userxp collection      -> referrals sub-array on the referrer's XP doc
 *
 * Never throws for expected failure modes; caller should still wrap in try/catch.
 */
export async function attributeReferral(
  db: Db,
  referredUserId: ObjectId,
  refCode?: string | null,
  referred?: ReferredInfo
) {
  if (!refCode) return;

  const code = refCode.trim();
  if (!code) return;

  // Resolve referrer: referral links carry the user ID, but accept username too
  let referrer: { _id: ObjectId } | null = null;
  try {
    referrer = await db.collection('users').findOne({ _id: new ObjectId(code) });
  } catch {
    referrer = null;
  }
  if (!referrer) {
    referrer = await db.collection('users').findOne({ username: code });
  }
  if (!referrer) return;

  const referrerId = referrer._id;

  // No self-referrals
  if (referrerId.equals(referredUserId)) return;

  // One referral record per referred user
  const alreadyRecorded = await db.collection('referrals').findOne({
    userId: referrerId,
    referredUserId,
  });
  if (alreadyRecorded) return;

  const now = new Date();
  const referredUsername = referred?.username;
  const referredEmail = referred?.email;

  // 1) User DB: store the ID of the person I referred
  await db.collection('users').updateOne(
    { _id: referrerId },
    {
      $addToSet: { referrals: referredUserId },
      $set: { updatedAt: now },
    }
  );

  // 2) Referrals collection: xpEarned feeds the referral XP balance
  await db.collection('referrals').insertOne({
    userId: referrerId,
    referredUserId,
    referredUsername,
    referredEmail,
    xpEarned: REFERRAL_XP_REWARD,
    status: 'qualified',
    createdAt: now,
  });

  // 3) UserXP DB: record the referral on the referrer's XP doc
  await db.collection<UserXP>('userxp').updateOne(
    { userId: referrerId },
    {
      $push: {
        referrals: {
          referredUserId,
          referredUsername,
          referredEmail,
          xpEarned: REFERRAL_XP_REWARD,
          createdAt: now,
        },
      },
      $set: { updatedAt: now },
      $setOnInsert: {
        userId: referrerId,
        totalXP: 0,
        achievementsUnlocked: [],
        dailyClaims: [],
        currentStreak: 0,
        longestStreak: 0,
        createdAt: now,
      },
    },
    { upsert: true }
  );
}
