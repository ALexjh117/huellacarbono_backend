import { readFileSync } from 'node:fs'
import pg from 'pg'

const env = Object.fromEntries(
  readFileSync('.env', 'utf8')
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith('#') && l.includes('='))
    .map((l) => {
      const i = l.indexOf('=')
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()]
    })
)

const client = new pg.Client({
  host: env.DB_HOST,
  port: Number(env.DB_PORT || 5432),
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_DATABASE,
})

await client.connect()
const cols = await client.query(
  `SELECT column_name, data_type
   FROM information_schema.columns
   WHERE table_name='dato_actividad_carbono' AND column_name LIKE 'soporte%'
   ORDER BY column_name`
)
console.log('cols', cols.rows)

const rows = await client.query(
  `SELECT id_dato_carbono, fuente_dato, soporte_nombre, soporte_ruta, soporte_mime,
          soporte_tamano, estado_registro
   FROM dato_actividad_carbono
   ORDER BY id_dato_carbono DESC
   LIMIT 20`
)
console.log(JSON.stringify(rows.rows, null, 2))

const calc = await client.query(
  `SELECT r.id_resultado, r.id_dato_carbono, d.soporte_ruta, d.soporte_nombre, d.fuente_dato
   FROM resultado_carbono r
   LEFT JOIN dato_actividad_carbono d ON d.id_dato_carbono = r.id_dato_carbono
   ORDER BY r.id_resultado DESC
   LIMIT 15`
)
console.log('resultados recientes', JSON.stringify(calc.rows, null, 2))

await client.end()
