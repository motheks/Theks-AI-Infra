import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const skills = join(root, 'skills');
const names = new Set();
const errors = [];
for (const dir of readdirSync(skills, { withFileTypes: true }).filter(d => d.isDirectory())) {
  const path = join(skills, dir.name, 'SKILL.md');
  if (!existsSync(path)) { errors.push(`${dir.name}: missing SKILL.md`); continue; }
  const body = readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
  const front = body.match(/^---\n([\s\S]*?)\n---\n/);
  const name = front?.[1].match(/^name:\s*([a-z0-9-]+)\s*$/m)?.[1];
  if (!name || name !== dir.name || names.has(name)) errors.push(`${dir.name}: invalid/duplicate skill name`);
  else names.add(name);
  if (!front?.[1].match(/^description:\s*\S/m)) errors.push(`${dir.name}: missing description`);
  for (const match of body.matchAll(/`(references\/[a-zA-Z0-9_.\/-]+\.md)`/g)) {
    if (!existsSync(join(skills, dir.name, match[1]))) errors.push(`${dir.name}: broken reference ${match[1]}`);
  }
}
const clean = join(skills, 'clean-code');
if (!readFileSync(join(clean, 'SKILL.md'), 'utf8').includes('version: "3.2.0"')) errors.push('Clean Code version unexpected');
if (readdirSync(join(clean, 'references')).filter(n => n.endsWith('.md')).length !== 26) errors.push('Clean Code references inventory differs from source');
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
else console.log(`Validated ${names.size} skill definitions and Clean Code's 26 references.`);
