import { R2BindingProvider, R2Provider, StorageManager } from '@/core/storage';
import { getAllConfigs, type ConfigMap } from '@/modules/config/service';

/** The Worker's native R2 binding (wrangler.jsonc `r2_buckets` → BUCKET). */
function getR2Binding(): any | null {
  const g = globalThis as any;
  const env = g.__CF_ENV__ ?? g.__env__;
  return env?.BUCKET ?? null;
}

function getR2PublicUrl(configs: ConfigMap): string {
  const g = globalThis as any;
  const env = g.__CF_ENV__ ?? g.__env__;
  return configs.r2_domain || env?.R2_PUBLIC_URL || '';
}

/**
 * Storage config is DB-driven (like auth/payment/email): values come from the
 * admin "Storage" settings, merged over env via getAllConfigs(). Keys mirror the
 * original ShipAny Two (`r2_*`).
 */
function isConfigured(configs: ConfigMap): boolean {
  return Boolean(
    (configs.r2_access_key &&
      configs.r2_secret_key &&
      configs.r2_bucket_name) ||
    getR2Binding()
  );
}

function buildManager(configs: ConfigMap): StorageManager {
  const manager = new StorageManager();
  manager.addProvider(
    new R2Provider({
      accountId: configs.r2_account_id || '',
      accessKeyId: configs.r2_access_key as string,
      secretAccessKey: configs.r2_secret_key as string,
      bucket: configs.r2_bucket_name as string,
      uploadPath: configs.r2_upload_path,
      region: 'auto',
      endpoint: configs.r2_endpoint, // optional custom endpoint
      publicDomain: configs.r2_domain,
    }),
    true
  );
  return manager;
}

function buildBindingManager(configs: ConfigMap, binding: any): StorageManager {
  const manager = new StorageManager();
  manager.addProvider(
    new R2BindingProvider({
      bucket: binding,
      bucketName:
        (configs.r2_bucket_name as string) || 'huss-huss-huss-uploads',
      uploadPath: configs.r2_upload_path || 'uploads',
      publicDomain: getR2PublicUrl(configs),
    }),
    true
  );
  return manager;
}

export async function isStorageConfigured(): Promise<boolean> {
  return isConfigured(await getAllConfigs());
}

/**
 * Returns a configured StorageManager, or null when storage is not configured
 * (caller should fall back to local/inline handling).
 */
export async function getStorage(): Promise<StorageManager | null> {
  const configs = await getAllConfigs();
  if (
    configs.r2_access_key &&
    configs.r2_secret_key &&
    configs.r2_bucket_name
  ) {
    return buildManager(configs);
  }
  const binding = getR2Binding();
  if (binding) return buildBindingManager(configs, binding);
  return null;
}
