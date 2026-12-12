const { MongoClient } = require('mongodb');
require('dotenv').config({ path: '.env.local' });

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI not found in .env.local');
    process.exit(1);
  }

  const client = new MongoClient(uri);
  await client.connect();

  const db = client.db();
  const users = db.collection('users');

  // Only set fields that don't exist yet — never overwrite existing values
  const result = await users.updateMany(
    {
      $or: [
        { demoTradingBalance: { $exists: false } },
        { liveTradingBalance: { $exists: false } },
      ],
    },
    [
      {
        $set: {
          demoTradingBalance: {
            $ifNull: ['$demoTradingBalance', 10000],
          },
          liveTradingBalance: {
            $ifNull: ['$liveTradingBalance', 0],
          },
          updatedAt: new Date(),
        },
      },
    ]
  );

  console.log(`Matched ${result.matchedCount} user(s), modified ${result.modifiedCount}.`);

  const sample = await users.findOne(
    {},
    { projection: { username: 1, demoTradingBalance: 1, liveTradingBalance: 1 } }
  );
  console.log('Sample:', sample);

  await client.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
