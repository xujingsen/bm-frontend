import http from './http'

export const fetchEmployees = (params) => http.get('/users', { params })

export const createEmployee = (payload) => http.post('/users', payload)

export const updateEmployee = (id, payload) => http.put(`/users/${id}`, payload)

export const updateEmployeeStatus = (id, enabled) =>
  http.put(`/users/${id}/status`, { enabled })

export const resetEmployeePassword = (id, password) =>
  http.put(`/users/${id}/password`, { password })
