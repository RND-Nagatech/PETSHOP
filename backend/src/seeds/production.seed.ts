import { connect, disconnect, model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { UserSchema } from '../database/schemas/user.schema';

async function run() {
  if (process.env.NODE_ENV !== 'production') {
    throw new Error('Production seed can only run in production');
  }

  const email = process.env.BOOTSTRAP_SUPERADMIN_EMAIL;
  const password = process.env.BOOTSTRAP_SUPERADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error('Missing bootstrap credentials');
  }

  const uri = process.env.MONGO_URI!;
  await connect(uri);
  const UserModel = model('User', UserSchema);
  const passwordHash = await bcrypt.hash(password, 10);

  await UserModel.updateOne(
    { email },
    {
      $set: {
        fullName: 'Super Admin',
        username: 'superadmin',
        email,
        passwordHash,
        roles: ['Super Admin'],
        isActive: true,
      },
    },
    { upsert: true },
  );

  await disconnect();
  console.log('Production seed completed');
}

void run();
