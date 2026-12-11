/* eslint-disable prettier/prettier */
/// <reference path="../manifest.d.ts" />

import type { ExtractBody, ExtractErrorResponse, ExtractQuery, ExtractQueryForGet, ExtractRawResponse, ExtractResponse, Method, PathWithRegistry, PatternsByMethod, RouteWithRegistry } from '@tuyau/core/types'
import type { InferInput, SimpleError } from '@vinejs/vine/types'
import type { routes } from './index.ts'

export type ParamValue = string | number | bigint | boolean

export interface Registry {
  'auth.login': {
    methods: ["POST"]
    pattern: '/api/v1/auth/login'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/user').loginValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/user').loginValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/access_tokens_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/access_tokens_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/access_tokens_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'account.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/account/profile'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/profile_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/profile_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/profile_controller').default['show']>>>
    }
  }
  'account.logout': {
    methods: ["POST"]
    pattern: '/api/v1/account/logout'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/access_tokens_controller').default['destroy']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/access_tokens_controller').default['destroy']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/access_tokens_controller').default['destroy']>>>
    }
  }
  'users.options': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/users/options'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/users_controller').default['options']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/users_controller').default['options']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/users_controller').default['options']>>>
    }
  }
  'users.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/users'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/usuario').listQueryValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/users_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/users_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/users_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'users.store': {
    methods: ["POST"]
    pattern: '/api/v1/users'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/usuario').createUserValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/usuario').createUserValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/users_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/users_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/users_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'users.roles': {
    methods: ["PUT"]
    pattern: '/api/v1/users/:id/roles'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/usuario').syncRolesValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/usuario').syncRolesValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/users_controller').default['syncRoles']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/users_controller').default['syncRoles']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/users_controller').default['syncRoles']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'users.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/users/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/users_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/users_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/users_controller').default['show']>>>
    }
  }
  'users.update': {
    methods: ["PATCH"]
    pattern: '/api/v1/users/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/usuario').updateUserValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/usuario').updateUserValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/users_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/users_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/users_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'roles.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/roles'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/usuario').listQueryValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/roles_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/roles_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/roles_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'roles.store': {
    methods: ["POST"]
    pattern: '/api/v1/roles'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/rol').createRoleValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/rol').createRoleValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/roles_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/roles_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/roles_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'roles.permissions': {
    methods: ["PUT"]
    pattern: '/api/v1/roles/:id/permissions'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/rol').syncRolePermissionsValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/rol').syncRolePermissionsValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/roles_controller').default['syncPermissions']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/roles_controller').default['syncPermissions']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/roles_controller').default['syncPermissions']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'roles.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/roles/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/roles_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/roles_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/roles_controller').default['show']>>>
    }
  }
  'roles.update': {
    methods: ["PATCH"]
    pattern: '/api/v1/roles/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/rol').updateRoleValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/rol').updateRoleValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/roles_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/roles_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/roles_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'measurement-units.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/measurement-units'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/usuario').listQueryValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/unidades_medida_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/unidades_medida_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/unidades_medida_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'measurement-units.store': {
    methods: ["POST"]
    pattern: '/api/v1/measurement-units'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/unidad_medida').createMeasurementUnitValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/unidad_medida').createMeasurementUnitValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/unidades_medida_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/unidades_medida_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/unidades_medida_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'measurement-units.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/measurement-units/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/unidades_medida_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/unidades_medida_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/unidades_medida_controller').default['show']>>>
    }
  }
  'measurement-units.update': {
    methods: ["PATCH"]
    pattern: '/api/v1/measurement-units/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/unidad_medida').updateMeasurementUnitValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/unidad_medida').updateMeasurementUnitValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/unidades_medida_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/unidades_medida_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/unidades_medida_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'measurement-units.destroy': {
    methods: ["DELETE"]
    pattern: '/api/v1/measurement-units/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/unidades_medida_controller').default['destroy']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/unidades_medida_controller').default['destroy']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/unidades_medida_controller').default['destroy']>>>
    }
  }
  'permissions.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/permissions'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/permissions_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/permissions_controller').default['index']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/permissions_controller').default['index']>>>
    }
  }
  'regionales.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/regionales'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: unknown
      errorResponse: unknown
      rawResponse: ExtractRawResponse<unknown>
    }
  }
  'regionales.store': {
    methods: ["POST"]
    pattern: '/api/v1/regionales'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: unknown
      errorResponse: unknown
      rawResponse: ExtractRawResponse<unknown>
    }
  }
  'regionales.update': {
    methods: ["PATCH"]
    pattern: '/api/v1/regionales/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: unknown
      errorResponse: unknown
      rawResponse: ExtractRawResponse<unknown>
    }
  }
  'centros.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/centros'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: unknown
      errorResponse: unknown
      rawResponse: ExtractRawResponse<unknown>
    }
  }
  'centros.store': {
    methods: ["POST"]
    pattern: '/api/v1/centros'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: unknown
      errorResponse: unknown
      rawResponse: ExtractRawResponse<unknown>
    }
  }
  'centros.update': {
    methods: ["PATCH"]
    pattern: '/api/v1/centros/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: unknown
      errorResponse: unknown
      rawResponse: ExtractRawResponse<unknown>
    }
  }
  'territorio.departamentos': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/territorio/departamentos'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/territorio_controller').default['departamentos']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/territorio_controller').default['departamentos']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/territorio_controller').default['departamentos']>>>
    }
  }
  'territorio.municipios': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/territorio/municipios'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/territorio').municipiosQueryValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/territorio_controller').default['municipios']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/territorio_controller').default['municipios']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/territorio_controller').default['municipios']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'organizaciones.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/organizaciones'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/organizacion').listOrganizacionesValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/organizaciones_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/organizaciones_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/organizaciones_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'organizaciones.store': {
    methods: ["POST"]
    pattern: '/api/v1/organizaciones'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/organizacion').createOrganizacionValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/organizacion').createOrganizacionValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/organizaciones_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/organizaciones_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/organizaciones_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'organizaciones.sedes.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/organizaciones/:id/sedes'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/sede').listSedesValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/sedes_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/sedes_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/sedes_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'organizaciones.sedes.store': {
    methods: ["POST"]
    pattern: '/api/v1/organizaciones/:id/sedes'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/sede').createSedeValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/sede').createSedeValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/sedes_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/sedes_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/sedes_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'organizaciones.periodos.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/organizaciones/:id/periodos'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/periodos_medicion_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/periodos_medicion_controller').default['index']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/periodos_medicion_controller').default['index']>>>
    }
  }
  'organizaciones.periodos.store': {
    methods: ["POST"]
    pattern: '/api/v1/organizaciones/:id/periodos'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/periodo_medicion').createPeriodoValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/periodo_medicion').createPeriodoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/periodos_medicion_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/periodos_medicion_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/periodos_medicion_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'organizaciones.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/organizaciones/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/organizaciones_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/organizaciones_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/organizaciones_controller').default['show']>>>
    }
  }
  'organizaciones.update': {
    methods: ["PATCH"]
    pattern: '/api/v1/organizaciones/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/organizacion').updateOrganizacionValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/organizacion').updateOrganizacionValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/organizaciones_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/organizaciones_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/organizaciones_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'periodos.update': {
    methods: ["PATCH"]
    pattern: '/api/v1/periodos/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/periodo_medicion').updatePeriodoValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/periodo_medicion').updatePeriodoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/periodos_medicion_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/periodos_medicion_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/periodos_medicion_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'sedes.procesos.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/sedes/:id/procesos'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/proceso').listHijosValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/procesos_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/procesos_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/procesos_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'sedes.procesos.store': {
    methods: ["POST"]
    pattern: '/api/v1/sedes/:id/procesos'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/proceso').createProcesoValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/proceso').createProcesoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/procesos_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/procesos_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/procesos_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'sedes.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/sedes/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/sedes_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/sedes_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/sedes_controller').default['show']>>>
    }
  }
  'sedes.update': {
    methods: ["PATCH"]
    pattern: '/api/v1/sedes/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/sede').updateSedeValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/sede').updateSedeValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/sedes_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/sedes_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/sedes_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'sedes.usuarios': {
    methods: ["PUT"]
    pattern: '/api/v1/sedes/:id/usuarios'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/sede').syncUsuariosSedeValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/sede').syncUsuariosSedeValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/sedes_controller').default['syncUsuarios']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/sedes_controller').default['syncUsuarios']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/sedes_controller').default['syncUsuarios']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'procesos.actividades.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/procesos/:id/actividades'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/proceso').listHijosValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/actividades_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/actividades_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/actividades_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'procesos.actividades.store': {
    methods: ["POST"]
    pattern: '/api/v1/procesos/:id/actividades'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/proceso').createActividadValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/proceso').createActividadValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/actividades_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/actividades_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/actividades_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'procesos.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/procesos/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/procesos_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/procesos_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/procesos_controller').default['show']>>>
    }
  }
  'procesos.update': {
    methods: ["PATCH"]
    pattern: '/api/v1/procesos/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/proceso').updateProcesoValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/proceso').updateProcesoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/procesos_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/procesos_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/procesos_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'actividades.update': {
    methods: ["PATCH"]
    pattern: '/api/v1/actividades/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/proceso').updateActividadValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/proceso').updateActividadValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/actividades_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/actividades_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/actividades_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'tiposAgua.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/tipos-agua'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/tipos_agua_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/tipos_agua_controller').default['index']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/tipos_agua_controller').default['index']>>>
    }
  }
  'tiposAgua.store': {
    methods: ["POST"]
    pattern: '/api/v1/tipos-agua'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/tipos_agua_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/tipos_agua_controller').default['store']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/tipos_agua_controller').default['store']>>>
    }
  }
  'tiposAgua.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/tipos-agua/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/tipos_agua_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/tipos_agua_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/tipos_agua_controller').default['show']>>>
    }
  }
  'tiposAgua.update': {
    methods: ["PATCH"]
    pattern: '/api/v1/tipos-agua/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/tipos_agua_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/tipos_agua_controller').default['update']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/tipos_agua_controller').default['update']>>>
    }
  }
  'componentesHidricos.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/componentes-hidricos'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/componentes_hidricos_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/componentes_hidricos_controller').default['index']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/componentes_hidricos_controller').default['index']>>>
    }
  }
  'componentesHidricos.store': {
    methods: ["POST"]
    pattern: '/api/v1/componentes-hidricos'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/componentes_hidricos_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/componentes_hidricos_controller').default['store']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/componentes_hidricos_controller').default['store']>>>
    }
  }
  'componentesHidricos.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/componentes-hidricos/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/componentes_hidricos_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/componentes_hidricos_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/componentes_hidricos_controller').default['show']>>>
    }
  }
  'componentesHidricos.update': {
    methods: ["PATCH"]
    pattern: '/api/v1/componentes-hidricos/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/componentes_hidricos_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/componentes_hidricos_controller').default['update']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/componentes_hidricos_controller').default['update']>>>
    }
  }
  'alcancesEmision.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/alcances-emision'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/alcances_emision_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/alcances_emision_controller').default['index']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/alcances_emision_controller').default['index']>>>
    }
  }
  'alcancesEmision.store': {
    methods: ["POST"]
    pattern: '/api/v1/alcances-emision'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/alcances_emision_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/alcances_emision_controller').default['store']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/alcances_emision_controller').default['store']>>>
    }
  }
  'alcancesEmision.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/alcances-emision/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/alcances_emision_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/alcances_emision_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/alcances_emision_controller').default['show']>>>
    }
  }
  'alcancesEmision.update': {
    methods: ["PATCH"]
    pattern: '/api/v1/alcances-emision/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/alcances_emision_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/alcances_emision_controller').default['update']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/alcances_emision_controller').default['update']>>>
    }
  }
  'actividadesEmision.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/actividades-emision'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/catalogo').listCatalogoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['actividadesIndex']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['actividadesIndex']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['actividadesIndex']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'actividadesEmision.store': {
    methods: ["POST"]
    pattern: '/api/v1/actividades-emision'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/catalogo_emision').createActividadEmisionValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/catalogo_emision').createActividadEmisionValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['actividadesStore']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['actividadesStore']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['actividadesStore']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'actividadesEmision.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/actividades-emision/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['actividadesShow']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['actividadesShow']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['actividadesShow']>>>
    }
  }
  'actividadesEmision.update': {
    methods: ["PATCH"]
    pattern: '/api/v1/actividades-emision/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/catalogo_emision').updateActividadEmisionValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/catalogo_emision').updateActividadEmisionValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['actividadesUpdate']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['actividadesUpdate']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['actividadesUpdate']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'subcategoriasEmision.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/subcategorias-emision'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/catalogo').listCatalogoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['subcategoriasIndex']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['subcategoriasIndex']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['subcategoriasIndex']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'subcategoriasEmision.store': {
    methods: ["POST"]
    pattern: '/api/v1/subcategorias-emision'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/catalogo_emision').createSubcategoriaEmisionValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/catalogo_emision').createSubcategoriaEmisionValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['subcategoriasStore']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['subcategoriasStore']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['subcategoriasStore']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'subcategoriasEmision.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/subcategorias-emision/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['subcategoriasShow']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['subcategoriasShow']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['subcategoriasShow']>>>
    }
  }
  'subcategoriasEmision.update': {
    methods: ["PATCH"]
    pattern: '/api/v1/subcategorias-emision/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/catalogo_emision').updateSubcategoriaEmisionValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/catalogo_emision').updateSubcategoriaEmisionValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['subcategoriasUpdate']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['subcategoriasUpdate']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['subcategoriasUpdate']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'fuentesEmision.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/fuentes-emision'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/catalogo').listCatalogoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['fuentesIndex']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['fuentesIndex']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['fuentesIndex']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'fuentesEmision.store': {
    methods: ["POST"]
    pattern: '/api/v1/fuentes-emision'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/catalogo_emision').createFuenteEmisionValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/catalogo_emision').createFuenteEmisionValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['fuentesStore']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['fuentesStore']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['fuentesStore']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'fuentesEmision.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/fuentes-emision/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['fuentesShow']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['fuentesShow']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['fuentesShow']>>>
    }
  }
  'fuentesEmision.update': {
    methods: ["PATCH"]
    pattern: '/api/v1/fuentes-emision/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/catalogo_emision').updateFuenteEmisionValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/catalogo_emision').updateFuenteEmisionValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['fuentesUpdate']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['fuentesUpdate']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/catalogo_emision_controller').default['fuentesUpdate']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'metodologias.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/metodologias'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/catalogo').listCatalogoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/metodologias_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/metodologias_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/metodologias_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'metodologias.store': {
    methods: ["POST"]
    pattern: '/api/v1/metodologias'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/catalogo').createMetodologiaValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/catalogo').createMetodologiaValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/metodologias_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/metodologias_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/metodologias_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'metodologias.versiones': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/metodologias/:id/versiones'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/catalogo').listCatalogoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/metodologias_controller').default['versiones']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/metodologias_controller').default['versiones']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/metodologias_controller').default['versiones']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'metodologias.versiones.store': {
    methods: ["POST"]
    pattern: '/api/v1/metodologias/:id/versiones'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/catalogo').createVersionValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/catalogo').createVersionValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/metodologias_controller').default['crearVersion']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/metodologias_controller').default['crearVersion']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/metodologias_controller').default['crearVersion']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'metodologias.versiones.update': {
    methods: ["PATCH"]
    pattern: '/api/v1/metodologias/:id/versiones/:versionId'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/catalogo').updateVersionValidator)>>
      paramsTuple: [ParamValue, ParamValue]
      params: { id: ParamValue; versionId: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/catalogo').updateVersionValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/metodologias_controller').default['actualizarVersion']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/metodologias_controller').default['actualizarVersion']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/metodologias_controller').default['actualizarVersion']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'metodologias.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/metodologias/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/metodologias_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/metodologias_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/metodologias_controller').default['show']>>>
    }
  }
  'metodologias.update': {
    methods: ["PATCH"]
    pattern: '/api/v1/metodologias/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/catalogo').updateMetodologiaValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/catalogo').updateMetodologiaValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/metodologias_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/metodologias_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/metodologias_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'factoresEmision.opciones': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/factores-emision/opciones'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/factores_emision_controller').default['opciones']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/factores_emision_controller').default['opciones']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/factores_emision_controller').default['opciones']>>>
    }
  }
  'factoresEmision.cobertura': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/factores-emision/cobertura'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/importacion_factor').coberturaValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/importaciones_factor_controller').default['cobertura']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/importaciones_factor_controller').default['cobertura']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/importaciones_factor_controller').default['cobertura']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'factoresEmision.importaciones.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/factores-emision/importaciones'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/importacion_factor').listImportacionesValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/importaciones_factor_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/importaciones_factor_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/importaciones_factor_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'factoresEmision.importaciones.previsualizar': {
    methods: ["POST"]
    pattern: '/api/v1/factores-emision/importaciones'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/importacion_factor').previsualizarImportacionValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/importacion_factor').previsualizarImportacionValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/importaciones_factor_controller').default['previsualizar']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/importaciones_factor_controller').default['previsualizar']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/importaciones_factor_controller').default['previsualizar']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'factoresEmision.importaciones.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/factores-emision/importaciones/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/importaciones_factor_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/importaciones_factor_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/importaciones_factor_controller').default['show']>>>
    }
  }
  'factoresEmision.importaciones.aplicar': {
    methods: ["POST"]
    pattern: '/api/v1/factores-emision/importaciones/:id/aplicar'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/importaciones_factor_controller').default['aplicar']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/importaciones_factor_controller').default['aplicar']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/importaciones_factor_controller').default['aplicar']>>>
    }
  }
  'factoresEmision.importaciones.rechazar': {
    methods: ["POST"]
    pattern: '/api/v1/factores-emision/importaciones/:id/rechazar'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/importaciones_factor_controller').default['rechazar']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/importaciones_factor_controller').default['rechazar']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/importaciones_factor_controller').default['rechazar']>>>
    }
  }
  'factoresEmision.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/factores-emision'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/catalogo').listVigenciaValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/factores_emision_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/factores_emision_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/factores_emision_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'factoresEmision.store': {
    methods: ["POST"]
    pattern: '/api/v1/factores-emision'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/catalogo').createFactorValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/catalogo').createFactorValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/factores_emision_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/factores_emision_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/factores_emision_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'factoresEmision.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/factores-emision/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/factores_emision_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/factores_emision_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/factores_emision_controller').default['show']>>>
    }
  }
  'factoresEmision.update': {
    methods: ["PATCH"]
    pattern: '/api/v1/factores-emision/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/catalogo').updateFactorValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/catalogo').updateFactorValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/factores_emision_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/factores_emision_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/factores_emision_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'parametrosHidricos.opciones': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/parametros-hidricos/opciones'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/parametros_hidricos_controller').default['opciones']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/parametros_hidricos_controller').default['opciones']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/parametros_hidricos_controller').default['opciones']>>>
    }
  }
  'parametrosHidricos.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/parametros-hidricos'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/catalogo').listVigenciaValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/parametros_hidricos_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/parametros_hidricos_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/parametros_hidricos_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'parametrosHidricos.store': {
    methods: ["POST"]
    pattern: '/api/v1/parametros-hidricos'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/catalogo').createParametroValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/catalogo').createParametroValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/parametros_hidricos_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/parametros_hidricos_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/parametros_hidricos_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'parametrosHidricos.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/parametros-hidricos/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/parametros_hidricos_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/parametros_hidricos_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/parametros_hidricos_controller').default['show']>>>
    }
  }
  'parametrosHidricos.update': {
    methods: ["PATCH"]
    pattern: '/api/v1/parametros-hidricos/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/catalogo').updateParametroValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/catalogo').updateParametroValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/parametros_hidricos_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/parametros_hidricos_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/parametros_hidricos_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'criteriosCalidadHidricos.opciones': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/criterios-calidad-hidricos/opciones'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/criterios_calidad_hidricos_controller').default['opciones']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/criterios_calidad_hidricos_controller').default['opciones']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/criterios_calidad_hidricos_controller').default['opciones']>>>
    }
  }
  'criteriosCalidadHidricos.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/criterios-calidad-hidricos'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/criterio_calidad_hidrico').listCriterioCalidadValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/criterios_calidad_hidricos_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/criterios_calidad_hidricos_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/criterios_calidad_hidricos_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'criteriosCalidadHidricos.store': {
    methods: ["POST"]
    pattern: '/api/v1/criterios-calidad-hidricos'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/criterio_calidad_hidrico').createCriterioCalidadValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/criterio_calidad_hidrico').createCriterioCalidadValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/criterios_calidad_hidricos_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/criterios_calidad_hidricos_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/criterios_calidad_hidricos_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'criteriosCalidadHidricos.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/criterios-calidad-hidricos/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/criterios_calidad_hidricos_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/criterios_calidad_hidricos_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/criterios_calidad_hidricos_controller').default['show']>>>
    }
  }
  'criteriosCalidadHidricos.update': {
    methods: ["PATCH"]
    pattern: '/api/v1/criterios-calidad-hidricos/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/criterio_calidad_hidrico').updateCriterioCalidadValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/criterio_calidad_hidrico').updateCriterioCalidadValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/criterios_calidad_hidricos_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/criterios_calidad_hidricos_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/criterios_calidad_hidricos_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'datosHidricos.opciones': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/datos-hidricos/opciones'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/dato_hidrico').opcionesDatoHidricoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/datos_hidricos_controller').default['opciones']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/datos_hidricos_controller').default['opciones']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/datos_hidricos_controller').default['opciones']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'datosHidricos.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/datos-hidricos'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/dato_hidrico').listDatoHidricoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/datos_hidricos_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/datos_hidricos_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/datos_hidricos_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'datosHidricos.store': {
    methods: ["POST"]
    pattern: '/api/v1/datos-hidricos'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/dato_hidrico').createDatoHidricoValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/dato_hidrico').createDatoHidricoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/datos_hidricos_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/datos_hidricos_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/datos_hidricos_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'datosHidricos.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/datos-hidricos/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/datos_hidricos_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/datos_hidricos_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/datos_hidricos_controller').default['show']>>>
    }
  }
  'datosHidricos.update': {
    methods: ["PATCH"]
    pattern: '/api/v1/datos-hidricos/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/dato_hidrico').updateDatoHidricoValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/dato_hidrico').updateDatoHidricoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/datos_hidricos_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/datos_hidricos_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/datos_hidricos_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'datosHidricos.soporte.store': {
    methods: ["POST"]
    pattern: '/api/v1/datos-hidricos/:id/soporte'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/datos_hidricos_controller').default['subirSoporte']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/datos_hidricos_controller').default['subirSoporte']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/datos_hidricos_controller').default['subirSoporte']>>>
    }
  }
  'datosHidricos.soporte.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/datos-hidricos/:id/soporte'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/datos_hidricos_controller').default['descargarSoporte']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/datos_hidricos_controller').default['descargarSoporte']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/datos_hidricos_controller').default['descargarSoporte']>>>
    }
  }
  'datosHidricos.soporte.destroy': {
    methods: ["DELETE"]
    pattern: '/api/v1/datos-hidricos/:id/soporte'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/datos_hidricos_controller').default['eliminarSoporte']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/datos_hidricos_controller').default['eliminarSoporte']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/datos_hidricos_controller').default['eliminarSoporte']>>>
    }
  }
  'productosHidricos.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/productos-hidricos'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/producto_hidrico').listProductoHidricoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/productos_hidricos_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/productos_hidricos_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/productos_hidricos_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'productosHidricos.store': {
    methods: ["POST"]
    pattern: '/api/v1/productos-hidricos'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/producto_hidrico').createProductoHidricoValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/producto_hidrico').createProductoHidricoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/productos_hidricos_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/productos_hidricos_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/productos_hidricos_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'productosHidricos.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/productos-hidricos/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/productos_hidricos_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/productos_hidricos_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/productos_hidricos_controller').default['show']>>>
    }
  }
  'productosHidricos.update': {
    methods: ["PATCH"]
    pattern: '/api/v1/productos-hidricos/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/producto_hidrico').updateProductoHidricoValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/producto_hidrico').updateProductoHidricoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/productos_hidricos_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/productos_hidricos_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/productos_hidricos_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'datosHidricosProductos.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/datos-hidricos-productos'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/dato_hidrico_producto').listDatoHidricoProductoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/datos_hidricos_productos_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/datos_hidricos_productos_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/datos_hidricos_productos_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'datosHidricosProductos.store': {
    methods: ["POST"]
    pattern: '/api/v1/datos-hidricos-productos'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/dato_hidrico_producto').createDatoHidricoProductoValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/dato_hidrico_producto').createDatoHidricoProductoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/datos_hidricos_productos_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/datos_hidricos_productos_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/datos_hidricos_productos_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'factoresHidricosProductos.opciones': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/factores-hidricos-productos/opciones'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/factores_hidricos_productos_controller').default['opciones']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/factores_hidricos_productos_controller').default['opciones']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/factores_hidricos_productos_controller').default['opciones']>>>
    }
  }
  'factoresHidricosProductos.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/factores-hidricos-productos'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/factor_hidrico_producto').listFactorHidricoProductoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/factores_hidricos_productos_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/factores_hidricos_productos_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/factores_hidricos_productos_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'factoresHidricosProductos.store': {
    methods: ["POST"]
    pattern: '/api/v1/factores-hidricos-productos'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/factor_hidrico_producto').createFactorHidricoProductoValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/factor_hidrico_producto').createFactorHidricoProductoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/factores_hidricos_productos_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/factores_hidricos_productos_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/factores_hidricos_productos_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'factoresHidricosProductos.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/factores-hidricos-productos/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/factores_hidricos_productos_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/factores_hidricos_productos_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/factores_hidricos_productos_controller').default['show']>>>
    }
  }
  'factoresHidricosProductos.update': {
    methods: ["PATCH"]
    pattern: '/api/v1/factores-hidricos-productos/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/factor_hidrico_producto').updateFactorHidricoProductoValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/factor_hidrico_producto').updateFactorHidricoProductoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/factores_hidricos_productos_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/factores_hidricos_productos_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/factores_hidricos_productos_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'calculosHidricos.opciones': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/calculos-hidricos/opciones'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/calculo_hidrico').opcionesCalculoHidricoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/calculos_hidricos_controller').default['opciones']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/calculos_hidricos_controller').default['opciones']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/calculos_hidricos_controller').default['opciones']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'calculosHidricos.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/calculos-hidricos'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/calculo_hidrico').listCalculoHidricoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/calculos_hidricos_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/calculos_hidricos_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/calculos_hidricos_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'calculosHidricos.store': {
    methods: ["POST"]
    pattern: '/api/v1/calculos-hidricos'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/calculo_hidrico').createCalculoHidricoValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/calculo_hidrico').createCalculoHidricoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/calculos_hidricos_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/calculos_hidricos_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/calculos_hidricos_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'calculosHidricos.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/calculos-hidricos/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/calculos_hidricos_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/calculos_hidricos_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/calculos_hidricos_controller').default['show']>>>
    }
  }
  'seguimientoHidrico.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/seguimiento-hidrico'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/meta_huella_hidrica').seguimientoHidricoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/seguimiento_hidrico_controller').default['seguimiento']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/seguimiento_hidrico_controller').default['seguimiento']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/seguimiento_hidrico_controller').default['seguimiento']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'seguimientoHidrico.metas': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/seguimiento-hidrico/metas'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/meta_huella_hidrica').listMetaHidricaValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/seguimiento_hidrico_controller').default['metas']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/seguimiento_hidrico_controller').default['metas']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/seguimiento_hidrico_controller').default['metas']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'seguimientoHidrico.crearMeta': {
    methods: ["POST"]
    pattern: '/api/v1/seguimiento-hidrico/metas'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/meta_huella_hidrica').createMetaHidricaValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/meta_huella_hidrica').createMetaHidricaValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/seguimiento_hidrico_controller').default['crearMeta']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/seguimiento_hidrico_controller').default['crearMeta']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/seguimiento_hidrico_controller').default['crearMeta']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'seguimientoHidrico.actualizarMeta': {
    methods: ["PATCH"]
    pattern: '/api/v1/seguimiento-hidrico/metas/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/meta_huella_hidrica').updateMetaHidricaValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/meta_huella_hidrica').updateMetaHidricaValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/seguimiento_hidrico_controller').default['actualizarMeta']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/seguimiento_hidrico_controller').default['actualizarMeta']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/seguimiento_hidrico_controller').default['actualizarMeta']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'datosActividadCarbono.opciones': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/datos-actividad-carbono/opciones'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/dato_actividad_carbono').opcionesDatoActividadCarbonoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/datos_actividad_carbono_controller').default['opciones']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/datos_actividad_carbono_controller').default['opciones']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/datos_actividad_carbono_controller').default['opciones']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'datosActividadCarbono.equivalencia': {
    methods: ["POST"]
    pattern: '/api/v1/datos-actividad-carbono/equivalencia'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/dato_actividad_carbono').equivalenciaUnidadValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/dato_actividad_carbono').equivalenciaUnidadValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/datos_actividad_carbono_controller').default['equivalencia']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/datos_actividad_carbono_controller').default['equivalencia']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/datos_actividad_carbono_controller').default['equivalencia']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'datosActividadCarbono.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/datos-actividad-carbono'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/dato_actividad_carbono').listDatoActividadCarbonoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/datos_actividad_carbono_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/datos_actividad_carbono_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/datos_actividad_carbono_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'datosActividadCarbono.store': {
    methods: ["POST"]
    pattern: '/api/v1/datos-actividad-carbono'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/dato_actividad_carbono').createDatoActividadCarbonoValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/dato_actividad_carbono').createDatoActividadCarbonoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/datos_actividad_carbono_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/datos_actividad_carbono_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/datos_actividad_carbono_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'datosActividadCarbono.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/datos-actividad-carbono/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/datos_actividad_carbono_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/datos_actividad_carbono_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/datos_actividad_carbono_controller').default['show']>>>
    }
  }
  'datosActividadCarbono.update': {
    methods: ["PATCH"]
    pattern: '/api/v1/datos-actividad-carbono/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/dato_actividad_carbono').updateDatoActividadCarbonoValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/dato_actividad_carbono').updateDatoActividadCarbonoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/datos_actividad_carbono_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/datos_actividad_carbono_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/datos_actividad_carbono_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'datosActividadCarbono.subirSoporte': {
    methods: ["POST"]
    pattern: '/api/v1/datos-actividad-carbono/:id/soporte'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/datos_actividad_carbono_controller').default['subirSoporte']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/datos_actividad_carbono_controller').default['subirSoporte']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/datos_actividad_carbono_controller').default['subirSoporte']>>>
    }
  }
  'datosActividadCarbono.descargarSoporte': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/datos-actividad-carbono/:id/soporte'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/datos_actividad_carbono_controller').default['descargarSoporte']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/datos_actividad_carbono_controller').default['descargarSoporte']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/datos_actividad_carbono_controller').default['descargarSoporte']>>>
    }
  }
  'datosActividadCarbono.eliminarSoporte': {
    methods: ["DELETE"]
    pattern: '/api/v1/datos-actividad-carbono/:id/soporte'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/datos_actividad_carbono_controller').default['eliminarSoporte']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/datos_actividad_carbono_controller').default['eliminarSoporte']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/datos_actividad_carbono_controller').default['eliminarSoporte']>>>
    }
  }
  'registroActividad.projects': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/projects'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['projects']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['projects']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['projects']>>>
    }
  }
  'registroActividad.activities': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/activities'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/registro_actividad').proyectoActividadesValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['activities']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['activities']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['activities']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'registroActividad.periods': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/periods'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/registro_actividad').proyectoActividadesValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['periods']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['periods']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['periods']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'registroActividad.emissionSources': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/emission-sources'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['emissionSources']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['emissionSources']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['emissionSources']>>>
    }
  }
  'registroActividad.emissionScopes': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/emission-scopes'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['emissionScopes']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['emissionScopes']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['emissionScopes']>>>
    }
  }
  'registroActividad.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/activity-data'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/registro_actividad').listRegistroActividadValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'registroActividad.store': {
    methods: ["POST"]
    pattern: '/api/v1/activity-data'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/registro_actividad').createRegistroActividadValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/registro_actividad').createRegistroActividadValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'registroActividad.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/activity-data/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['show']>>>
    }
  }
  'registroActividad.update': {
    methods: ["PATCH"]
    pattern: '/api/v1/activity-data/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/registro_actividad').updateRegistroActividadValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/registro_actividad').updateRegistroActividadValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'registroActividad.destroy': {
    methods: ["DELETE"]
    pattern: '/api/v1/activity-data/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['destroy']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['destroy']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['destroy']>>>
    }
  }
  'registroActividad.subirSoporte': {
    methods: ["POST"]
    pattern: '/api/v1/activity-data/:id/soporte'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['subirSoporte']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['subirSoporte']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['subirSoporte']>>>
    }
  }
  'registroActividad.descargarSoporte': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/activity-data/:id/soporte'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['descargarSoporte']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['descargarSoporte']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['descargarSoporte']>>>
    }
  }
  'registroActividad.eliminarSoporte': {
    methods: ["DELETE"]
    pattern: '/api/v1/activity-data/:id/soporte'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['eliminarSoporte']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['eliminarSoporte']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/registro_actividad_controller').default['eliminarSoporte']>>>
    }
  }
  'calculosCarbono.opciones': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/calculos-carbono/opciones'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/calculo_carbono').opcionesCalculoCarbonoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/calculos_carbono_controller').default['opciones']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/calculos_carbono_controller').default['opciones']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/calculos_carbono_controller').default['opciones']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'calculosCarbono.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/calculos-carbono'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/calculo_carbono').listCalculoCarbonoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/calculos_carbono_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/calculos_carbono_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/calculos_carbono_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'calculosCarbono.resumen': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/calculos-carbono/resumen'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/calculo_carbono').opcionesCalculoCarbonoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/calculos_carbono_controller').default['resumen']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/calculos_carbono_controller').default['resumen']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/calculos_carbono_controller').default['resumen']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'calculosCarbono.estadisticasOpciones': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/calculos-carbono/estadisticas/opciones'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/estadisticas_carbono').opcionesEstadisticasCarbonoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/estadisticas_carbono_controller').default['opciones']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/estadisticas_carbono_controller').default['opciones']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/estadisticas_carbono_controller').default['opciones']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'calculosCarbono.estadisticas': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/calculos-carbono/estadisticas'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/estadisticas_carbono').estadisticasCarbonoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/estadisticas_carbono_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/estadisticas_carbono_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/estadisticas_carbono_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'calculosCarbono.coberturaFactores': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/calculos-carbono/cobertura-factores'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/calculo_carbono').coberturaFactoresValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/calculos_carbono_controller').default['coberturaFactores']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/calculos_carbono_controller').default['coberturaFactores']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/calculos_carbono_controller').default['coberturaFactores']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'calculosCarbono.store': {
    methods: ["POST"]
    pattern: '/api/v1/calculos-carbono'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/calculo_carbono').createCalculoCarbonoValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/calculo_carbono').createCalculoCarbonoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/calculos_carbono_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/calculos_carbono_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/calculos_carbono_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'calculosCarbono.informe': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/calculos-carbono/:id/informe'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/calculos_carbono_controller').default['informe']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/calculos_carbono_controller').default['informe']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/calculos_carbono_controller').default['informe']>>>
    }
  }
  'calculosCarbono.reduccion': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/calculos-carbono/:id/reduccion'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/calculos_carbono_controller').default['reduccion']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/calculos_carbono_controller').default['reduccion']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/calculos_carbono_controller').default['reduccion']>>>
    }
  }
  'calculosCarbono.guardarReduccion': {
    methods: ["PUT"]
    pattern: '/api/v1/calculos-carbono/:id/reduccion'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/calculo_carbono').guardarReduccionValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/calculo_carbono').guardarReduccionValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/calculos_carbono_controller').default['guardarReduccion']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/calculos_carbono_controller').default['guardarReduccion']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/calculos_carbono_controller').default['guardarReduccion']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'calculosCarbono.show': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/calculos-carbono/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/calculos_carbono_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/calculos_carbono_controller').default['show']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/calculos_carbono_controller').default['show']>>>
    }
  }
  'asistenteLexico.vigente': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/asistente/lexico'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/asistente_lexico_controller').default['vigente']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/asistente_lexico_controller').default['vigente']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/asistente_lexico_controller').default['vigente']>>>
    }
  }
  'asistenteLexico.opciones': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/asistente/lexico/opciones'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/asistente_lexico_controller').default['opciones']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/asistente_lexico_controller').default['opciones']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/asistente_lexico_controller').default['opciones']>>>
    }
  }
  'asistenteLexico.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/asistente/lexico/terminos'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/asistente_lexico').listLexicoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/asistente_lexico_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/asistente_lexico_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/asistente_lexico_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'asistenteLexico.store': {
    methods: ["POST"]
    pattern: '/api/v1/asistente/lexico/terminos'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/asistente_lexico').createTerminoValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/asistente_lexico').createTerminoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/asistente_lexico_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/asistente_lexico_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/asistente_lexico_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'asistenteLexico.update': {
    methods: ["PATCH"]
    pattern: '/api/v1/asistente/lexico/terminos/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/asistente_lexico').updateTerminoValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/asistente_lexico').updateTerminoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/asistente_lexico_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/asistente_lexico_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/asistente_lexico_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'asistenteLexico.destroy': {
    methods: ["DELETE"]
    pattern: '/api/v1/asistente/lexico/terminos/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/asistente_lexico_controller').default['destroy']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/asistente_lexico_controller').default['destroy']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/asistente_lexico_controller').default['destroy']>>>
    }
  }
  'asistenteLexico.importar': {
    methods: ["POST"]
    pattern: '/api/v1/asistente/lexico/importaciones'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/asistente_lexico').importarLexicoValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/asistente_lexico').importarLexicoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/asistente_lexico_controller').default['importar']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/asistente_lexico_controller').default['importar']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/asistente_lexico_controller').default['importar']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'asistenteLexico.noReconocidos.store': {
    methods: ["POST"]
    pattern: '/api/v1/asistente/lexico/no-reconocidos'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/asistente_lexico').registrarNoReconocidoValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/asistente_lexico').registrarNoReconocidoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/asistente_no_reconocidos_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/asistente_no_reconocidos_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/asistente_no_reconocidos_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'asistenteLexico.noReconocidos.index': {
    methods: ["GET","HEAD"]
    pattern: '/api/v1/asistente/lexico/no-reconocidos'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/asistente_lexico').listNoReconocidosValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/asistente_no_reconocidos_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/asistente_no_reconocidos_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/asistente_no_reconocidos_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'asistenteLexico.noReconocidos.resolver': {
    methods: ["POST"]
    pattern: '/api/v1/asistente/lexico/no-reconocidos/:id/resolver'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/asistente_lexico').resolverNoReconocidoValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/asistente_lexico').resolverNoReconocidoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/asistente_no_reconocidos_controller').default['resolver']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/asistente_no_reconocidos_controller').default['resolver']>>> | { status: 422; response: { errors: SimpleError[] } }
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/asistente_no_reconocidos_controller').default['resolver']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'asistenteLexico.noReconocidos.descartar': {
    methods: ["POST"]
    pattern: '/api/v1/asistente/lexico/no-reconocidos/:id/descartar'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/asistente_no_reconocidos_controller').default['descartar']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/asistente_no_reconocidos_controller').default['descartar']>>>
      rawResponse: ExtractRawResponse<Awaited<ReturnType<import('#controllers/asistente_no_reconocidos_controller').default['descartar']>>>
    }
  }
}

