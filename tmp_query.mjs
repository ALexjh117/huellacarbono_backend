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

const rows = await client.query(`
  SELECT id_dato_carbono, fuente_dato, soporte_nombre, soporte_ruta, soporte_tamano,
         estado_registro, fecha_registro, id_usuario_registro
  FROM dato_actividad_carbono
  WHERE id_dato_carbono >= 340
  ORDER BY id_dato_carbono
`)
console.log('papeles', JSON.stringify(rows.rows, null, 2))

const perms = await client.query(`
  SELECT u.correo, r.codigo AS rol, p.codigo AS permiso
  FROM usuario u
  JOIN usuario_rol ur ON ur.id_usuario = u.id_usuario
  JOIN rol r ON r.id_rol = ur.id_rol
  LEFT JOIN rol_permiso rp ON rp.id_rol = r.id_rol
  LEFT JOIN permiso p ON p.id_permiso = rp.id_permiso
  WHERE u.correo IN ('analista@gmail.com', 'lulu@mail.com', 'test123@gmail.com')
    AND (p.codigo LIKE 'dato_actividad%' OR p.codigo IS NULL)
  ORDER BY u.correo, p.codigo
`)
console.log('perms', JSON.stringify(perms.rows, null, 2))

await client.end()
