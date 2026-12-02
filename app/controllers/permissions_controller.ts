import RolService from '#services/rol_service'
import { alcanceDe } from '#services/tenencia'
import type { HttpContext } from '@adonisjs/core/http'

export default class PermissionsController {
  async index({ auth, serialize }: HttpContext) {
    const alcance = await alcanceDe(auth.getUserOrFail().id)
    const servicio = new RolService()
    return serialize({
      permissions: await servicio.catalog(alcance),
      presets: servicio.presets(alcance),
    })
  }
}
