/**
 * Config transfer — copy admin settings (the DB `config` table) from one
 * site built on this template to another, without re-typing every key.
 *
 * Pure classification / planning logic lives here (no DB imports) so it can
 * be unit-tested. The CLI in `scripts/config-transfer.ts` wires it to
 * `getDbConfigs()` (decrypts with the SOURCE site's key) and `saveConfigs()`
 * (re-encrypts with the TARGET site's key), so an export taken from a site
 * with one CONFIG_ENCRYPTION_KEY imports cleanly into a site with another.
 *
 * Two classes:
 * - portable: provider credentials and shared behaviour — Stripe / PayPal /
 *   Creem keys, Resend + Cloudflare Email tokens, R2 access keys, AI keys
 *   (OpenAI / Anthropic / Replicate / Fal / Kie…), OAuth client id+secret,
 *   notify webhooks, feature toggles. These are the same across the owner's
 *   sites, so they travel by default.
 * - site: values bound to ONE site's domain, products or analytics property.
 *   Skipped by default on import (listed in the preview); pass
 *   --include-site to force them over.
 */

export type ConfigClass = 'portable' | 'site';

export const SITE_SPECIFIC_KEYS: ReadonlySet<string> = new Set([
  // Branding / domain
  'app_name',
  'app_description',
  'app_url',
  'app_logo',
  // Per-site sender identities (domain-bound)
  'resend_sender_email',
  'cloudflare_email_sender_email',
  // Per-site storage bucket / public domain (keys + endpoint are portable)
  'r2_bucket_name',
  'r2_domain',
  // Webhook signing secrets & notify URLs — each site registers its OWN
  // webhook endpoint with the provider, so the secret/id differs per site.
  'stripe_signing_secret',
  'creem_signing_secret',
  'creem_product_ids_mapping',
  'paypal_webhook_id',
  'alipay_notify_url',
  'wechat_notify_url',
  // Per-site analytics / third-party properties
  'google_analytics_id',
  'plausible_domain',
  'dataany_website_id',
  'crisp_website_id',
  'tawk_property_id',
  'tawk_widget_id',
  'adsense_code',
]);

const SITE_SPECIFIC_PATTERNS: RegExp[] = [/^app_/, /_notify_url$/, /_website_id$/];

export function classifyConfigKey(name: string): ConfigClass {
  if (SITE_SPECIFIC_KEYS.has(name)) return 'site';
  if (SITE_SPECIFIC_PATTERNS.some((p) => p.test(name))) return 'site';
  return 'portable';
}

export interface ConfigExportFile {
  version: 1;
  exportedAt: string;
  sourceAppUrl?: string;
  configs: Record<string, string>;
}

export function buildExport(
  configs: Record<string, string>,
  now = new Date()
): ConfigExportFile {
  const sorted: Record<string, string> = {};
  for (const key of Object.keys(configs).sort()) {
    if (configs[key] !== '') sorted[key] = configs[key];
  }
  return {
    version: 1,
    exportedAt: now.toISOString(),
    ...(sorted.app_url ? { sourceAppUrl: sorted.app_url } : {}),
    configs: sorted,
  };
}

export function parseExport(raw: string): ConfigExportFile {
  const data = JSON.parse(raw);
  if (data?.version !== 1 || typeof data?.configs !== 'object' || !data.configs) {
    throw new Error('Not a v1 config export file');
  }
  for (const [k, v] of Object.entries(data.configs)) {
    if (typeof v !== 'string') throw new Error(`Export value for ${k} is not a string`);
  }
  return data as ConfigExportFile;
}

export interface ImportPlanItem {
  name: string;
  cls: ConfigClass;
  action: 'create' | 'update' | 'skip-same' | 'skip-site';
  /** Masked incoming value, safe to print. */
  preview: string;
}

export function maskPreview(value: string, isSecret: boolean): string {
  if (!value) return '(empty)';
  if (!isSecret) return value.length > 60 ? value.slice(0, 57) + '…' : value;
  return value.length > 8 ? '••••••••' + value.slice(-4) : '••••••••';
}

export function planImport(
  incoming: Record<string, string>,
  existing: Record<string, string>,
  opts: { includeSite?: boolean; isSecret: (name: string) => boolean }
): ImportPlanItem[] {
  return Object.keys(incoming)
    .sort()
    .map((name) => {
      const cls = classifyConfigKey(name);
      const preview = maskPreview(incoming[name], opts.isSecret(name));
      if (cls === 'site' && !opts.includeSite) {
        return { name, cls, action: 'skip-site' as const, preview };
      }
      if (!(name in existing)) return { name, cls, action: 'create' as const, preview };
      if (existing[name] === incoming[name]) {
        return { name, cls, action: 'skip-same' as const, preview };
      }
      return { name, cls, action: 'update' as const, preview };
    });
}

export function planToApply(
  plan: ImportPlanItem[],
  incoming: Record<string, string>
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const item of plan) {
    if (item.action === 'create' || item.action === 'update') {
      out[item.name] = incoming[item.name];
    }
  }
  return out;
}
