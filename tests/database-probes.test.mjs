import {test} from 'node:test';
import assert from 'node:assert/strict';
import {probeSpec,probeDatabase} from '../bin/database-probes.mjs';
const pg={PGHOST:'localhost',PGPORT:'5432',PGDATABASE:'test',PGUSER:'agent',PGPASSWORD:'secret'};
test('postgres probe uses fixed read-only diagnostic and never authorizes migration',()=>{
 const result=probeDatabase('postgres',{env:pg,spawn:(file,args,opts)=>{assert.equal(file,'psql');assert.equal(opts.shell,false);assert.match(opts.env.PGOPTIONS,/default_transaction_read_only=on/);assert.doesNotMatch(args.join(' '),/secret/);return {status:0,stdout:JSON.stringify({database:'test',identity:'agent',superuser:false,secret:'canary'})};}});
 assert.equal(result.migrationAuthorized,false);assert.equal(result.frameworkConnectionVerified,false);assert.doesNotMatch(JSON.stringify(result),/canary/);
});
test('reject indirect or incomplete connection settings',()=>{assert.throws(()=>probeSpec('postgres',{...pg,PGSERVICE:'prod'}));assert.throws(()=>probeSpec('postgres',{...pg,PGDATABASE:'postgresql://prod/db'}));assert.throws(()=>probeSpec('mysql',{}));});
test('mysql diagnostic never executes migration or exposes errors',()=>{
 const env={THEKS_MYSQL_HOST:'localhost',THEKS_MYSQL_PORT:'3306',THEKS_MYSQL_DATABASE:'test',THEKS_MYSQL_USER:'agent',MYSQL_PWD:'secret'};
 const result=probeDatabase('mysql',{env,spawn:(file,args,opts)=>{assert.equal(file,'mysql');assert.equal(opts.shell,false);assert.doesNotMatch(args.join(' '),/secret/);return {status:0,stdout:'{"database":"test","identity":"agent@localhost"}'};}});
 assert.equal(result.effectivePrivilegesVerified,false);
 assert.throws(()=>probeDatabase('mysql',{env,spawn:()=>({status:1,stderr:'secret'})}),e=>!e.message.includes('secret'));
});
