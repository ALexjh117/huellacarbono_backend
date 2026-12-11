/**
 * Catálogo de códigos que la API sabe autorizar. La asignación vive en
 * rol_permiso. El administrador general crea al administrador de cada centro;
 * ese administrador crea los perfiles de su centro.
 */
export const SYSTEM_ROLE_SEEDS = [
  {
    nombre: 'ADMINISTRADOR',
    descripcion: 'Administracion general de usuarios, configuracion y seguridad',
  },
  {
    nombre: 'ADMIN_CENTRO',
    descripcion: 'Administra los usuarios y perfiles de un centro de formación',
  },
  {
    nombre: 'RESPONSABLE_AMBIENTAL',
    descripcion: 'Gestiona informacion ambiental y ejecuta calculos',
  },
  {
    nombre: 'ANALISTA_AMBIENTAL',
    descripcion: 'Analiza resultados, indicadores y tendencias',
  },
  {
    nombre: 'USUARIO_CONSULTA',
    descripcion: 'Consulta informacion y reportes autorizados',
  },
] as const

export type SystemRoleName = (typeof SYSTEM_ROLE_SEEDS)[number]['nombre']

const ADMIN: SystemRoleName = 'ADMINISTRADOR'
const CENTRO: SystemRoleName = 'ADMIN_CENTRO'

