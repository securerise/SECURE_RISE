/**
 * Cleanup orphaned user data.
 *
 * Scans every user-scoped collection for documents referencing user IDs that
 * no longer exist in the `users` collection (e.g. users deleted manually in
 * MongoDB Compass), deletes those orphaned docs, and pulls orphan IDs out of
 * the referral arrays on surviving users (users.referrals, userxp.referrals).
 *
 * Usage:
 *   node scripts/cleanup-deleted-users.js          # dry run (reports only)
 *   node scripts/cleanup-deleted-users.js --apply  # actually delete
 */

const { MongoClient, ObjectId } = require('mongodb');
require('dotenv').config({ path: '.env.local' });

const APPLY = process.argv.includes('--apply');

// Collections holding per-user data + the fields referencing a user.
// userId is ObjectId in most collections, hex string in chat/activity/bot ones.
const USER_SCOPED = [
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

const toHex = (v) => {
  if (v instanceof ObjectId) return v.toString();
  if (typeof v === 'string' && /^[a-fA-F0-9]{24}$/.test(v)) return v.toLowerCase();
  return null;
};

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI not found in .env.local');
    process.exit(1);
  }

  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db();

  try {
    // All existing user IDs
    const userIds = new Set(
      (await db.collection('users').distinct('_id')).map((id) => id.toString())
    );
    console.log(`Found ${userIds.size} users in 'users' collection\n`);

    const report = new Map(); // collection -> { deleted, orphanIds:Set }
    const orphanValues = []; // raw values for array pulls

    for (const { name, fields } of USER_SCOPED) {
      const collection = db.collection(name);

      for (const field of fields) {
        const values = await collection.distinct(field);
        const orphans = values.filter((v) => {
          const hex = toHex(v);
          return hex !== null && !userIds.has(hex);
        });
        if (orphans.length === 0) continue;

        // Count matching docs for the report
        const count = await collection.countDocuments({ [field]: { $in: orphans } });
        if (count === 0) continue;

        if (!report.has(name)) report.set(name, { deleted: 0, orphanIds: new Set() });
        const entry = report.get(name);
        entry.deleted += count;
        orphans.forEach((v) => entry.orphanIds.add(toHex(v)));
        orphanValues.push(...orphans);

        if (APPLY) {
          await collection.deleteMany({ [field]: { $in: orphans } });
        }
      }
    }

    // Referral arrays embedded in surviving users' docs
    const pullTargets = [...new Set(orphanValues)];
    let pulledUsers = 0;
    let pulledUserXp = 0;
    if (pullTargets.length) {
      if (APPLY) {
        for (const v of pullTargets) {
          const u = await db.collection('users').updateMany({}, { $pull: { referrals: v } });
          const x = await db.collection('userxp').updateMany({}, { $pull: { referrals: { referredUserId: v } } });
          pulledUsers += u.modifiedCount || 0;
          pulledUserXp += x.modifiedCount || 0;
        }
      } else {
        pulledUsers = await db.collection('users').countDocuments({ referrals: { $in: pullTargets } });
        pulledUserXp = await db.collection('userxp').countDocuments({ 'referrals.referredUserId': { $in: pullTargets } });
      }
    }

    console.log(APPLY ? '=== APPLIED ===' : '=== DRY RUN (pass --apply to delete) ===\n');
    if (report.size === 0) {
      console.log('No orphaned user data found. Database is clean.');
    } else {
      for (const [name, { deleted, orphanIds }] of report) {
        console.log(`${name}: ${deleted} orphaned doc(s) — missing user ids: ${[...orphanIds].join(', ')}`);
      }
      const total = [...report.values()].reduce((s, r) => s + r.deleted, 0);
      console.log(`\nTotal orphaned documents: ${total}`);
      console.log(`users.referrals entries to pull: ~${pulledUsers} doc(s)`);
      console.log(`userxp.referrals entries to pull: ~${pulledUserXp} doc(s)`);
    }
  } finally {
    await client.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
