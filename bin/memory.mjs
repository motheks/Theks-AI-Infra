// Linux/WSL pilot: stage verified upstream release files; no service, hooks,
// configuration, transcript capture or migration is performed by this module.
import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, lstatSync, writeFileSync, openSync, closeSync, readSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { Readable } from 'node:stream';
import { pilotCommand } from './memory-pilot.mjs';
import { dependencies, stableVersion } from './dependencies.mjs';

export function memoryAsset(platform = process.platform, arch = process.arch) {
  if (platform !== 'linux' || !['x64','arm64'].includes(arch)) throw Error('AI Memory pilot supports Linux/WSL x64 and arm64 only.');
  const d = dependencies['ai-memory'], version = stableVersion(d.version), asset = d.assets[arch];
  if (d.repository !== 'akitaonrails/ai-memory' || asset?.name !== 'ai-memory-linux-' + (arch === 'x64' ? 'x86_64' : 'aarch64') + '.tar.gz' || !/^[0-9a-f]{64}$/.test(asset.sha256)) throw Error('Invalid memory release lock');
  return { version, ...asset, url: 'https://github.com/akitaonrails/ai-memory/releases/download/v' + version + '/' + asset.name };
}
export async function digest(path) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest('hex');
}
export async function verifyArchive(path, expected) {
  if (!lstatSync(path).isFile() || await digest(path) !== expected) throw Error('AI Memory archive checksum mismatch; refusing to use it.');
}
export function extractBinary(archive, target) {
  // Only stream one known executable; never extract archive paths or links to disk.
  const listing = spawnSync('tar', ['-tzf', archive], { encoding:'utf8', maxBuffer:1024*1024, timeout:60000 });
  if (listing.error || listing.status !== 0) throw Error('Unable to list verified release archive');
  const candidates = listing.stdout.split(/\r?\n/).filter(name => /^(?:\.\/)?(?:[A-Za-z0-9._-]+\/)*ai-memory$/.test(name) && !name.split('/').includes('..'));
  if (candidates.length !== 1) throw Error('Expected one ai-memory executable in upstream archive; review layout');
  const fd = openSync(target, 'wx', 0o700);
  try {
    const result = spawnSync('tar', ['-xOzf', archive, '--', candidates[0]], { stdio:['ignore',fd,'pipe'], timeout:120000, maxBuffer:1024*1024 });
    if (result.error || result.status !== 0) throw Error('Unable to extract verified executable');
  } finally { closeSync(fd); }
  const check = openSync(target, 'r');
  try {
    const magic = Buffer.alloc(4);
    if (readSync(check,magic,0,4,0) !== 4 || !magic.equals(Buffer.from([0x7f,0x45,0x4c,0x46]))) throw Error('Expected a Linux ELF executable');
  } finally { closeSync(check); }
}
export async function memoryCommand(action, { dryRun = false, root = join(homedir(), '.local', 'share', 'theks-ai-infra', 'ai-memory') } = {}) {
  if (['hooks','env','authorize','capture-doctor'].includes(action)) return pilotCommand(action, { dryRun, root, verify: () => memoryCommand('doctor', { root }) });
  const asset = memoryAsset(), dest = join(root, asset.version), archive = join(dest, asset.name);
  console.log('AI Memory pilot version ' + asset.version + ' (no automatic activation)');
  if (action === 'plan' || dryRun) {
    console.log('Verified release target: ' + dest + '\nSource: ' + asset.url + '\nNo service, configuration, hooks, or project data will be changed. See integrations/memory/README.md.');
    return;
  }
  if (action === 'doctor' || existsSync(dest)) {
    if (!existsSync(archive)) throw Error('Release archive not staged: ' + archive);
    await verifyArchive(archive, asset.sha256);
    const binary = join(dest, 'ai-memory');
    const receipt = JSON.parse(readFileSync(join(dest,'release.json'),'utf8'));
    if (!lstatSync(binary).isFile() || receipt.version !== asset.version || receipt.sha256 !== asset.sha256 || receipt.binarySha256 !== await digest(binary)) throw Error('Staged executable integrity mismatch');
    console.log('Archive and staged binary verified: ' + binary + ' (not an activation or compatibility check)');
    return;
  }
  if (action !== 'install') throw Error('Unknown memory command');
  mkdirSync(root, { recursive: true, mode: 0o700 });
  const temp = mkdtempSync(join(root, '.staging-')), download = join(temp, asset.name);
  try {
    const response = await fetch(asset.url, { signal: AbortSignal.timeout(300000) });
    if (!response.ok || !response.body || !response.url.startsWith('https://')) throw Error('AI Memory release download failed');
    const maxBytes = 512 * 1024 * 1024;
    let count = 0;
    async function* bounded(source) {
      for await (const chunk of source) {
        count += chunk.length;
        if (count > maxBytes) throw Error('AI Memory release exceeds size limit');
        yield chunk;
      }
    }
    await pipeline(Readable.fromWeb(response.body), bounded, createWriteStream(download, { flags: 'wx', mode: 0o600 }));
    await verifyArchive(download, asset.sha256);
    const binary = join(temp,'ai-memory');
    extractBinary(download,binary);
    writeFileSync(join(temp, 'release.json'), JSON.stringify({...asset,binarySha256:await digest(binary)}, null, 2) + '\n', { mode: 0o600 });
    if (existsSync(dest)) throw Error('Release directory already exists; no overwrite performed');
    renameSync(temp, dest);
    console.log('Binary staged and verified: ' + join(dest,'ai-memory') + '\nActivation requires an isolated pilot; see integrations/memory/README.md.');
  } finally { if (existsSync(temp)) rmSync(temp, {recursive:true,force:true}); }
}
