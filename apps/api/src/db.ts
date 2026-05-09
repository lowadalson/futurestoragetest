import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { env } from './env.js';
import { User } from './entities/User.js';
import { BusinessAccount } from './entities/BusinessAccount.js';
import { Item } from './entities/Item.js';
import { StorageFacility } from './entities/StorageFacility.js';
import { Booking } from './entities/Booking.js';
import { Job } from './entities/Job.js';
import { StatusEvent } from './entities/StatusEvent.js';
import { CreditTransaction } from './entities/CreditTransaction.js';
import { PackagingOption } from './entities/PackagingOption.js';
import { Otp } from './entities/Otp.js';

const sqlitePath = env.databaseUrl.startsWith('sqlite://')
  ? env.databaseUrl.replace('sqlite://', '')
  : './data/aistorage.sqlite';

export const AppDataSource = new DataSource({
  type: 'better-sqlite3',
  database: sqlitePath,
  synchronize: true,
  logging: false,
  entities: [
    User,
    BusinessAccount,
    Item,
    StorageFacility,
    Booking,
    Job,
    StatusEvent,
    CreditTransaction,
    PackagingOption,
    Otp,
  ],
});

export async function initDb() {
  await mkdir(dirname(sqlitePath), { recursive: true });
  if (!AppDataSource.isInitialized) await AppDataSource.initialize();
  return AppDataSource;
}
