import {existsSync,lstatSync,readFileSync,mkdirSync,writeFileSync,realpathSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {assess,loadProfile} from './security.mjs';
const actions=['migrate','test','seed','backup','deploy'];
const adapters={
 laravel:{marker:'artisan',commands:{migrate:['php','artisan','migrate'],test:['php','artisan','test'],seed:['php','artisan','db:seed']}},
 prisma:{marker:'prisma/schema.prisma',commands:{migrate:['npx','--no-install','prisma','migrate','deploy']}},
 django:{marker:'manage.py',commands:{migrate:['python','manage.py','migrate'],test:['python','manage.py','test']}},
 alembic:{marker:'alembic.ini',commands:{migrate:['alembic','upgrade','head']}}
};
export function discoverRunners(root) {
 return Object.entries(adapters).filter(([,a])=>existsSync(join(root,a.marker))).map(([adapter])=>adapter);
}
export function manifest(adapter) {
 if (!Object.hasOwn(adapters,adapter)) throw Error('Unsupported adapter');
 return {schema:1,adapter,target:'unknown',commands:adapters[adapter].commands};
}
export function runnerPlan(config,action,profile) {
 if (!actions.includes(action)) throw Error('Unsupported action');
 if (config?.schema!==1 || !Object.hasOwn(adapters,config.adapter)) throw Error('Invalid runner manifest');
 const expected=manifest(config.adapter);
 if (JSON.stringify(config.commands)!==JSON.stringify(expected.commands)) throw Error('Runner command drift; review required');
 if (!Object.hasOwn(expected.commands,action)) throw Error('No managed adapter for this action');
 return {action,adapter:config.adapter,command:expected.commands[action],declaredTarget:['dev','test','staging','prod'].includes(config.target)?config.target:'unknown',effectiveTarget:'unverified',policy:assess(profile).policy,execution:'blocked',reason:'Effective destination and independent isolation adapter not implemented. Plan only; no command executed.',migrationNotice:action==='migrate'?'Report migration, target, changes, risk, data loss and approval before execution; report outcome afterwards.':'Inspect indirect migrations before execution.'};
}
export function runnerCommand(action,{plan=false,root=process.cwd(),adapter}={}) {
 root=realpathSync(root);
 const dir=join(root,'.theks'),path=join(dir,'runners.json');
 if (action==='discover') {console.log(JSON.stringify(discoverRunners(root)));return;}
 if (action==='init') {
   const found=discoverRunners(root);
   if (!adapter || !found.includes(adapter)) throw Error('Select a detected adapter explicitly');
   const config=manifest(adapter);
   if (plan) {console.log(JSON.stringify(config,null,2));return;}
   if (!existsSync(dir)) mkdirSync(dir,{mode:0o700});
   if (!lstatSync(dir).isDirectory()) throw Error('Invalid .theks directory');
   writeFileSync(path,JSON.stringify(config,null,2)+'\n',{flag:'wx',mode:0o600});
   console.log('Runner manifest created; execution remains disabled until target validation is implemented.');return;
 }
 if (!lstatSync(dir).isDirectory()) throw Error('Invalid .theks directory');
 const st=lstatSync(path);
 if (!st.isFile() || st.size>16384) throw Error('Invalid runner manifest file');
 const raw=readFileSync(path,'utf8');
 const result=runnerPlan(JSON.parse(raw),action,loadProfile());
 console.log(JSON.stringify({...result,manifestSha256:createHash('sha256').update(raw).digest('hex')},null,2));
 if (!plan) throw Error('Execution blocked: verified destination adapter required. Use --plan.');
}
