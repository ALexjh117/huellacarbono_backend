/**
 * Valores que el léxico del asistente de caracterización puede referenciar.
 *
 * Las fuentes son los identificadores de `motor/conocimiento.ts` del frontend
 * (la guía de caracterización); no son filas del catálogo de emisiones. Si el
 * frontend incorpora una fuente nueva, se agrega aquí para poder alimentarla.
 */
export const FUENTES_ASISTENTE = [
  'electricidad',
  'vehiculos',
  'combustion_fija',
  'refrigerantes',
  'calor_vapor',
  'procesos',
  'transporte_contratado',
  'compras',
  'viajes',
  'desplazamiento',
  'residuos',
  'asistentes',
  'alimentacion',
  'alojamiento',
] as const

export const ENTIDADES_ASISTENTE = ['hogar', 'empresa', 'organizacion', 'proyecto'] as const

export const CONFIANZAS_ASISTENTE = ['alta', 'media'] as const

export const ORIGENES_ASISTENTE = ['SEMILLA', 'IMPORTACION', 'MANUAL'] as const

export type FuenteAsistente = (typeof FUENTES_ASISTENTE)[number]
export type EntidadAsistente = (typeof ENTIDADES_ASISTENTE)[number]
export type ConfianzaAsistente = (typeof CONFIANZAS_ASISTENTE)[number]
export type OrigenAsistente = (typeof ORIGENES_ASISTENTE)[number]

/** Valor guardado cuando el término sirve para cualquier tipo de entidad. */
export const TODAS_LAS_ENTIDADES = 'todas'
