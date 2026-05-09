import { AppDataSource } from '../db.js';
import { User } from '../entities/User.js';
import { Otp } from '../entities/Otp.js';
import { BusinessAccount } from '../entities/BusinessAccount.js';
import { UserRole } from '@future-aistorage/shared';
import { env } from '../env.js';

const OTP_TTL_MS = 10 * 60 * 1000;

export async function requestOtp(input: {
  email: string;
  role?: UserRole;
  name?: string;
  businessName?: string;
}) {
  const users = AppDataSource.getRepository(User);
  const otps = AppDataSource.getRepository(Otp);
  const accounts = AppDataSource.getRepository(BusinessAccount);

  let user = await users.findOne({ where: { email: input.email } });
  if (!user) {
    let businessAccountId: string | null = null;
    if (input.role === UserRole.BUSINESS) {
      const acc = accounts.create({ name: input.businessName ?? input.email });
      const saved = await accounts.save(acc);
      businessAccountId = saved.id;
    }
    user = users.create({
      email: input.email,
      name: input.name ?? input.email.split('@')[0]!,
      role: input.role ?? UserRole.CONSUMER,
      businessAccountId,
    });
    await users.save(user);
  }

  const code = String(Math.floor(100000 + Math.random() * 900000));
  const otp = otps.create({
    email: input.email,
    code,
    expiresAt: new Date(Date.now() + OTP_TTL_MS).toISOString(),
  });
  await otps.save(otp);

  if (env.otpDevLog) {
    // eslint-disable-next-line no-console
    console.log(`[auth] OTP for ${input.email}: ${code}`);
  }
  return { sent: true, devCode: env.otpDevLog ? code : undefined };
}

export async function verifyOtp(email: string, code: string) {
  const otps = AppDataSource.getRepository(Otp);
  const users = AppDataSource.getRepository(User);
  const otp = await otps
    .createQueryBuilder('o')
    .where('o.email = :email AND o.code = :code AND o.used = 0', { email, code })
    .orderBy('o.createdAt', 'DESC')
    .getOne();
  if (!otp) throw new Error('Invalid OTP');
  if (new Date(otp.expiresAt).getTime() < Date.now()) throw new Error('OTP expired');
  otp.used = 1;
  await otps.save(otp);
  const user = await users.findOneOrFail({ where: { email } });
  return user;
}
