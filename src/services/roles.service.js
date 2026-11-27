import api from './api'

export const getRoles = () => api.get('/v2/roles')
export const getRol = (id) => api.get(`/v2/roles/${id}`)
export const crearRol = (rol) => api.post('/v2/roles', rol)
export const actualizarRol = (id, rol) => api.put(`/v2/roles/${id}`, rol)
export const eliminarRol = (id) => api.delete(`/v2/roles/${id}`)
