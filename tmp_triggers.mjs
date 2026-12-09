import { readFileSync } from "node:fs"
import pg from "pg"
const env = Object.fromEntries(readFileSync(".env","utf8").split(/\r?\n/).filter(l=>l&&!l.startsWith("#")&&l.includes("=")).map(l=>{const i=l.indexOf("=");return [l.slice(0,i).trim(), l.slice(i+1).trim()]}))
const client = new pg.Client({host:env.DB_HOST,port:Number(env.DB_PORT||5432),user:env.DB_USER,password:env.DB_PASSWORD,database:env.DB_DATABASE})
await client.connect()
const tg = await client.query(`SELECT tgname, pg_get_triggerdef(oid) AS def FROM pg_trigger WHERE tgrelid = 'dato_actividad_carbono'::regclass AND NOT tgisinternal`)
console.log(JSON.stringify(tg.rows,null,2))
const fn = await client.query(`SELECT proname, prosrc FROM pg_proc WHERE proname LIKE '%dato%carbono%' OR proname LIKE '%catalogo_emision%'`)
for (const r of fn.rows) { console.log('====', r.proname, '===='); console.log(r.prosrc) }
await client.end()
