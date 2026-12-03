import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  buildExport,
  classifyConfigKey,
  parseExport,
  planImport,
  planToApply,
} from '../src/modules/config/transfer';

const isSecret = (n: string) =>
  /(_secret|_secret_key|_token|_password|_private_key|_api_key|_access_key|_api_v3_key)$/.test(n);

test('classify: provider keys are portable, site-bound values are site', () => {
  for (const k of [
    'stripe_secret_key',
    'stripe_publishable_key',
    'resend_api_key',
    'cloudflare_email_api_token',
    'cloudflare_email_account_id',
    'r2_access_key',
    'r2_secret_key',
    'r2_endpoint',
    'fal_api_key',
    'kie_api_key',
    'google_client_secret',
    'feishu_webhook_url',
    'initial_credits_amount',
  ]) {
    assert.equal(classifyConfigKey(k), 'portable', k);
  }
  for (const k of [
    'app_name',
    'app_url',
    'stripe_signing_secret',
    'paypal_webhook_id',
    'creem_product_ids_mapping',
    'r2_bucket_name',
    'r2_domain',
    'resend_sender_email',
    'google_analytics_id',
    'plausible_domain',
    'wechat_notify_url',
  ]) {
    assert.equal(classifyConfigKey(k), 'site', k);
  }
});

test('export: drops empty values, sorts keys, round-trips', () => {
  const file = buildExport({ b_key: '2', a_key: '1', empty: '' }, new Date(0));
  assert.deepEqual(Object.keys(file.configs), ['a_key', 'b_key']);
  assert.equal(parseExport(JSON.stringify(file)).configs.a_key, '1');
  assert.throws(() => parseExport('{"version":2,"configs":{}}'));
});

test('plan: site keys skipped by default, same values skipped, secrets masked', () => {
  const incoming = {
    stripe_secret_key: 'sk_live_123456789',
    app_url: 'https://old.example.com',
    resend_api_key: 're_abcdef123456',
  };
  const existing = { resend_api_key: 're_abcdef123456' };
  const plan = planImport(incoming, existing, { isSecret });
  const byName = Object.fromEntries(plan.map((p) => [p.name, p]));
  assert.equal(byName.stripe_secret_key.action, 'create');
  assert.equal(byName.stripe_secret_key.preview, '••••••••6789');
  assert.equal(byName.app_url.action, 'skip-site');
  assert.equal(byName.resend_api_key.action, 'skip-same');
  assert.deepEqual(planToApply(plan, incoming), {
    stripe_secret_key: 'sk_live_123456789',
  });

  const forced = planImport(incoming, existing, { includeSite: true, isSecret });
  assert.equal(
    forced.find((p) => p.name === 'app_url')?.action,
    'create'
  );
});

test('plan: changed value is an update', () => {
  const plan = planImport(
    { fal_api_key: 'new-key-12345' },
    { fal_api_key: 'old-key-12345' },
    { isSecret }
  );
  assert.equal(plan[0].action, 'update');
});
