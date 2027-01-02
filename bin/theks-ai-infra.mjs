#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';
import { realpathSync, readFileSync } from 'node:fs';
import { architectureCommand, parseArchitectureArgs } from './architecture-guard.mjs';
import { dependencies, packageSpec } from './dependencies.mjs';
import { probeDatabase } from './database-probes.mjs';
import { runnerCommand } from './runners.mjs';
import { securityCommand } from './security.mjs';
import { memoryCommand } from './memory.mjs';
import { commandTemplate, reconcileCommands } from './project-commands.mjs';

const VERSION = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;

export const SOURCE = 'https://github.com/motheks/Theks-AI-Infra.git';
export const SOURCE_SELECTOR = 'motheks/Theks-AI-Infra';
export const CONTEXT_MODE = dependencies['context-mode'].version;
export const SKILLS_PACKAGE = packageSpec('skills');
export const MIN_NODE = [24, 15, 0];

export function compatible(version) {
  const m = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(version);
  if (!m) return false;
  const v = m.slice(1).map(Number);
  for (let i = 0; i < 3; i++) if (v[i] !== MIN_NODE[i]) return v[i] > MIN_NODE[i];
  return true;
}

export function parseArgs(argv) {
  if (argv.length === 0 || argv.includes('--help') || argv.includes('-h')) return { command: 'help' };
  const [command, ...flags] = argv;
  if (command === 'architecture') return parseArchitectureArgs(flags);
  if (command === 'run') {
    const [action,...opts]=flags;
    if (!['discover','init','migrate','test','seed','backup','deploy'].includes(action)) throw Error('Unknown runner action');
    const adapter=opts.find(v=>v.startsWith('--adapter='))?.slice(10);
    if (opts.some(v=>v!=='--plan' && !(action==='init' && v.startsWith('--adapter='))) || opts.length>2) throw Error('Invalid runner options');
    return {command,action,plan:opts.includes('--plan'),adapter};
  }
  if (command === 'configure') {
    if (flags.some(f => f !== '--dry-run')) throw Error('configure supports --dry-run only.');
    return {command, dryRun:flags.includes('--dry-run')};
  }
  if (command === 'security') {
    if (flags.length===2 && flags[0]==='db-probe' && ['postgres','mysql'].includes(flags[1])) return {command,action:'db-probe',engine:flags[1]};
    if (flags.length !== 1 || !['scan','status'].includes(flags[0])) throw Error('security supports scan or status.');
    return {command,action:flags[0]};
  }
  if (command === 'memory') {
    const [action = 'plan', ...options] = flags;
    if (!['plan','install','doctor'].includes(action) || options.some(f => f !== '--dry-run')) throw Error('Memory supports plan, install or doctor [--dry-run].');
    return { command, action, dryRun: options.includes('--dry-run') };
  }
  const allowed = new Set(['--setup-node', '--skills-only', '--dry-run']);
  if (['onboard', 'sync'].includes(command)) {
    if (flags.some(f => !['--dry-run', '--run'].includes(f))) throw Error('Project workflow supports --run or --dry-run.');
    return { command, run: flags.includes('--run'), dryRun: flags.includes('--dry-run') };
  }
  if (!['install', 'update', 'doctor'].includes(command) || flags.some(f => !allowed.has(f))) throw Error('Unknown command or option; use --help.');
  if (command === 'doctor' && flags.includes('--setup-node')) throw Error('doctor is read-only; use install --setup-node.');
  return { command, setupNode: flags.includes('--setup-node'), skillsOnly: flags.includes('--skills-only'), dryRun: flags.includes('--dry-run') };
}

export function installedContextVersion(table) {
  const row = table.split(/\r?\n/).find(s => /^\s*context-mode\s+/.test(s));
  return row ? row.trim().split(/\s+/)[1] : null;
}

