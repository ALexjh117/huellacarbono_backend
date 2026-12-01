import RolService from '#services/rol_service'
import { alcanceDe } from '#services/tenencia'
import type { HttpContext } from '@adonisjs/core/http'

export default class PermissionsController {
  async index({ auth, serialize }: HttpContext) {
    const alcance = await alcanceDe(auth.getUserOrFail().id)
    return serialize({ permissions: await new RolService().catalog(alcance) })
  }
}