export namespace Route {
  export type Request<Name extends keyof typeof routes> = RouteWithRegistry.Request<typeof routes, Name>
  export type Response<Name extends keyof typeof routes> = RouteWithRegistry.Response<typeof routes, Name>
  export type Params<Name extends keyof typeof routes> = RouteWithRegistry.Params<typeof routes, Name>
  export type Body<Name extends keyof typeof routes> = RouteWithRegistry.Body<typeof routes, Name>
  export type Query<Name extends keyof typeof routes> = RouteWithRegistry.Query<typeof routes, Name>
  export type Error<Name extends keyof typeof routes> = RouteWithRegistry.Error<typeof routes, Name>
}

export namespace Path {
  export type Request<M extends Method, P extends PatternsByMethod<typeof routes, M>> =
    PathWithRegistry.Request<typeof routes, M, P>
  export type Response<M extends Method, P extends PatternsByMethod<typeof routes, M>> =
    PathWithRegistry.Response<typeof routes, M, P>
  export type Params<M extends Method, P extends PatternsByMethod<typeof routes, M>> =
    PathWithRegistry.Params<typeof routes, M, P>
  export type Body<M extends Method, P extends PatternsByMethod<typeof routes, M>> =
    PathWithRegistry.Body<typeof routes, M, P>
  export type Query<M extends Method, P extends PatternsByMethod<typeof routes, M>> =
    PathWithRegistry.Query<typeof routes, M, P>
  export type Error<M extends Method, P extends PatternsByMethod<typeof routes, M>> =
    PathWithRegistry.Error<typeof routes, M, P>
}
