import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import test from 'node:test';

const script = resolve(new URL('./sync-portfolio-assets.mjs', import.meta.url).pathname);

test('production stages only published media and removes preview assets', () => {
  const root = mkdtempSync(join(tmpdir(), 'portfolio-asset-gate-'));
  const source = join(root, 'source');
  const records = join(source, 'records/projects');
  const media = join(source, 'public/media/projects');
  mkdirSync(records, { recursive: true });
  mkdirSync(media, { recursive: true });
  for (const id of ['published', 'ready', 'review', 'draft']) {
    writeFileSync(
      join(records, `${id}.md`),
      `---\nid: projects/${id}\npublication_status: ${id}\nmedia:\n  - path: /media/projects/${id}.jpg\n---\n`,
    );
    writeFileSync(join(media, `${id}.jpg`), id);
  }
  try {
    const env = { ...process.env, PORTFOLIO_SOURCE_ROOT: source };
    const preview = spawnSync(process.execPath, [script, 'preview'], {
      cwd: root,
      env,
      encoding: 'utf8',
    });
    assert.equal(preview.status, 0, preview.stderr);
    for (const status of ['draft', 'review', 'ready', 'published']) {
      assert.equal(readFileSync(join(root, `public/media/projects/${status}.jpg`), 'utf8'), status);
    }

    const production = spawnSync(process.execPath, [script, 'production'], {
      cwd: root,
      env,
      encoding: 'utf8',
    });
    assert.equal(production.status, 0, production.stderr);
    assert.equal(readFileSync(join(root, 'public/media/projects/published.jpg'), 'utf8'), 'published');
    for (const status of ['draft', 'review', 'ready']) {
      assert.equal(existsSync(join(root, `public/media/projects/${status}.jpg`)), false);
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
