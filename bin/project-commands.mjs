import { createHash } from 'node:crypto';
import { lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { isAbsolute, join } from 'node:path';

const names = ['theks-onboard', 'theks-sync'];
const digest = s => createHash('sha256').update(s).digest('hex');
const normalize = s => s.replace(/\r\n/g, '\n');
export function commandTemplate(name) {
  if (!names.includes(name)) throw Error('Unknown Theks project command');
  return normalize(readFileSync(new URL(`../integrations/openagentscontrol/commands/${name}.md`, import.meta.url), 'utf8')).trimEnd() + '\n';
}
export function managedContent(template) {
  return `${template}\n<!-- theks-managed-sha256: ${digest(template)} -->\n`;
}
export function isManaged(content) {
  const match = normalize(content).match(/^([\s\S]*)\n<!-- theks-managed-sha256: ([a-f0-9]{64}) -->\n$/);
  return !!match && digest(match[1]) === match[2];
}
export function defaultCommandsDir() {
  const xdg = process.env.XDG_CONFIG_HOME;
  return join(xdg && isAbsolute(xdg) ? xdg : join(homedir(), '.config'), 'opencode', 'commands');
}
export function reconcileCommands(dir = defaultCommandsDir(), { check = false } = {}) {
  const pending = [];
  for (const name of names) {
    const path = join(dir, `${name}.md`);
    const desired = managedContent(commandTemplate(name));
    let current;
    try {
      if (!lstatSync(path).isFile()) throw Error(`Not a regular file: ${path}`);
      current = normalize(readFileSync(path, 'utf8'));
    } catch (e) { if (e.code !== 'ENOENT') throw e; }
    if (current === desired) continue;
    if (check) throw Error(`Theks command missing or outdated: ${path}; run install/update.`);
    if (current !== undefined && !isManaged(current)) throw Error(`Local command conflict: ${path}; review local changes before updating.`);
    pending.push({ path, desired, exists: current !== undefined });
  }
  if (!check && pending.length) {
    mkdirSync(dir, { recursive: true });
    for (const item of pending) writeFileSync(item.path, item.desired, { flag: item.exists ? 'w' : 'wx' });
  }
  return names;
}
