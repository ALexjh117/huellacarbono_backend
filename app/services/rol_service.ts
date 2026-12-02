import {
  esPermisoDelegable,
  isSystemRole,
  PERMISSIONS,
  presetsVisibles,
} from '#data/permission_catalog'
import Permiso from '#models/permiso'
import Rol from '#models/rol'
import { rethrowDatabaseError } from '#services/database_error'
import { esAdministradorGeneral, type Alcance } from '#services/tenencia'
import { Exception } from '@adonisjs/core/exceptions'
import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'

type CreateRolePayload = {
  name: string
  description?: string
}

type UpdateRolePayload = {
  name?: string
  description?: string
  active?: boolean
}

export default class RolService {
  async list(includeInactive: boolean, alcance: Alcance) {
    const query = Rol.query().preload('permisos').orderBy('nombre', 'asc')
    this.limitar(query, alcance)
    if (!includeInactive) query.where('estado', true)
    return query
  }

  async show(id: number, alcance: Alcance) {
    const role = await Rol.query().where('id', id).preload('permisos').first()
    if (!role || !this.enAlcance(alcance, role)) {
      throw new Exception('El rol no existe', { status: 404, code: 'E_NOT_FOUND' })
    }
    return role
  }

  async catalog(alcance: Alcance) {
    const permisos = await Permiso.query().orderBy('codigo', 'asc').preload('roles')
    const visibles = esAdministradorGeneral(alcance)
      ? permisos
      : permisos.filter((permiso) => esPermisoDelegable(permiso.codigo))

    return visibles.map((permiso) => ({
      code: permiso.codigo,
      name: permiso.nombre,
      roles: permiso.roles
        .filter((rol) => rol.estado && this.enAlcance(alcance, rol))
        .map((rol) => rol.nombre)
        .sort(),
    }))
  }

  /** Paquetes de permisos para atajos de la UI (p. ej. proceso completo de huella). */
  presets(alcance: Alcance) {
    return presetsVisibles(!esAdministradorGeneral(alcance))
  }

  async create(payload: CreateRolePayload, alcance: Alcance) {
    const nombre = payload.name.trim()
    if (isSystemRole(nombre)) {
      throw new Exception('Ese nombre está reservado para un perfil del sistema', {
        status: 422,
        code: 'E_VALIDATION_ERROR',
      })
    }

    const centroId = this.centroDelActor(alcance)
    if (await this.nombreOcupado(nombre, centroId)) {
      throw new Exception('Ya existe un rol con ese nombre', {
        status: 409,
        code: 'E_DUPLICATE',
      })
    }

    try {
      const role = await Rol.create({
        nombre,
        descripcion: this.description(payload.description),
        estado: true,
        centroId,
      })
      return await this.show(role.id, alcance)
    } catch (error) {
      rethrowDatabaseError(error, 'No se pudo crear el rol')
    }
  }

  async update(id: number, payload: UpdateRolePayload, alcance: Alcance) {
    const role = await this.show(id, alcance)

    if (payload.active === false && !role.estado) {
      throw new Exception('El rol ya está inactivo', { status: 409, code: 'E_CONFLICT' })
    }

    if (this.esDeSistema(role)) {
      if (payload.name !== undefined && payload.name.trim() !== role.nombre) {
        throw new Exception('No se puede renombrar un rol del sistema', {
          status: 422,
          code: 'E_VALIDATION_ERROR',
        })
      }
      if (payload.active === false) {
        throw new Exception('No se puede desactivar un rol del sistema', {
          status: 422,
          code: 'E_VALIDATION_ERROR',
        })
      }
    }

    if (payload.name !== undefined && payload.name.trim() !== role.nombre) {
      const nombre = payload.name.trim()
      if (isSystemRole(nombre)) {
        throw new Exception('Ese nombre está reservado para un perfil del sistema', {
          status: 422,
          code: 'E_VALIDATION_ERROR',
        })
      }
      if (await this.nombreOcupado(nombre, role.centroId, id)) {
        throw new Exception('Ya existe un rol con ese nombre', {
          status: 409,
          code: 'E_DUPLICATE',
        })
      }
      role.nombre = nombre
    }

    if (payload.description !== undefined) {
      role.descripcion = this.description(payload.description)
    }

    if (payload.active !== undefined) {
      role.estado = payload.active
    }

    try {
      await role.save()
    } catch (error) {
      rethrowDatabaseError(error, 'No se pudo actualizar el rol')
    }

    return this.show(role.id, alcance)
  }