export const PERMISSIONS = [
  { code: 'usuario.ver', name: 'Ver usuarios', roles: [ADMIN, CENTRO] },
  { code: 'usuario.crear', name: 'Crear usuarios', roles: [ADMIN, CENTRO] },
  { code: 'usuario.editar', name: 'Actualizar usuarios', roles: [ADMIN, CENTRO] },
  { code: 'rol.ver', name: 'Ver roles', roles: [ADMIN, CENTRO] },
  { code: 'rol.crear', name: 'Crear roles', roles: [ADMIN, CENTRO] },
  { code: 'rol.editar', name: 'Actualizar roles', roles: [ADMIN, CENTRO] },
  { code: 'unidad_medida.ver', name: 'Ver unidades de medida', roles: [ADMIN] },
  { code: 'unidad_medida.crear', name: 'Crear unidades de medida', roles: [ADMIN] },
  { code: 'unidad_medida.editar', name: 'Actualizar unidades de medida', roles: [ADMIN] },
  { code: 'unidad_medida.eliminar', name: 'Eliminar unidades de medida', roles: [ADMIN] },
  { code: 'organizacion.ver', name: 'Ver organizaciones', roles: [ADMIN] },
  { code: 'organizacion.crear', name: 'Crear organizaciones', roles: [ADMIN] },
  { code: 'organizacion.editar', name: 'Actualizar organizaciones', roles: [ADMIN] },
  { code: 'sede.ver', name: 'Ver sedes', roles: [ADMIN] },
  { code: 'sede.crear', name: 'Crear sedes', roles: [ADMIN] },
  { code: 'sede.editar', name: 'Actualizar sedes', roles: [ADMIN] },
  { code: 'proceso.ver', name: 'Ver procesos', roles: [ADMIN] },
  { code: 'proceso.crear', name: 'Crear procesos', roles: [ADMIN] },
  { code: 'proceso.editar', name: 'Actualizar procesos', roles: [ADMIN] },
  { code: 'actividad.ver', name: 'Ver actividades', roles: [ADMIN] },
  { code: 'actividad.crear', name: 'Crear actividades', roles: [ADMIN] },
  { code: 'actividad.editar', name: 'Actualizar actividades', roles: [ADMIN] },
  { code: 'tipo_agua.ver', name: 'Ver tipos de agua', roles: [ADMIN] },
  { code: 'tipo_agua.crear', name: 'Crear tipos de agua', roles: [ADMIN] },
  { code: 'tipo_agua.editar', name: 'Actualizar tipos de agua', roles: [ADMIN] },
  { code: 'componente_hidrico.ver', name: 'Ver componentes hídricos', roles: [ADMIN] },
  { code: 'componente_hidrico.crear', name: 'Crear componentes hídricos', roles: [ADMIN] },
  { code: 'componente_hidrico.editar', name: 'Actualizar componentes hídricos', roles: [ADMIN] },
  { code: 'alcance_emision.ver', name: 'Ver alcances de emisión', roles: [ADMIN] },
  { code: 'alcance_emision.crear', name: 'Crear alcances de emisión', roles: [ADMIN] },
  { code: 'alcance_emision.editar', name: 'Actualizar alcances de emisión', roles: [ADMIN] },
  { code: 'metodologia.ver', name: 'Ver metodologías', roles: [ADMIN] },
  { code: 'metodologia.crear', name: 'Crear metodologías', roles: [ADMIN] },
  { code: 'metodologia.editar', name: 'Actualizar metodologías', roles: [ADMIN] },
  { code: 'factor_emision.ver', name: 'Ver factores de emisión', roles: [ADMIN] },
  { code: 'factor_emision.crear', name: 'Crear factores de emisión', roles: [ADMIN] },
  { code: 'factor_emision.editar', name: 'Actualizar factores de emisión', roles: [ADMIN] },
  { code: 'parametro_hidrico.ver', name: 'Ver parámetros hídricos', roles: [ADMIN] },
  { code: 'parametro_hidrico.crear', name: 'Crear parámetros hídricos', roles: [ADMIN] },
  { code: 'parametro_hidrico.editar', name: 'Actualizar parámetros hídricos', roles: [ADMIN] },
  { code: 'dato_hidrico.ver', name: 'Ver datos hídricos', roles: [ADMIN] },
  { code: 'dato_hidrico.crear', name: 'Registrar datos hídricos', roles: [ADMIN] },
  { code: 'dato_hidrico.editar', name: 'Actualizar datos hídricos', roles: [ADMIN] },
  { code: 'producto_hidrico.ver', name: 'Ver productos hídricos', roles: [ADMIN] },
  { code: 'producto_hidrico.crear', name: 'Crear productos hídricos', roles: [ADMIN] },
  { code: 'producto_hidrico.editar', name: 'Actualizar productos hídricos', roles: [ADMIN] },
  {
    code: 'factor_hidrico_producto.ver',
    name: 'Ver factores hídricos de producto',
    roles: [ADMIN],
  },
  {
    code: 'factor_hidrico_producto.crear',
    name: 'Crear factores hídricos de producto',
    roles: [ADMIN],
  },
  {
    code: 'factor_hidrico_producto.editar',
    name: 'Actualizar factores hídricos de producto',
    roles: [ADMIN],
  },
  { code: 'calculo_hidrico.ver', name: 'Ver cálculos hídricos', roles: [ADMIN] },
  { code: 'calculo_hidrico.crear', name: 'Ejecutar cálculos de huella hídrica', roles: [ADMIN] },
  { code: 'meta_hidrica.ver', name: 'Ver metas e histórico de huella hídrica', roles: [ADMIN] },
  {
    code: 'meta_hidrica.crear',
    name: 'Definir metas de reducción de huella hídrica',
    roles: [ADMIN],
  },
  { code: 'meta_hidrica.editar', name: 'Actualizar metas de huella hídrica', roles: [ADMIN] },
  { code: 'calculo_carbono.ver', name: 'Ver cálculos de carbono', roles: [ADMIN] },
  { code: 'calculo_carbono.crear', name: 'Calcular la huella de carbono', roles: [ADMIN] },
  { code: 'dato_actividad_carbono.ver', name: 'Ver papeles de carbono', roles: [ADMIN] },
  { code: 'dato_actividad_carbono.crear', name: 'Registrar papeles de carbono', roles: [ADMIN] },
  { code: 'dato_actividad_carbono.editar', name: 'Actualizar papeles de carbono', roles: [ADMIN] },
  { code: 'dato_actividad.ver', name: 'Ver datos de actividad', roles: [ADMIN] },
  { code: 'dato_actividad.crear', name: 'Crear datos de actividad', roles: [ADMIN] },
  { code: 'dato_actividad.editar', name: 'Actualizar datos de actividad', roles: [ADMIN] },
  { code: 'dato_actividad.eliminar', name: 'Eliminar datos de actividad', roles: [ADMIN] },
  { code: 'asistente_lexico.ver', name: 'Ver léxico del asistente', roles: [ADMIN] },
  {
    code: 'asistente_lexico.crear',
    name: 'Crear e importar términos del asistente',
    roles: [ADMIN],
  },
  { code: 'asistente_lexico.editar', name: 'Actualizar términos del asistente', roles: [ADMIN] },
  { code: 'regional.ver', name: 'Ver regionales', roles: [ADMIN] },
  { code: 'regional.crear', name: 'Crear regionales', roles: [ADMIN] },
  { code: 'regional.editar', name: 'Actualizar regionales', roles: [ADMIN] },
  { code: 'centro.ver', name: 'Ver centros de formación', roles: [ADMIN] },
  { code: 'centro.crear', name: 'Crear centros de formación', roles: [ADMIN] },
  { code: 'centro.editar', name: 'Actualizar centros de formación', roles: [ADMIN] },
  { code: 'periodo.ver', name: 'Ver periodos de medición', roles: [ADMIN] },
  { code: 'periodo.crear', name: 'Crear periodos de medición', roles: [ADMIN] },
  { code: 'periodo.editar', name: 'Actualizar periodos de medición', roles: [ADMIN] },
] as const

