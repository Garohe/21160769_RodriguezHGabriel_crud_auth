import api from './api'

export const getEmpleados = () => api.get('/v2/employees')
export const getEmpleado = (id) => api.get(`/v2/employees/${id}`)
export const crearEmpleado = (empleado) => api.post('/v2/employees', empleado)
export const actualizarEmpleado = (id, empleado) => api.put(`/v2/employees/${id}`, empleado)
export const eliminarEmpleado = (id) => api.delete(`/v2/employees/${id}`)
