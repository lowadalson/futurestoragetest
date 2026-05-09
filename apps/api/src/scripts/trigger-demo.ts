import 'reflect-metadata';
import { initDb, AppDataSource } from '../db.js';
import { Item } from '../entities/Item.js';
import { StorageFacility } from '../entities/StorageFacility.js';
import { User } from '../entities/User.js';

/**
 * Creates a demo item + booking via REST so you can immediately see live tracking.
 * Run while `pnpm dev` (api) is up.
 */
async function main() {
  await initDb();
  const user = await AppDataSource.getRepository(User).findOneOrFail({
    where: { email: 'consumer@demo.local' },
  });
  const facility = await AppDataSource.getRepository(StorageFacility).findOneOrFail({
    where: { name: 'AIStorage Tuas Hub' },
  });

  const itemRepo = AppDataSource.getRepository(Item);
  const item = await itemRepo.save(
    itemRepo.create({
      ownerId: user.id,
      name: 'Demo office chair',
      photoUrl: null,
      widthCm: 70,
      heightCm: 110,
      depthCm: 70,
      weightKg: 14,
      fragile: 0,
      declaredValueCents: 30000,
      measureConfidence: 0.92,
    }),
  );

  const apiUrl = process.env.API_PUBLIC_URL ?? 'http://localhost:4000';

  const otp = await fetch(`${apiUrl}/auth/request-otp`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: user.email, role: user.role }),
  }).then((r) => r.json() as Promise<{ devCode?: string }>);
  const verify = await fetch(`${apiUrl}/auth/verify-otp`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: user.email, otp: otp.devCode }),
  }).then((r) => r.json() as Promise<{ token: string }>);

  const booking = await fetch(`${apiUrl}/bookings`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${verify.token}` },
    body: JSON.stringify({
      itemIds: [item.id],
      pickup: { lat: 1.32, lng: 103.78 },
      pickupAddress: '1 Demo Street, Singapore',
      facilityId: facility.id,
      rentalDays: 30,
    }),
  }).then((r) => r.json());

  // eslint-disable-next-line no-console
  console.log('[demo] booking created — open the consumer app to watch live tracking:');
  // eslint-disable-next-line no-console
  console.log(JSON.stringify(booking, null, 2));
  process.exit(0);
}

main().catch((e) => {
  // eslint-disable-next-line no-console
  console.error(e);
  process.exit(1);
});
