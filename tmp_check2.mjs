import { readFileSync } from "node:fs"
import pg from "pg"
const env = Object.fromEntries(readFileSync(".env","utf8").split(/\r?\n/).filter(l=>l&&!l.startsWith("#")&&l.includes("=")).map(l=>{const i=l.indexOf("=");return [l.slice(0,i).trim(), l.slice(i+1).trim()]}))
const client = new pg.Client({host:env.DB_HOST,port:Number(env.DB_PORT||5432),user:env.DB_USER,password:env.DB_PASSWORD,database:env.DB_DATABASE})
await client.connect()
const cols = await client.query("SELECT column_name FROM information_schema.columns WHERE table_name='resultado_carbono' ORDER BY ordinal_position")
console.log("resultado cols", cols.rows.map(r=>r.column_name).join(", "))
const rows = await client.query(`
SELECT r.id_resultado_carbono, r.id_calculo_carbono, r.id_dato_carbono, d.soporte_ruta, d.soporte_nombre, d.fuente_dato
FROM resultado_carbono r
LEFT JOIN dato_actividad_carbono d ON d.id_dato_carbono = r.id_dato_carbono
WHERE r.id_dato_carbono IN (345,346,347,348,333,329)
   OR d.soporte_ruta IS NOT NULL
ORDER BY r.id_resultado_carbono DESC NULLS LAST
LIMIT 30`)
console.log(JSON.stringify(rows.rows,null,2))
const sin = await client.query(`
SELECT id_dato_carbono, fuente_dato, soporte_ruta, estado_registro, fecha_registro
FROM dato_actividad_carbono
WHERE fuente_dato ILIKE '%factura%' OR soporte_nombre IS NOT NULL
ORDER BY id_dato_carbono DESC LIMIT 30`)
console.log("facturas", JSON.stringify(sin.rows,null,2))
await client.end()
