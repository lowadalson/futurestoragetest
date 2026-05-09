import 'reflect-metadata';
import { initDb, AppDataSource } from '../db.js';
import { StorageFacility } from '../entities/StorageFacility.js';
import { User } from '../entities/User.js';
import { BusinessAccount } from '../entities/BusinessAccount.js';
import { Country, UserRole } from '@future-aistorage/shared';
import { listPackagingOptions } from '../services/packaging.js';

const FACILITIES = [
  { name: 'AIStorage Tuas Hub', country: Country.SG, address: '12 Tuas Ave 2, Singapore', lat: 1.31, lng: 103.66, capacityM3: 8000 },
  { name: 'AIStorage Jurong East', country: Country.SG, address: '60 Jurong East St, Singapore', lat: 1.333, lng: 103.742, capacityM3: 4000 },
  { name: 'AIStorage Changi North', country: Country.SG, address: '51 Changi North Rise, Singapore', lat: 1.3855, lng: 103.998, capacityM3: 6000 },
  { name: 'AIStorage Woodlands', country: Country.SG, address: '21 Woodlands Industrial Pk E1, Singapore', lat: 1.448, lng: 103.79, capacityM3: 5000 },
  { name: 'AIStorage KL Cheras', country: Country.MY, address: 'Jalan Cheras, Kuala Lumpur', lat: 3.073, lng: 101.745, capacityM3: 7000 },
  { name: 'AIStorage Johor Bahru', country: Country.MY, address: 'Jalan Tebrau, Johor Bahru', lat: 1.495, lng: 103.762, capacityM3: 6500 },
];

async function main() {
  await initDb();
  const fr = AppDataSource.getRepository(StorageFacility);
  if ((await fr.count()) === 0) {
    for (const f of FACILITIES) {
      await fr.save(fr.create({ ...f, availableM3: f.capacityM3 * 0.7 }));
    }
    // eslint-disable-next-line no-console
    console.log(`[seed] inserted ${FACILITIES.length} facilities`);
  }

  await listPackagingOptions();

  const users = AppDataSource.getRepository(User);
  const accounts = AppDataSource.getRepository(BusinessAccount);
  if (!(await users.findOne({ where: { email: 'consumer@demo.local' } }))) {
    await users.save(users.create({ email: 'consumer@demo.local', name: 'Demo Consumer', role: UserRole.CONSUMER }));
  }
  if (!(await users.findOne({ where: { email: 'business@demo.local' } }))) {
    const acc = await accounts.save(accounts.create({ name: 'Acme Logistics Pte Ltd' }));
    await users.save(
      users.create({
        email: 'business@demo.local',
        name: 'Acme Operations',
        role: UserRole.BUSINESS,
        businessAccountId: acc.id,
      }),
    );
  }
  if (!(await users.findOne({ where: { email: 'driver@demo.local' } }))) {
    await users.save(users.create({ email: 'driver@demo.local', name: 'EV Driver Sam', role: UserRole.DRIVER }));
  }

  // eslint-disable-next-line no-console
  console.log('[seed] done. Demo logins: consumer@demo.local / business@demo.local / driver@demo.local');
  process.exit(0);
}

main().catch((e) => {
  // eslint-disable-next-line no-console
  console.error(e);
  process.exit(1);
});
