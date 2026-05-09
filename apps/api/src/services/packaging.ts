import { AppDataSource } from '../db.js';
import { PackagingOption } from '../entities/PackagingOption.js';
import { PACKAGING_DEFAULTS } from '@future-aistorage/shared';

export async function listPackagingOptions() {
  const repo = AppDataSource.getRepository(PackagingOption);
  const all = await repo.find();
  if (all.length > 0) return all;
  for (const d of PACKAGING_DEFAULTS) {
    await repo.save(repo.create({ ...d }));
  }
  return repo.find();
}
