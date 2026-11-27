import api from './api'

export const getUsuarios = () => api.get('/v2/usuarios')
export const getUsuario = (id) => api.get(`/v2/usuarios/${id}`)
export const crearUsuario = (usuario) => api.post('/v2/usuarios', usuario)
export const actualizarUsuario = (id, usuario) => api.put(`/v2/usuarios/${id}`, usuario)
export const eliminarUsuario = (id) => api.delete(`/v2/usuarios/${id}`)
