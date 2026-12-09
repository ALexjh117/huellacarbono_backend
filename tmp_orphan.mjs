import { readFileSync } from "node:fs"
import pg from "pg"
const env = Object.fromEntries(readFileSync(".env","utf8").split(/\r?\n/).filter(l=>l&&!l.startsWith("#")&&l.includes("=")).map(l=>{const i=l.indexOf("=");return [l.slice(0,i).trim(), l.slice(i+1).trim()]}))
const client = new pg.Client({host:env.DB_HOST,port:Number(env.DB_PORT||5432),user:env.DB_USER,password:env.DB_PASSWORD,database:env.DB_DATABASE})
await client.connect()
// Find an admin user and see recent failed patterns: papeles with fuente mentioning factura but no soporte
const orphan = await client.query(`
SELECT id_dato_carbono, fuente_dato, soporte_ruta, estado_registro, fecha_registro, id_usuario_registro
FROM dato_actividad_carbono
WHERE (fuente_dato ILIKE '%pdf%' OR fuente_dato ILIKE '%factura%' OR fuente_dato ILIKE '%.pdf')
  AND soporte_ruta IS NULL
ORDER BY id_dato_carbono DESC LIMIT 20`)
console.log("orphans (factura name, no file)", JSON.stringify(orphan.rows,null,2))
const users = await client.query(`SELECT id_usuario, correo, estado FROM usuario ORDER BY id_usuario DESC LIMIT 5`)
console.log("users", users.rows)
await client.end()