  async syncPermissions(id: number, codes: string[], alcance: Alcance) {
    const role = await this.show(id, alcance)
    const unique = [...new Set(codes)]

    if (!esAdministradorGeneral(alcance) && unique.some((codigo) => !esPermisoDelegable(codigo))) {
      throw new Exception('Hay un permiso que el administrador del centro no puede asignar', {
        status: 422,
        code: 'E_VALIDATION_ERROR',
      })
    }

    try {
      await db.transaction(async (trx) => {
        const found =
          unique.length === 0
            ? []
            : await Permiso.query({ client: trx }).whereIn('codigo', unique)
        if (found.length !== unique.length) {
          throw new Exception('Hay un permiso que no existe', {
            status: 422,
            code: 'E_VALIDATION_ERROR',
          })
        }

        role.useTransaction(trx)
        await role.related('permisos').sync(found.map((permiso) => permiso.id))

        if (!(await this.quedaUnAdministrador(trx))) {
          throw new Exception(
            'Debe quedar un usuario activo que pueda administrar usuarios y roles',
            { status: 409, code: 'E_CONFLICT' }
          )
        }
      })
    } catch (error) {
      rethrowDatabaseError(error, 'No se pudieron guardar los permisos')
    }

    return this.show(id, alcance)
  }

  private limitar(query: ReturnType<typeof Rol.query>, alcance: Alcance) {
    if (esAdministradorGeneral(alcance)) {
      query.whereNull('centroId')
      return
    }
    if (!alcance.centroId) {
      query.whereRaw('1 = 0')
      return
    }
    query.where('centroId', alcance.centroId)
  }

  private enAlcance(alcance: Alcance, role: { centroId: number | null }) {
    if (esAdministradorGeneral(alcance)) return role.centroId === null
    return alcance.centroId !== null && role.centroId === alcance.centroId
  }

  private centroDelActor(alcance: Alcance) {
    if (esAdministradorGeneral(alcance)) return null
    if (!alcance.centroId) {
      throw new Exception('Tu usuario no tiene un centro de formación asignado', {
        status: 403,
        code: 'E_FORBIDDEN',
      })
    }
    return alcance.centroId
  }

  private esDeSistema(role: Rol) {
    return role.centroId === null && isSystemRole(role.nombre)
  }

  private async nombreOcupado(nombre: string, centroId: number | null, exceptoId?: number) {
    const query = Rol.query().where('nombre', nombre)
    if (centroId === null) query.whereNull('centroId')
    else query.where('centroId', centroId)
    if (exceptoId) query.whereNot('id', exceptoId)
    return query.first()
  }

  private async quedaUnAdministrador(trx: TransactionClientContract) {
    const codes = PERMISSIONS.map((permission) => permission.code)
    const placeholders = codes.map(() => '?').join(', ')
    const result = await trx.rawQuery(
      `
      SELECT u.id_usuario
      FROM usuario u
      INNER JOIN usuario_rol ur ON ur.id_usuario = u.id_usuario
      INNER JOIN rol r ON r.id_rol = ur.id_rol AND r.estado = TRUE
      INNER JOIN rol_permiso rp ON rp.id_rol = r.id_rol
      INNER JOIN permiso p ON p.id_permiso = rp.id_permiso
      WHERE u.estado = TRUE AND p.codigo IN (${placeholders})
      GROUP BY u.id_usuario
      HAVING COUNT(DISTINCT p.codigo) = ?
      LIMIT 1
      `,
      [...codes, codes.length]
    )
    const rows = (result as { rows?: unknown[] }).rows ?? []
    return rows.length > 0
  }

  private description(value: string | undefined) {
    const trimmed = value?.trim()
    return trimmed ? trimmed : null
  }
}
