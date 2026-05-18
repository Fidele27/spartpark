import axiosClient from './axiosClient'

export const fetchDepartments   = ()        => axiosClient.get('/departments')
export const fetchDepartment    = (id)      => axiosClient.get(`/departments/${id}`)
export const createDepartment   = (data)    => axiosClient.post('/departments', data)
export const updateDepartmentAPI= (id,data) => axiosClient.put(`/departments/${id}`, data)
export const deleteDepartmentAPI= (id)      => axiosClient.delete(`/departments/${id}`)