import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
dotenv.config();

import User from './models/User.js';
import AuditLog from './models/AuditLog.js';

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB. Running seed...');

  const accounts = [
    {
      name: process.env.ADMIN_NAME || 'System Administrator',
      email: process.env.ADMIN_EMAIL || 'admin@careerforge.edu',
      password: process.env.ADMIN_PASSWORD || 'AdminPassword123!',
      role: 'admin',
    },
    {
      name: process.env.COORDINATOR_NAME || 'Placement Coordinator',
      email: process.env.COORDINATOR_EMAIL || 'coordinator@careerforge.edu',
      password: process.env.COORDINATOR_PASSWORD || 'CoordinatorPassword123!',
      role: 'coordinator',
    },
  ];

  for (const account of accounts) {
    const existing = await User.findOne({ email: account.email });
    if (existing) {
      console.log(`[SKIP] ${account.role} account already exists: ${account.email}`);
      continue;
    }

    const passwordHash = await bcrypt.hash(account.password, 10);
    const user = await User.create({ name: account.name, email: account.email, passwordHash, role: account.role });

    await AuditLog.create({
      actorId: user._id,
      actorRole: 'system',
      action: 'SEED_ACCOUNT_CREATED',
      entityType: 'User',
      entityId: user._id,
      metadata: { email: user.email, role: user.role },
    });

    console.log(`[OK] Created ${account.role}: ${account.email}`);
  }

  console.log('Seed complete.');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
