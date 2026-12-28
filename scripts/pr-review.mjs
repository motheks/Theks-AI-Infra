// Offline repository hygiene checks. This is a heuristic guard, not a secret
// scanning service, security audit, human approval, or application sandbox.
import { existsSync, lstatSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = fileURLToPath(new URL('../', import.meta.url));
const limit = 1024 * 1024;
const indicators = [
  ['private-key', /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/],
  ['github-token', /\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/],
  ['aws-access-key', /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
  ['openai-key', /\bsk-(?:proj-)?[A-Za-z0-9_-]{32,}\b/]
];

export function inspectPath(path) {
  const name = path.replace(/\\/g, '/').split('/').pop().toLowerCase();
  if (name === '.env' || (name.startsWith('.env.') && name !== '.env.example')) return 'environment-file';
  if (/\.(pem|key|pfx|p12|sqlite|sqlite3|db|mdb|log|tgz|zip)$/.test(name) || /^(id_rsa|id_ed25519|id_ecdsa)$/.test(name)) return 'sensitive-or-generated-file';
  return null;
}

export function inspectText(content) {
  // Report indicator names only; never echo a matching value or line.
  return indicators.filter(([, rule]) => rule.test(content)).map(([name]) => name);
}

function localPaths(dir) {
  return readdirSync(dir, {withFileTypes:true}).flatMap(entry => {
    if (['.git','node_modules'].includes(entry.name)) return [];
    const path = join(dir, entry.name);
    return entry.isDirectory() ? localPaths(path) : [relative(root, path)];
  });
}

function paths() {
  if (!existsSync(join(root,'.git'))) return localPaths(root);
  const result = spawnSync('git',['-C',root,'ls-files','-z'],{encoding:'utf8',maxBuffer:8*1024*1024});
  if (result.error || result.status !== 0) throw Error('Unable to enumerate tracked files');
  return result.stdout.split('\0').filter(Boolean);
}

function main() {
  const findings = [];
  let scanned = 0;
  for (const name of paths()) {
    const path = resolve(root,name);
    if (!path.startsWith(resolve(root)+sep)) throw Error('Unexpected tracked path');
    const safeName = JSON.stringify(name); // no workflow commands or raw newlines from file names
    const violation = inspectPath(name);
    if (violation) findings.push(`${violation}: ${safeName}`);
    const stat = lstatSync(path);
    if (!stat.isFile()) { findings.push(`non-regular-file: ${safeName}`); continue; }
    // Reject symlink components as well as symlink files.
    let parent = path;
    let bad = false;
    while (parent !== resolve(root)) {
      if (lstatSync(parent).isSymbolicLink()) { bad = true; break; }
      parent = resolve(parent,'..');
    }
    if (bad) { findings.push(`symlink-path: ${safeName}`); continue; }
    if (stat.size > limit) { findings.push(`oversized-file: ${safeName}`); continue; }
    const data = readFileSync(path);
    if (data.includes(0)) { findings.push(`binary-file: ${safeName}`); continue; }
    scanned++;
    for (const rule of inspectText(data.toString('utf8'))) findings.push(`${rule}: ${safeName}`);
  }
  if (findings.length) {
    console.error(`Repository hygiene check failed (${findings.length} finding(s)). Review privately; values are not printed.`);
    for (const finding of findings) console.error(`- ${finding}`);
    process.exitCode = 1;
  } else console.log(`Repository hygiene: ${scanned} text files checked. No configured indicators found (heuristic only).`);
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))) {
  try { main(); } catch (e) { console.error('Repository hygiene could not complete:', e.message); process.exitCode = 1; }
}
