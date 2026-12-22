import { DatabaseSync } from 'node:sqlite'
import { readFileSync,readdirSync } from 'node:fs'

function setup(){
 const sqlite=new DatabaseSync(':memory:')
 for(const name of readdirSync('migrations').filter(x=>x.endsWith('.sql')).sort())sqlite.exec(readFileSync('migrations/'+name,'utf8'))
 const DB={
  prepare(sql){return {run:()=>sqlite.prepare(sql).run(),bind(...args){
   const stmt=sqlite.prepare(sql)
   return {first:()=>stmt.get(...args),all:()=>({results:stmt.all(...args)}),run:()=>({meta:stmt.run(...args)})}
  }}},
  batch(stmts){sqlite.exec('BEGIN');try{const result=stmts.map(s=>s.run());sqlite.exec('COMMIT');return result}catch(e){sqlite.exec('ROLLBACK');throw e}}
 }
 return {DB,sqlite,MODE:'local',OTP_KEY:crypto.randomUUID(),SMS_PROVIDER:'console'}
}

export { setup }
