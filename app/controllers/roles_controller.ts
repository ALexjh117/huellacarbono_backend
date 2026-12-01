import RolService from '#services/rol_service'
import { alcanceDe } from '#services/tenencia'
import RolTransformer from '#transformers/rol_transformer'
import { listQueryValidator } from '#validators/usuario'
import {
  createRoleValidator,
  syncRolePermissionsValidator,
  updateRoleValidator,
} from '#validators/rol'
import { Exception } from '@adonisjs/core/exceptions'
import type { HttpContext } from '@adonisjs/core/http'

function resourceId(value: string) {
  const id = Number(value)
  if (!Number.isInteger(id) || id < 1) {
    throw new Exception('El rol no existe', { status: 404, code: 'E_NOT_FOUND' })
  }
  return id
}

function includeInactive(request: HttpContext['request']) {
  const value = request.input('includeInactive')
  return {
    includeInactive:
      value === undefined || value === ''
        ? undefined
        : value === true || value === 'true'
          ? true
          : value === false || value === 'false'
            ? false
            : value,
  }
}

export default class RolesController {
  async index({ auth, request, serialize }: HttpContext) {
    const query = await request.validateUsing(listQueryValidator, {
      data: includeInactive(request),
    })
    const alcance = await alcanceDe(auth.getUserOrFail().id)
    const roles = await new RolService().list(query.includeInactive ?? false, alcance)
    return serialize(RolTransformer.transform(roles))
  }

  async show({ auth, params, serialize }: HttpContext) {
    const alcance = await alcanceDe(auth.getUserOrFail().id)
    const role = await new RolService().show(resourceId(params.id), alcance)
    return serialize(RolTransformer.transform(role))
  }

  async store({ auth, request, serialize }: HttpContext) {
    const payload = await request.validateUsing(createRoleValidator)
    const alcance = await alcanceDe(auth.getUserOrFail().id)
    const role = await new RolService().create(payload, alcance)
    return serialize(RolTransformer.transform(role))
  }

  async update({ auth, params, request, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateRoleValidator)
    const alcance = await alcanceDe(auth.getUserOrFail().id)
    const role = await new RolService().update(resourceId(params.id), payload, alcance)
    return serialize(RolTransformer.transform(role))
  }

  async syncPermissions({ auth, params, request, serialize }: HttpContext) {
    const payload = await request.validateUsing(syncRolePermissionsValidator)
    const alcance = await alcanceDe(auth.getUserOrFail().id)
    const role = await new RolService().syncPermissions(
      resourceId(params.id),
      payload.codes,
      alcance
    )
    return serialize(RolTransformer.transform(role))
  }
}