export type PermissionCode = (typeof PERMISSIONS)[number]['code']

/**
 * Paquetes de permisos para la UI de asignación.
 * La autorización sigue siendo por código atómico; estos presets solo agrupan.
 */
export const PERMISSION_PRESETS = [
  {
    id: 'proceso_huella_carbono',
    name: 'Proceso completo de cálculo de huella de carbono',
    description:
      'Organizaciones, sedes, procesos, actividades, periodos, catálogos de emisión, factores, unidades, datos de actividad, papeles e informe/cálculo.',
    codes: [
      'organizacion.ver',
      'organizacion.crear',
      'organizacion.editar',
      'sede.ver',
      'sede.crear',
      'sede.editar',
      'proceso.ver',
      'proceso.crear',
      'proceso.editar',
      'actividad.ver',
      'actividad.crear',
      'actividad.editar',
      'periodo.ver',
      'periodo.crear',
      'periodo.editar',
      'alcance_emision.ver',
      'alcance_emision.crear',
      'alcance_emision.editar',
      'metodologia.ver',
      'metodologia.crear',
      'metodologia.editar',
      'factor_emision.ver',
      'factor_emision.crear',
      'factor_emision.editar',
      'unidad_medida.ver',
      'unidad_medida.crear',
      'unidad_medida.editar',
      'unidad_medida.eliminar',
      'dato_actividad.ver',
      'dato_actividad.crear',
      'dato_actividad.editar',
      'dato_actividad.eliminar',
      'dato_actividad_carbono.ver',
      'dato_actividad_carbono.crear',
      'dato_actividad_carbono.editar',
      'calculo_carbono.ver',
      'calculo_carbono.crear',
    ] as const satisfies readonly PermissionCode[],
  },
  {
    id: 'proceso_huella_hidrica',
    name: 'Proceso completo de cálculo de huella hídrica',
    description:
      'Organizaciones, sedes, procesos, actividades, periodos, catálogos hídricos, productos, factores, datos y cálculo de huella hídrica.',
    codes: [
      'organizacion.ver',
      'sede.ver',
      'proceso.ver',
      'proceso.crear',
      'actividad.ver',
      'actividad.crear',
      'periodo.ver',
      'unidad_medida.ver',
      'tipo_agua.ver',
      'componente_hidrico.ver',
      'parametro_hidrico.ver',
      'metodologia.ver',
      'dato_hidrico.ver',
      'dato_hidrico.crear',
      'dato_hidrico.editar',
      'producto_hidrico.ver',
      'producto_hidrico.crear',
      'producto_hidrico.editar',
      'factor_hidrico_producto.ver',
      'factor_hidrico_producto.crear',
      'factor_hidrico_producto.editar',
      'calculo_hidrico.ver',
      'calculo_hidrico.crear',
      'meta_hidrica.ver',
      'meta_hidrica.crear',
      'meta_hidrica.editar',
    ] as const satisfies readonly PermissionCode[],
  },
] as const

export type PermissionPresetId = (typeof PERMISSION_PRESETS)[number]['id']

const SYSTEM_ROLE_NAMES = new Set<string>(SYSTEM_ROLE_SEEDS.map((role) => role.nombre))

export function isSystemRole(nombre: string) {
  return SYSTEM_ROLE_NAMES.has(nombre)
}

const KNOWN_CODES = new Set<string>(PERMISSIONS.map((permission) => permission.code))

/** El administrador del centro no reparte la administración de la plataforma. */
const NO_DELEGABLES = new Set<string>([
  'usuario.ver',
  'usuario.crear',
  'usuario.editar',
  'rol.ver',
  'rol.crear',
  'rol.editar',
  'regional.ver',
  'regional.crear',
  'regional.editar',
  'centro.ver',
  'centro.crear',
  'centro.editar',
])

export function esPermisoDelegable(codigo: string) {
  return KNOWN_CODES.has(codigo) && !NO_DELEGABLES.has(codigo)
}

/** Presets visibles según el alcance del actor (el admin centro solo ve códigos delegables). */
export function presetsVisibles(soloDelegables: boolean) {
  return PERMISSION_PRESETS.map((preset) => ({
    id: preset.id,
    name: preset.name,
    description: preset.description,
    codes: preset.codes.filter((codigo) =>
      soloDelegables ? esPermisoDelegable(codigo) : KNOWN_CODES.has(codigo)
    ),
  }))
}

/** Códigos conocidos que ya vienen cargados en los permisos del rol. */
export function codigosDelRol(permisos: { codigo: string }[] | undefined): PermissionCode[] {
  return [
    ...new Set(
      (permisos ?? [])
        .map((permiso) => permiso.codigo)
        .filter((codigo): codigo is PermissionCode => KNOWN_CODES.has(codigo))
    ),
  ].sort()
}
