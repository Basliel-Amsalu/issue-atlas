import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
export function createDatabase(path=':memory:'){
  const sqlite=new DatabaseSync(path);sqlite.exec(readFileSync(new URL('../migrations/0001_workspace.sql',import.meta.url),'utf8'));
  const db={prepare(sql){const statement=sqlite.prepare(sql);let params=[];const wrapper={bind(...values){params=values;return wrapper;},async first(){return statement.get(...params)||null;},async all(){return {results:statement.all(...params)};},async run(){const r=statement.run(...params);return {success:true,meta:{changes:Number(r.changes)}};},_run(){const r=statement.run(...params);return {success:true,meta:{changes:Number(r.changes)}};}};return wrapper;},async batch(statements){sqlite.exec('BEGIN');try{const result=statements.map(s=>s._run());sqlite.exec('COMMIT');return result;}catch(error){sqlite.exec('ROLLBACK');throw error;}},close(){sqlite.close();}};return db;
}
