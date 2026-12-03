import { chmod, readFile, writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';

import {
  getDbConfigs,
  isSecretConfigKey,
  saveConfigs,
} from '../src/modules/config/service';
import {
  buildExport,
  classifyConfigKey,
  parseExport,
  planImport,
  planToApply,
} from '../src/modules/config/transfer';

const USAGE = `Usage: pnpm config:transfer <export|import> [options]

  export --out=config-export.json   Write this site's DB configs (decrypted
                                    here, re-encrypted on import) to a file.
                                    The file CONTAINS SECRETS: mode 0600,
                                    gitignored — never commit or share it.
  import --file=config-export.json  Preview what would change (dry run).
         [--include-site]           Also import site-specific keys (app_url,
                                    webhook secrets, analytics ids…).
         [--yes]                    Apply the previewed changes.

Run against the SOURCE site to export, and against the TARGET site to
import. Each run uses that site's own .env (DATABASE_URL +
CONFIG_ENCRYPTION_KEY) via scripts/with-env.ts.`;

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    out: { type: 'string' },
    file: { type: 'string' },
    'include-site': { type: 'boolean' },
    yes: { type: 'boolean' },
    help: { type: 'boolean' },
  },
});

async function main() {
  const command = positionals[0];
  if (values.help || !command) {
    console.log(USAGE);
    return;
  }

  if (command === 'export') {
    const out = values.out || 'config-export.json';
    const configs = await getDbConfigs();
    const keys = Object.keys(configs).filter((k) => configs[k] !== '');
    if (keys.length === 0) {
      console.log('No DB configs on this site yet — nothing to export.');
      return;
    }
    const data = buildExport(configs);
    await writeFile(out, JSON.stringify(data, null, 2) + '\n', { mode: 0o600 });
    await chmod(out, 0o600);
    console.log(`Exported ${keys.length} config keys to ${out}`);
    for (const key of keys.sort()) {
      console.log(`  ${key} [${classifyConfigKey(key)}]`);
    }
    console.log(
      '\nThis file contains plaintext secrets. Keep it private; delete it after importing.'
    );
    return;
  }

  if (command === 'import') {
    if (!values.file) throw new Error('import requires --file=<export.json>');
    const data = parseExport(await readFile(values.file, 'utf-8'));
    const existing = await getDbConfigs();
    const plan = planImport(data.configs, existing, {
      includeSite: !!values['include-site'],
      isSecret: isSecretConfigKey,
    });

    console.log(
      `Import from ${data.sourceAppUrl || 'unknown source'} (exported ${data.exportedAt})`
    );
    for (const item of plan) {
      console.log(
        `  ${item.action.padEnd(9)} ${item.name} [${item.cls}] = ${item.preview}`
      );
    }
    const toApply = planToApply(plan, data.configs);
    const count = Object.keys(toApply).length;
    const skippedSite = plan.filter((p) => p.action === 'skip-site').length;
    if (skippedSite > 0) {
      console.log(
        `\n${skippedSite} site-specific key(s) skipped — re-run with --include-site to force them.`
      );
    }
    if (!values.yes) {
      console.log(
        `\nDry run: ${count} key(s) would be written. Re-run with --yes to apply.`
      );
      return;
    }
    if (count === 0) {
      console.log('Nothing to apply.');
      return;
    }
    await saveConfigs(toApply);
    console.log(`Applied ${count} config key(s). Restart the site (or wait ~60s on Workers) for caches to refresh.`);
    console.log(
      'Reminder: copied OAuth apps still need this site\'s redirect URI added in the provider console, and payment webhooks must be registered for THIS site\'s domain (their signing secrets were not copied).'
    );
    return;
  }

  throw new Error(`Unknown command: ${command}\n\n${USAGE}`);
}

main().catch((error) => {
  console.error(error?.message || error);
  process.exit(1);
});
