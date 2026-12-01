import CentroFormacion from '#models/centro_formacion'
import Rol from '#models/rol'
import Usuario from '#models/usuario'
import { rethrowDatabaseError } from '#services/database_error'
import { esAdministradorGeneral, ROL_CENTRO, ROL_GENERAL, type Alcance } from '#services/tenencia'
import { Exception } from '@adonisjs/core/exceptions'
import db from '@adonisjs/lucid/services/db'

type CreateUserPayload = {
  nombres: string
  apellidos: string
  email: string
  password: string
  roleIds: number[]
  centroId?: number
}

type UpdateUserPayload = {
  nombres?: string
  apellidos?: string
  email?: string
  password?: string
  active?: boolean
  centroId?: number
}

type ListUsersQuery = {
  page: number
  perPage: number
  includeInactive: boolean
}

export default class UsuarioService {
  async list(query: ListUsersQuery, alcance: Alcance) {
    const users = this.consulta().orderBy('id_usuario', 'asc')
    this.limitar(users, alcance)

    if (!query.includeInactive) {
      users.where('estado', true)
    }

    return users.paginate(query.page, query.perPage)
  }

  async show(id: number, alcance?: Alcance) {
    const user = await this.consulta().where('id', id).first()

    if (!user || (alcance && !this.visible(alcance, user))) {
      throw new Exception('El usuario no existe', { status: 404, code: 'E_NOT_FOUND' })
    }

    return user
  }

  async options(alcance: Alcance) {
    const roles = Rol.query().where('estado', true).orderBy('nombre', 'asc')
    if (esAdministradorGeneral(alcance)) {
      roles.whereNull('centroId').whereIn('nombre', [ROL_GENERAL, ROL_CENTRO])
    } else if (alcance.centroId) roles.where('centroId', alcance.centroId)
    else return []

    const lista = await roles
    return lista.map((role) => ({
      id: role.id,
      name: role.nombre,
      description: role.descripcion ?? '',
      centroId: role.centroId,
    }))
  }

  async create(payload: CreateUserPayload, alcance: Alcance) {
    const roles = await this.assertActiveRoles(payload.roleIds)
    const centroId = await this.centroParaRoles(alcance, roles, payload.centroId, true)

    try {
      const user = await Usuario.create({
        nombres: payload.nombres,
        apellidos: payload.apellidos,
        email: payload.email,
        password: payload.password,
        estado: true,
        centroId,
      })
      await user.related('roles').sync(roles.map((rol) => rol.id))
      return await this.show(user.id)
    } catch (error) {
      rethrowDatabaseError(error, 'No se pudo crear el usuario')
    }
  }

  async update(id: number, payload: UpdateUserPayload, alcance: Alcance) {
    const user = await this.show(id, alcance)

    if (payload.active === false && !user.estado) {
      throw new Exception('El usuario ya está inactivo', { status: 409, code: 'E_CONFLICT' })
    }

    if (id === alcance.usuarioId && payload.active === false) {
      throw new Exception('No puedes desactivar tu propia cuenta', {
        status: 422,
        code: 'E_VALIDATION_ERROR',
      })
    }

    if (payload.active === false) {
      await this.assertKeepsAnAdmin(user, false, null)
    }

    if (payload.nombres !== undefined) user.nombres = payload.nombres
    if (payload.apellidos !== undefined) user.apellidos = payload.apellidos
    if (payload.email !== undefined) user.email = payload.email
    if (payload.password !== undefined) user.password = payload.password
    if (payload.active !== undefined) user.estado = payload.active

    if (payload.centroId !== undefined) {
      user.centroId = await this.centroAlEditar(alcance, user, payload.centroId)
    }

    try {
      await user.save()
    } catch (error) {
      rethrowDatabaseError(error, 'No se pudo actualizar el usuario')
    }

    return this.show(user.id)
  }

  async syncRoles(id: number, roleIds: number[], alcance: Alcance) {
    const user = await this.show(id, alcance)
    const roles = await this.assertActiveRoles(roleIds)
    const centroId = await this.centroParaRoles(alcance, roles, user.centroId, false)
    await this.assertKeepsAnAdmin(
      user,
      user.estado,
      roles.map((rol) => rol.id)
    )

    try {
      await db.transaction(async (trx) => {
        user.useTransaction(trx)
        user.centroId = centroId
        await user.save()
        await user.related('roles').sync(roles.map((rol) => rol.id))
      })
    } catch (error) {
      rethrowDatabaseError(error, 'No se pudieron asignar los roles')
    }

    return this.show(user.id)
  }

  private consulta() {
    return Usuario.query()
      .preload('roles', (roles) => {
        roles.orderBy('nombre', 'asc').preload('permisos')
      })
      .preload('centro', (centro) => {
        centro.preload('regional')
      })
  }

  private limitar(query: ReturnType<typeof Usuario.query>, alcance: Alcance) {
    if (esAdministradorGeneral(alcance)) return
    if (!alcance.centroId) {
      query.whereRaw('1 = 0')
      return
    }
    query.where('centroId', alcance.centroId)
  }

