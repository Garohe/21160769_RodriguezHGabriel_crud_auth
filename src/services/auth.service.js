import api from './api'

// identifier puede ser el username o el email
export const login = (identifier, password) => api.post('/v1/auth/login', { identifier, password })
export const getUsuarioActual = () => api.get('/v1/auth/me')
