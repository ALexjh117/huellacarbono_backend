import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

export default class ForceJsonResponseMiddleware {
  handle(ctx: HttpContext, next: NextFn) {
    // Las descargas de PDF de soporte deben conservar Accept binario;
    // forzar JSON rompe Content-Disposition / attachment en el navegador.
    const metodo = ctx.request.method()
    const ruta = ctx.request.url()
    const descargaSoporte = metodo === 'GET' && /\/soporte\/?(\?|$)/.test(ruta)
    if (!descargaSoporte) {
      ctx.request.request.headers.accept = 'application/json'
    }
    return next()
  }
}