  private visible(alcance: Alcance, user: Usuario) {
    if (esAdministradorGeneral(alcance)) return true
    return alcance.centroId !== null && user.centroId === alcance.centroId
  }

  private async assertActiveRoles(roleIds: number[]) {
    const uniqueIds = [...new Set(roleIds)]

    if (!uniqueIds.length) return []

    const found = await Rol.query().whereIn('id', uniqueIds).where('estado', true)
    if (found.length !== uniqueIds.length) {
      throw new Exception('Hay un rol que no existe o está inactivo', {
        status: 422,
        code: 'E_VALIDATION_ERROR',
      })
    }

    return found
  }

  private async centroParaRoles(
    alcance: Alcance,
    roles: Rol[],
    centroSolicitado: number | null | undefined,
    centroExplicito: boolean
  ) {
    if (!esAdministradorGeneral(alcance)) {
      if (!alcance.centroId) {
        throw new Exception('Tu usuario no tiene un centro de formación asignado', {
          status: 403,
          code: 'E_FORBIDDEN',
        })
      }
      if (roles.some((rol) => rol.centroId !== alcance.centroId)) {
        throw new Exception('Solo puedes asignar perfiles de tu centro', {
          status: 403,
          code: 'E_FORBIDDEN',
        })
      }
      return alcance.centroId
    }

    if (roles.length === 0) return null

    const centros = new Set(roles.map((rol) => rol.centroId))
    if (centros.size > 1) {
      throw new Exception('Los perfiles elegidos no pertenecen al mismo centro', {
        status: 422,
        code: 'E_VALIDATION_ERROR',
      })
    }

    const centroDelRol = roles[0].centroId
    if (centroDelRol !== null) {
      if (centroExplicito && centroSolicitado && centroSolicitado !== centroDelRol) {
        throw new Exception('El centro no coincide con el perfil', {
          status: 422,
          code: 'E_VALIDATION_ERROR',
        })
      }
      return centroDelRol
    }

    const nombres = new Set(roles.map((rol) => rol.nombre))
    if (nombres.has(ROL_GENERAL) && nombres.has(ROL_CENTRO)) {
      throw new Exception('Un usuario no puede ser administrador general y de centro a la vez', {
        status: 422,
        code: 'E_VALIDATION_ERROR',
      })
    }
    if (nombres.has(ROL_GENERAL)) {
      if (centroExplicito && centroSolicitado) {
        throw new Exception('El administrador general no pertenece a un centro', {
          status: 422,
          code: 'E_VALIDATION_ERROR',
        })
      }
      return null
    }
    if (nombres.has(ROL_CENTRO)) {
      if (!centroSolicitado) {
        throw new Exception('Asigna el centro de formación del administrador', {
          status: 422,
          code: 'E_VALIDATION_ERROR',
        })
      }
      await this.centroActivo(centroSolicitado)
      return centroSolicitado
    }

    if (centroSolicitado) {
      await this.centroActivo(centroSolicitado)
      return centroSolicitado
    }
    return null
  }

  private async centroAlEditar(alcance: Alcance, user: Usuario, centroId: number) {
    if (!esAdministradorGeneral(alcance)) {
      if (centroId !== alcance.centroId) {
        throw new Exception('No puedes mover un usuario a otro centro', {
          status: 403,
          code: 'E_FORBIDDEN',
        })
      }
      return alcance.centroId
    }

    if (!user.roles) await user.load('roles')
    if (user.roles.some((rol) => rol.nombre === ROL_GENERAL)) {
      throw new Exception('El administrador general no pertenece a un centro', {
        status: 422,
        code: 'E_VALIDATION_ERROR',
      })
    }
    await this.centroActivo(centroId)
    return centroId
  }

  private async centroActivo(centroId: number) {
    const centro = await CentroFormacion.query().where('id', centroId).where('estado', true).first()
    if (!centro) {
      throw new Exception('El centro de formación no existe o está inactivo', {
        status: 422,
        code: 'E_VALIDATION_ERROR',
      })
    }
    return centro
  }

  private async assertKeepsAnAdmin(
    user: Usuario,
    nextActive: boolean,
    nextRoleIds: number[] | null
  ) {
    if (!user.roles) await user.load('roles')

    const adminRole = await Rol.findBy('nombre', ROL_GENERAL)
    if (!adminRole) return

    const hasAdmin = user.roles.some((role) => role.id === adminRole.id)
    if (!user.estado || !hasAdmin) return

    const keepsAdmin = nextActive && (nextRoleIds === null || nextRoleIds.includes(adminRole.id))
    if (keepsAdmin) return

    const another = await Usuario.query()
      .where('estado', true)
      .whereNot('id', user.id)
      .whereHas('roles', (roles) => {
        roles.where('id', adminRole.id)
      })
      .first()

    if (!another) {
      throw new Exception('Debe quedar al menos un administrador activo', {
        status: 409,
        code: 'E_CONFLICT',
      })
    }
  }
}
