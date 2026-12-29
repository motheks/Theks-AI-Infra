// Explicit pilot operations only. Never restart services or import sessions.
import { existsSync, lstatSync, readFileSync, writeFileSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, dirname, basename } from 'node:path';
import { spawnSync } from 'node:child_process';
import { dependencies } from './dependencies.mjs';

export function shellQuote(value) { return "'" + value.replaceAll("'", "'\\''") + "'"; }
export function ancestorMarkers(cwd) {
  const found = [];
  for (let p = dirname(realpathSync(cwd)); ; p = dirname(p)) {
    const marker = join(p, '.ai-memory.toml');
    if (existsSync(marker)) found.push(marker);
    if (dirname(p) === p) return found;
  }
}
export function hookArgs(data) {
  return ['--data-dir', data, '--config', join(data,'config.toml'), 'install-hooks', '--agent','opencode2','--apply','--server-url','http://127.0.0.1:49375','--capture-mode','allowlist'];
}
export function markerContent(name) {
  if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}$/.test(name)) throw Error('Unsafe project name');
  return 'workspace = "default"\nproject = "' + name + '"\n';
}
export async function pilotCommand(action, { dryRun, root, verify }) {
  const home = homedir(), data = join(dirname(root),'memory-pilot');
  const plugin = join(home,'.config','opencode','plugins','ai-memory-opencode2.ts');
  const token = join(data,'auth-token');
  const envLine = 'export AI_MEMORY_DATA_DIR=' + shellQuote(data);
  if (action === 'env') { console.log(envLine); return; }
  if (dryRun) { console.log('Explicit pilot operation: ' + action + ' at ' + data + '; no service restart'); return; }
  if (action === 'authorize') {
    const cwd = realpathSync(process.cwd());
    if (cwd === home || !cwd.startsWith(home + '/') || !existsSync(join(cwd,'.git'))) throw Error('Run from a checkout root under HOME');
    if (ancestorMarkers(cwd).length) throw Error('Ancestor marker exists; review scope manually');
    const marker = join(cwd,'.ai-memory.toml');
    writeFileSync(marker, markerContent(basename(cwd)), { flag:'wx', mode:0o600 });
    console.log('Created explicit capture opt-in: ' + marker + '; review capture exclusions before use.');
    return;
  }
  await verify();
  if (ancestorMarkers(home).length || existsSync(join(home,'.ai-memory.toml'))) throw Error('Broad ancestor marker exists; review before enabling hooks');
  if (!lstatSync(data).isDirectory() || (lstatSync(data).mode & 0o077)) throw Error('Pilot directory must be private (0700)');
  const st = lstatSync(token);
  if (!st.isFile() || (st.mode & 0o077) || st.size === 0) throw Error('Missing or unsafe bearer file');
  const config = readFileSync(join(data,'config.toml'),'utf8');
  if (!/^bind\s*=\s*"127\.0\.0\.1:49375"\s*$/m.test(config) || !/^backfill_on_start\s*=\s*false\s*$/m.test(config)) throw Error('Expected loopback pilot and disabled automatic backfill');
  if (action === 'hooks') {
    const binary = join(root,dependencies['ai-memory'].version,'ai-memory');
    const env = { ...process.env, AI_MEMORY_DATA_DIR:data };
    delete env.AI_MEMORY_AUTH_TOKEN;
    const result = spawnSync(binary,hookArgs(data),{env,stdio:'ignore',timeout:60000});
    if (result.error || result.status !== 0) throw Error('Upstream hook installation failed; inspect locally without printing credentials');
  }
  const source = readFileSync(plugin,'utf8');
  if (!/const CAPTURE_MODE[^\n]*= "allowlist";/.test(source) || !/const TOKEN[^\n]*= null;/.test(source) || !source.includes('http://127.0.0.1:49375')) throw Error('Expected allowlist plugin with file-backed authentication');
  console.log('Pilot token file and generated hook configuration verified (no token printed).');
  if (process.env.AI_MEMORY_DATA_DIR !== data) console.log('Current shell needs: ' + envLine);
  else console.log('Current shell data directory matches pilot.');
  console.log('Running server environment, authenticated delivery and isolation require live validation. No restart performed.');
}
