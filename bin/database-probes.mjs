// Diagnostic probes only. Never authorize a subsequent migration from this snapshot.
import {spawnSync} from 'node:child_process';
export const queries={
 postgres:"SELECT json_build_object('database',current_database(),'identity',current_user,'sessionIdentity',session_user,'serverAddress',inet_server_addr(),'serverPort',inet_server_port(),'schema',current_schema(),'readOnly',current_setting('transaction_read_only'),'superuser',r.rolsuper,'createRole',r.rolcreaterole,'createDatabase',r.rolcreatedb,'bypassRls',r.rolbypassrls,'databaseOwner',pg_has_role(d.datdba,'MEMBER'),'schemaCreate',has_schema_privilege(current_user,current_schema(),'CREATE')) FROM pg_roles r JOIN pg_database d ON d.datname=current_database() WHERE r.rolname=current_user",
 mysql:"SELECT JSON_OBJECT('database',DATABASE(),'identity',CURRENT_USER(),'sessionIdentity',USER(),'serverHost',@@hostname,'serverPort',@@port,'readOnly',@@global.read_only,'serverVersion',VERSION())"
};
export function probeSpec(engine,env=process.env){
 if(engine==='postgres'){
  if(!env.PGHOST || !env.PGDATABASE || !env.PGUSER || !env.PGPORT || env.PGSERVICE || env.PGHOSTADDR || env.PGOPTIONS || env.PGSERVICEFILE || env.PGDATABASE.includes('=') || /postgres(?:ql)?:\/\//i.test(env.PGDATABASE)) throw Error('Explicit PGHOST, PGPORT, PGDATABASE, PGUSER required; indirect connection settings unsupported');
  return {file:'psql',args:['-X','-w','-A','-t','-v','ON_ERROR_STOP=1','-c',queries.postgres],env:{...env,PGCONNECT_TIMEOUT:'5',PGOPTIONS:'-c default_transaction_read_only=on -c statement_timeout=5000'}};
 }
 if(engine==='mysql'){
  if(!env.THEKS_MYSQL_HOST || !env.THEKS_MYSQL_PORT || !env.THEKS_MYSQL_DATABASE || !env.THEKS_MYSQL_USER) throw Error('Explicit THEKS_MYSQL_HOST, PORT, DATABASE and USER required');
  return {file:'mysql',args:['--no-defaults','--protocol=TCP','--connect-timeout=5','--batch','--raw','--skip-column-names','--host='+env.THEKS_MYSQL_HOST,'--port='+env.THEKS_MYSQL_PORT,'--database='+env.THEKS_MYSQL_DATABASE,'--user='+env.THEKS_MYSQL_USER,'--execute='+queries.mysql],env:{...env}};
 }
 throw Error('Unsupported database engine');
}
export function probeDatabase(engine,{env=process.env,spawn=spawnSync}={}){
 const spec=probeSpec(engine,env);
 const result=spawn(spec.file,spec.args,{env:spec.env,shell:false,encoding:'utf8',timeout:10000,maxBuffer:65536,stdio:['ignore','pipe','pipe']});
 if(result.error || result.status!==0) throw Error('Database diagnostic failed; check client installation, connectivity and credentials. Raw output suppressed.');
 let data;
 try {data=JSON.parse(result.stdout.trim());} catch {throw Error('Invalid diagnostic response');}
 if(!data || typeof data.database!=='string' || !data.database || typeof data.identity!=='string' || !data.identity) throw Error('Incomplete database identity');
 const keys=engine==='postgres'?['database','identity','sessionIdentity','serverAddress','serverPort','schema','readOnly','superuser','createRole','createDatabase','bypassRls','databaseOwner','schemaCreate']:['database','identity','sessionIdentity','serverHost','serverPort','readOnly','serverVersion'];
 return {engine,observed:Object.fromEntries(keys.map(k=>[k,data[k]??null])),scope:'Explicit diagnostic client connection only',frameworkConnectionVerified:false,effectivePrivilegesVerified:false,isolationVerified:false,migrationAuthorized:false};
}
