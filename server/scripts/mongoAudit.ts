/**
 * MongoDB auth audit — run: npx ts-node scripts/mongoAudit.ts
 * Prints users + verification_otps samples and exact query shapes used by login.
 */
import dotenv from 'dotenv';
import path from 'path';
import mongoose from 'mongoose';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI;

async function main() {
  if (!MONGO_URI) {
    console.error('MONGO_URI not set');
    process.exit(1);
  }

  await mongoose.connect(MONGO_URI);
  const db = mongoose.connection.db!;
  const users = db.collection('users');
  const otps = db.collection('verification_otps');
  const emailOtps = db.collection('emailotps');

  console.log('\n=== users collection ===');
  const userCount = await users.countDocuments();
  console.log('count:', userCount);

  const sampleUsers = await users
    .find({})
    .project({
      name: 1,
      email: 1,
      username: 1,
      mobileNumber: 1,
      phone: 1,
      role: 1,
      emailVerified: 1,
      password: { $substr: ['$password', 0, 7] },
      createdAt: 1,
    })
    .limit(10)
    .toArray();

  for (const u of sampleUsers) {
    console.log(JSON.stringify({ ...u, passwordPrefix: u.password }, null, 2));
  }

  console.log('\n=== verification_otps collection ===');
  const otpCount = await otps.countDocuments();
  console.log('count:', otpCount);
  const pendingOtps = await otps.find({}).limit(5).toArray();
  for (const o of pendingOtps) {
    console.log(
      JSON.stringify(
        {
          email: o.email,
          expiresAt: o.expiresAt,
          name: o.name,
          mobileNumber: o.mobileNumber,
          username: o.username,
          attempts: o.attempts,
          hasPasswordHash: Boolean(o.passwordHash),
        },
        null,
        2,
      ),
    );
  }

  console.log('\n=== emailotps collection (legacy backend) ===');
  const legacyCount = await emailOtps.countDocuments().catch(() => 0);
  console.log('count:', legacyCount);

  // Duplicate email casing check
  const emailsWithUpper = await users
    .find({ email: { $regex: /[A-Z]/ } })
    .project({ email: 1 })
    .limit(5)
    .toArray();
  console.log('\nusers with uppercase in email:', emailsWithUpper.length, emailsWithUpper);

  // Users with email but no password hash prefix
  const noBcrypt = await users
    .find({
      email: { $exists: true, $ne: null },
      $or: [
        { password: { $exists: false } },
        { password: null },
        { password: '' },
        { password: { $not: /^\$2[aby]\$/ } },
      ],
    })
    .project({ email: 1, password: { $substr: ['$password', 0, 20] } })
    .limit(10)
    .toArray();
  console.log('\nusers with missing or non-bcrypt password:', noBcrypt.length);
  noBcrypt.forEach((u) => console.log(JSON.stringify(u)));

  console.log('\n=== login query examples ===');
  const testEmail = 'test@example.com';
  console.log('email login:', JSON.stringify({ email: testEmail.toLowerCase() }));
  console.log('mobile login:', JSON.stringify({ $or: [{ mobileNumber: '9876543210' }, { phone: '9876543210' }] }));
  console.log('username login:', JSON.stringify({ username: 'sample_user' }));

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
