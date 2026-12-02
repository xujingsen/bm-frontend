import http from './http'

export const fetchStudents = (params) => http.get('/student-info', { params })

export const createStudent = (payload) => http.post('/student-info', payload)

export const importStudents = (file) => {
  const formData = new FormData()
  formData.append('file', file)
  return http.post('/student-info/import', formData)
}

export const exportStudents = (params) =>
  http.get('/student-info/export', { params, responseType: 'blob' })

export const downloadTemplate = () =>
  http.get('/student-info/template', { responseType: 'blob' })