// npm exec exports CLI options to the child environment. Nested npm exec
// must not inherit the outer --package / --call selection.
export function nestedNpmEnv(env = process.env) {
  return Object.fromEntries(Object.entries(env).filter(([key]) => !/^npm_config_(package|call)(?:\[\d+\])?$/i.test(key)));
}

export function npmPackageArgs(pkg, binary, args) {
  return ['--yes', `--package=${pkg}`, '--', binary, ...args];
}

function command(file, args, { capture = false, stdin = 'inherit', cwd = homedir() } = {}) {
  const binary = process.platform === 'win32' && file === 'npx' ? 'npx.cmd' : file;
  // On Windows npm's batch launcher needs cmd; arguments here are fixed constants.
  const safeWindows = process.platform === 'win32' && binary.endsWith('.cmd');
  const result = spawnSync(binary, args, { cwd, encoding: 'utf8', windowsHide: true,
    shell: safeWindows, env: nestedNpmEnv(), stdio: capture ? ['ignore', 'pipe', 'pipe'] : [stdin, 'inherit', 'inherit'] });
  if (result.error) throw Error(`${file}: ${result.error.message}`);
  if (result.status !== 0) throw Error(`${file} ${args.join(' ')} failed (${result.status ?? result.signal})${capture ? '\n' + result.stderr : ''}`);
  return result.stdout ?? '';
}

function runPackage(pkg, binary, args, options) {
  return command('npx', npmPackageArgs(pkg, binary, args), options);
}

function help() {
  console.log(`Theks AI Infra v${VERSION}\nUsage: theks-ai-infra <install|update|doctor> [--setup-node] [--skills-only] [--dry-run]\n       theks-ai-infra <onboard|sync> [--run|--dry-run]\n       theks-ai-infra run <discover|init|migrate|test|seed|backup|deploy> [--plan] [--adapter=NAME]\n       theks-ai-infra configure [--dry-run]\n       theks-ai-infra security <scan|status>\n       theks-ai-infra security db-probe <postgres|mysql>\n       theks-ai-infra architecture <scan|check|report> [--base=REF] [--baseline=FILE] [--config=FILE] [--changed|--path=PATH] [--json] [--strict]
       theks-ai-infra memory <plan|install|doctor> [--dry-run]\n\ninstall: install skills, Context Mode and global project workflow commands.\nupdate: update only Theks skills and reconcile Context Mode and commands.\nmemory: explicitly stage or verify the pinned AI Memory Linux/WSL release binary; no activation or hooks.\ndoctor: inspect versions, skills, commands and Context Mode without repair prompts.\nonboard/sync: show the project workflow; --run invokes OpenCode for a read-only proposal, without automatic approval. In Orca use /theks-onboard or /theks-sync to approve and apply a plan.\n--setup-node: explicit Linux/WSL user-scope Node 24 provisioning with NVM; may set default for new shells.\n--skills-only: omit Context Mode and command installation/diagnostics.\n--dry-run: show plan without making changes.\nRun as the coding-agent user, using public HTTPS (no SSH key required). No sudo.`);
}

function plan(o) {
  const steps = [];
  if (!compatible(process.version)) steps.push(o.setupNode ? 'Provision user-scope Node 24 with NVM and re-execute' : 'Require Node >=24.15; no automatic runtime change');
  if (o.command === 'install') steps.push('Install shared skills globally from the public HTTPS repository');
  if (o.command === 'update') steps.push('Update/discover skills only from the Theks source');
  steps.push('List global skills');
  if (!o.skillsOnly) steps.push(o.command === 'doctor' ? 'Inspect Context Mode plugin and run doctor (no repair input)' : `Ensure Context Mode ${CONTEXT_MODE}, setup OpenCode, run doctor`);
  if (!o.skillsOnly) steps.push(o.command === 'doctor' ? 'Check managed project commands' : 'Install/update managed global /theks-onboard and /theks-sync commands');
  return steps;
}

