import { Db, ObjectId } from 'mongodb';
import { User } from '@/lib/models/User';
import { UserXP } from '@/lib/models/UserXP';

export interface CollectionCleanupResult {
  collection: string;
  deletedCount: number;
}

/**
 * Collections that store per-user data, with the fields that reference a user.
 * userId is stored as ObjectId in most collections and as a hex string in
 * chatConversations, userActivity, bot_configs, bot_activity_logs and
 * bot_transactions — every lookup tries both forms.
 */
export const USER_SCOPED_COLLECTIONS: { name: string; fields: string[] }[] = [
  { name: 'deposits', fields: ['userId'] },
  { name: 'withdrawals', fields: ['userId'] },
  { name: 'otherWithdrawals', fields: ['userId'] },
  { name: 'investments', fields: ['userId'] },
  { name: 'giftcards', fields: ['userId'] },
  { name: 'gifts', fields: ['senderId', 'receiverId'] },
  { name: 'kyc', fields: ['userId'] },
  { name: 'notifications', fields: ['userId'] },
  { name: 'predictions', fields: ['userId'] },
  { name: 'referrals', fields: ['userId', 'referredUserId'] },
  { name: 'userachievements', fields: ['userId'] },
  { name: 'userxp', fields: ['userId'] },
  { name: 'xpredemptions', fields: ['userId'] },
  { name: 'chatConversations', fields: ['userId'] },
  { name: 'userActivity', fields: ['userId'] },
  { name: 'bot_configs', fields: ['userId'] },
  { name: 'bot_activity_logs', fields: ['userId'] },
  { name: 'bot_transactions', fields: ['userId'] },
];

/** All storage forms a user id can take (ObjectId + hex string). */
export function userIdVariants(userId: string): (ObjectId | string)[] {
  const variants: (ObjectId | string)[] = [userId];
  try {
    variants.push(new ObjectId(userId));
  } catch {
    // not a valid ObjectId — string form only
  }
  return variants;
}

/**
 * Delete every document belonging to a user across all user-scoped
 * collections, and pull the user's id out of referral arrays on other
 * users' docs (users.referrals and userxp.referrals).
 * Does NOT delete the users doc itself — caller owns that.
 */
export async function deleteUserData(
  db: Db,
  userId: string
): Promise<CollectionCleanupResult[]> {
  const variants = userIdVariants(userId);
  const results: CollectionCleanupResult[] = [];

  for (const { name, fields } of USER_SCOPED_COLLECTIONS) {
    const or = fields.flatMap((field) => variants.map((v) => ({ [field]: v })));
    const res = await db.collection(name).deleteMany({ $or: or });
    results.push({ collection: name, deletedCount: res.deletedCount ?? 0 });
  }

  // Remove the deleted user's id from other users' referral lists
  for (const v of variants) {
    const id = v as ObjectId;
    await db
      .collection<User>('users')
      .updateMany({}, { $pull: { referrals: id } });
    await db
      .collection<UserXP>('userxp')
      .updateMany({}, { $pull: { referrals: { referredUserId: id } } });
  }

  return results;
}

const toHexIfObjectId = (value: unknown): string | null => {
  if (value instanceof ObjectId) return value.toString();
  if (typeof value === 'string' && /^[a-fA-F0-9]{24}$/.test(value)) return value.toLowerCase();
  return null;
};

export interface OrphanCleanupResult extends CollectionCleanupResult {
  orphanIds: string[];
}

/**
 * Scan every user-scoped collection for references to user ids that no
 * longer exist in the users collection, and delete those orphaned docs.
 * Also pulls orphan ids out of users.referrals / userxp.referrals arrays.
 */
export async function cleanupOrphanedUserData(db: Db): Promise<{
  results: OrphanCleanupResult[];
  pulledFromUsers: number;
  pulledFromUserXp: number;
}> {
  const userIds = new Set(
    (await db.collection('users').distinct('_id')).map((id) => id.toString())
  );

  const results: OrphanCleanupResult[] = [];
  const orphanObjectIds: ObjectId[] = [];
  const orphanStrings: string[] = [];

  for (const { name, fields } of USER_SCOPED_COLLECTIONS) {
    const collection = db.collection(name);

    for (const field of fields) {
      const values = await collection.distinct(field);
      const orphans = values.filter((v) => {
        const hex = toHexIfObjectId(v);
        return hex !== null && !userIds.has(hex);
      });
      if (orphans.length === 0) continue;

      const res = await collection.deleteMany({ [field]: { $in: orphans } });
      const deleted = res.deletedCount ?? 0;
      if (deleted === 0) continue;

      const existing = results.find((r) => r.collection === name);
      const orphanIds = orphans.map((v) => toHexIfObjectId(v)!).filter(Boolean);
      if (existing) {
        existing.deletedCount += deleted;
        existing.orphanIds = [...new Set([...existing.orphanIds, ...orphanIds])];
      } else {
        results.push({ collection: name, deletedCount: deleted, orphanIds });
      }

      for (const v of orphans) {
        if (v instanceof ObjectId) orphanObjectIds.push(v);
        else orphanStrings.push(String(v).toLowerCase());
      }
    }
  }

  // Pull orphan ids out of referral arrays on surviving users' docs
  let pulledFromUsers = 0;
  let pulledFromUserXp = 0;
  for (const v of [...orphanObjectIds, ...orphanStrings]) {
    const id = typeof v === 'string' ? v : (v as ObjectId);
    const u = await db
      .collection<User>('users')
      .updateMany({}, { $pull: { referrals: id as ObjectId } });
    pulledFromUsers += u.modifiedCount ?? 0;
    const x = await db
      .collection<UserXP>('userxp')
      .updateMany({}, { $pull: { referrals: { referredUserId: id as ObjectId } } });
    pulledFromUserXp += x.modifiedCount ?? 0;
  }

  return { results, pulledFromUsers, pulledFromUserXp };
}
