import { BaseTransformer } from '@adonisjs/core/transformers'

type ActividadEmisionDto = {
  id: number
  codigo: string
  nombre: string
  alcanceId: number
  alcanceCodigo: string
  alcanceNombre: string
  active: boolean
}

type SubcategoriaEmisionDto = {
  id: number
  codigo: string
  nombre: string
  actividadEmisionId: number
  actividadCodigo: string
  actividadNombre: string
  alcanceId: number | null
  alcanceCodigo: string
  alcanceNombre: string
  active: boolean
}

type FuenteEmisionDto = {
  id: number
  codigo: string
  nombre: string
  descripcion: string
  actividadId: number | null
  actividadCodigo: string
  actividadNombre: string
  alcanceId: number | null
  alcanceCodigo: string
  alcanceNombre: string
  subcategoriaId: number | null
  subcategoriaCodigo: string
  subcategoriaNombre: string
  active: boolean
}

export class ActividadEmisionTransformer extends BaseTransformer<ActividadEmisionDto> {
  toObject() {
    return { ...this.resource }
  }
}

export class SubcategoriaEmisionTransformer extends BaseTransformer<SubcategoriaEmisionDto> {
  toObject() {
    return { ...this.resource }
  }
}

export class FuenteEmisionTransformer extends BaseTransformer<FuenteEmisionDto> {
  toObject() {
    return { ...this.resource }
  }
}
