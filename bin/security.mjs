import { existsSync, lstatSync, readFileSync, mkdirSync, openSync, closeSync, writeFileSync, renameSync, unlinkSync } from 'node:fs';
import { homedir, platform } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { createInterface } from 'node:readline/promises';

export const roles = ['dev','staging','prod','mixed','unknown'];
export const accesses = ['none','readonly','write','unknown'];
export function validateProfile(p) {
  return p?.schema === 1 && roles.includes(p.role) && accesses.includes(p.productionAccess);
}
export function profilePath(home = homedir()) {
  return join(home,'.config','theks-ai-infra','environment.json');
}
export function loadProfile(path = profilePath()) {
  try {
    const st = lstatSync(path);
    if (!st.isFile() || st.size > 4096 || (platform() !== 'win32' && (st.mode & 0o077))) return null;
    const p = JSON.parse(readFileSync(path,'utf8'));
    return validateProfile(p) ? {schema:1,role:p.role,productionAccess:p.productionAccess} : null;
  } catch { return null; }
}
export function saveProfile(path, p) {
  if (!validateProfile(p)) throw Error('Invalid environment declaration');
  const dir = join(path,'..');
  mkdirSync(dir,{recursive:true,mode:0o700});
  if (!lstatSync(dir).isDirectory()) throw Error('Invalid configuration directory');
  const temp = join(dir,'.environment-'+randomUUID());
  const fd = openSync(temp,'wx',0o600);
  try {
    try { writeFileSync(fd,JSON.stringify({schema:1,role:p.role,productionAccess:p.productionAccess},null,2)+'\n'); }
    finally { closeSync(fd); }
    renameSync(temp,path);
  } finally { if (existsSync(temp)) unlinkSync(temp); }
}
export function inventory(cwd = process.cwd(), env = process.env) {
  const indicators = [];
  const markers = ['.env','.env.production','.env.local','compose.yaml','compose.yml','docker-compose.yml','Dockerfile','package.json','composer.json','pyproject.toml','go.mod','Cargo.toml','terraform.tf','kubeconfig'];
  for (const name of markers) if (existsSync(join(cwd,name))) indicators.push('project marker: '+name);
  for (const name of ['DATABASE_URL','DB_HOST','PGHOST','MYSQL_HOST','REDIS_URL','AWS_ACCESS_KEY_ID','AWS_PROFILE','GOOGLE_APPLICATION_CREDENTIALS','AZURE_CLIENT_SECRET','KUBECONFIG','DOCKER_HOST','SSH_AUTH_SOCK']) {
    if (Object.hasOwn(env,name)) indicators.push('environment variable present: '+name);
  }
  if (platform() === 'linux') for (const name of ['/var/run/docker.sock','/run/podman/podman.sock','/run/systemd/system']) if (existsSync(name)) indicators.push('system marker: '+name);
  return {platform:platform(),indicators,scope:'Current directory, selected environment variable names and system marker existence only; no values, network probes, service or privilege verification.'};
}
export function assess(p) {
  return {declaredRole:p?.role ?? 'unknown',declaredProductionAccess:p?.productionAccess ?? 'unknown',policy:!p || p.role === 'unknown' ? 'unknown-sensitive-restricted' : p.role === 'prod' ? 'production-restricted' : p.role === 'mixed' || p.productionAccess !== 'none' ? 'mixed-target-restricted' : 'development-autonomy',isolationVerified:false,enforcement:'not implemented',reason:'Declaration and local indicators do not establish effective destination, identity or isolation.'};
}
export async function securityCommand(action,{dryRun=false,path=profilePath()}={}) {
  if (action === 'configure') {
    if (dryRun) { console.log('Would request environment declaration and save only role and production access. No service changes.'); return; }
    if (!process.stdin.isTTY || !process.stdout.isTTY) throw Error('configure requires an interactive terminal');
    const rl = createInterface({input:process.stdin,output:process.stdout});
    try {
      const role = (await rl.question('Environment (dev/staging/prod/mixed/unknown) [unknown]: ')).trim().toLowerCase() || 'unknown';
      const productionAccess = (await rl.question('Production access (none/readonly/write/unknown) [unknown]: ')).trim().toLowerCase() || 'unknown';
      const p = {schema:1,role,productionAccess};
      if (!validateProfile(p)) throw Error('Invalid selection; no configuration saved');
      if ((await rl.question('Save declaration only? [y/N]: ')).trim().toLowerCase() !== 'y') return;
      saveProfile(path,p);
    } finally { rl.close(); }
  }
  const result = assess(loadProfile(path));
  if (action !== 'status') result.discovery = inventory();
  console.log(JSON.stringify(result,null,2));
}
