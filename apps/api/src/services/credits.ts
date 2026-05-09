import { AppDataSource } from '../db.js';
import { CreditTransaction } from '../entities/CreditTransaction.js';
import { User } from '../entities/User.js';
import { BusinessAccount } from '../entities/BusinessAccount.js';
import { PRICING } from '@future-aistorage/shared';

export async function getBalance(user: User): Promise<number> {
  const repo = AppDataSource.getRepository(CreditTransaction);
  const where = user.businessAccountId
    ? { businessAccountId: user.businessAccountId }
    : { userId: user.id };
  const txs = await repo.find({ where });
  let balance = 0;
  const now = Date.now();
  for (const t of txs) {
    if (t.expiresAt && new Date(t.expiresAt).getTime() < now && t.kind === 'EARNED') continue;
    if (t.kind === 'EARNED') balance += t.amountCents;
    if (t.kind === 'SPENT') balance -= t.amountCents;
  }
  return Math.max(0, balance);
}

export async function listTransactions(user: User) {
  const repo = AppDataSource.getRepository(CreditTransaction);
  const where = user.businessAccountId
    ? { businessAccountId: user.businessAccountId }
    : { userId: user.id };
  return repo.find({ where, order: { createdAt: 'DESC' } });
}

export async function earnCredit(input: {
  user: User;
  amountCents: number;
  reason: string;
  bookingId?: string;
}) {
  if (input.amountCents <= 0) return null;
  const repo = AppDataSource.getRepository(CreditTransaction);
  const expires = new Date(
    Date.now() + PRICING.CREDIT_EXPIRY_DAYS * 24 * 60 * 60 * 1000,
  ).toISOString();
  const tx = repo.create({
    userId: input.user.businessAccountId ? null : input.user.id,
    businessAccountId: input.user.businessAccountId,
    kind: 'EARNED',
    amountCents: input.amountCents,
    reason: input.reason,
    bookingId: input.bookingId ?? null,
    expiresAt: expires,
  });
  await repo.save(tx);
  if (input.user.businessAccountId) {
    const acc = AppDataSource.getRepository(BusinessAccount);
    await acc.increment({ id: input.user.businessAccountId }, 'creditBalanceCents', input.amountCents);
  }
  return tx;
}

export async function spendCredit(input: {
  user: User;
  amountCents: number;
  reason: string;
  bookingId?: string;
}) {
  if (input.amountCents <= 0) return null;
  const repo = AppDataSource.getRepository(CreditTransaction);
  const tx = repo.create({
    userId: input.user.businessAccountId ? null : input.user.id,
    businessAccountId: input.user.businessAccountId,
    kind: 'SPENT',
    amountCents: input.amountCents,
    reason: input.reason,
    bookingId: input.bookingId ?? null,
  });
  await repo.save(tx);
  return tx;
}