async function main() {
  const o = parseArgs(process.argv.slice(2));
  if (o.command === 'help') return help();
  if (o.command === 'architecture') { process.exitCode = architectureCommand(o.action, o); return; }
  console.log(`Theks AI Infra ${VERSION} | Node ${process.version}`);
  if (o.command === 'security' && o.action === 'db-probe') return console.log(JSON.stringify(probeDatabase(o.engine),null,2));
  if (o.command === 'run') return runnerCommand(o.action,o);
  if (o.command === 'configure' || o.command === 'security') return securityCommand(o.action ?? 'configure', {dryRun:o.dryRun});
  if (o.command === 'memory') return memoryCommand(o.action, { dryRun: o.dryRun });
  if (['onboard', 'sync'].includes(o.command)) {
    const template = commandTemplate(`theks-${o.command}`).replace(/^---\n[\s\S]*?\n---\n/, '').trim();
    if (!o.run || o.dryRun) {
      console.log(`Use /theks-${o.command} in your active OpenCode/Orca session for the approval workflow.\n\n${template}`);
      return;
    }
    command('opencode', ['run', `${template}\n\nThis is a noninteractive plan-only run. Do not write project files or attempt to approve changes.`], { cwd: process.cwd() });
    return;
  }
  if (o.dryRun) return plan(o).forEach((v, i) => console.log(`${i + 1}. ${v}`));
  if (!compatible(process.version)) {
    if (!o.setupNode) throw Error('Node >=24.15.0 required. In Linux/WSL run install --setup-node (user scope), or select an existing compatible Node.');
    if (process.platform !== 'linux') throw Error('Automatic NVM setup is Linux/WSL only. Install/select Node 24.15+ first on this platform.');
    if (process.env.THEKS_NODE_BOOTSTRAPPED === '1') throw Error('Provisioned Node did not meet the minimum. Check PATH.');
    const bootstrap = fileURLToPath(new URL('../scripts/setup-node.sh', import.meta.url));
    command('bash', [bootstrap, fileURLToPath(import.meta.url), ...process.argv.slice(2)]);
    return;
  }
  if (o.command === 'install') runPackage(SKILLS_PACKAGE, 'skills', ['add',SOURCE,'--global','--agent','opencode','--skill','*','--yes']);
  if (o.command === 'update') runPackage(SKILLS_PACKAGE, 'skills', ['update','--global','--source',SOURCE_SELECTOR,'--discover','--yes']);
  runPackage(SKILLS_PACKAGE, 'skills', ['list','--global']);
  if (o.command !== 'doctor') console.log('Environment declaration: run theks-ai-infra configure using the same npx package invocation. Unknown sensitive operations remain restricted by policy; technical enforcement is not installed.');
  if (o.skillsOnly) return;
  const plugins = command('opencode', ['plugin','list'], { capture: true });
  const installed = installedContextVersion(plugins);
  if (o.command !== 'doctor') {
    if (!installed) command('opencode', ['plugin','add',`context-mode@${CONTEXT_MODE}`]);
    else if (installed !== CONTEXT_MODE) throw Error(`Context Mode ${installed} is already installed; expected ${CONTEXT_MODE}. Refusing automatic replacement. Review version compatibility first.`);
    runPackage(`context-mode@${CONTEXT_MODE}`, 'context-mode', ['setup','--yes','--agents','opencode']);
  } else if (installed !== CONTEXT_MODE) throw Error(`Context Mode version detected: ${installed ?? 'not installed'}; expected ${CONTEXT_MODE}. Run install (no automatic repair in doctor).`);
  runPackage(`context-mode@${CONTEXT_MODE}`, 'context-mode', ['doctor','--agents','opencode'], { stdin: 'ignore' });
  const commands = reconcileCommands(undefined, { check: o.command === 'doctor' });
  console.log(`OpenCode project commands verified: ${commands.map(n => `/${n}`).join(', ')}`);
  console.log('Validation complete. Restart/reopen the coding agent when safe; no service was restarted by this CLI.');
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  main().catch(e => { console.error(`Theks AI Infra: ${e.message}`); process.exitCode = 1; });
}
