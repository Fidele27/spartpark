import axiosClient from './axiosClient'

export const fetchEmployees   = ()        => axiosClient.get('/employees')
export const fetchEmployee    = (id)      => axiosClient.get(`/employees/${id}`)
export const createEmployee   = (data)    => axiosClient.post('/employees', data)
export const updateEmployeeAPI= (id,data) => axiosClient.put(`/employees/${id}`, data)
export const deleteEmployeeAPI= (id)      => axiosClient.delete(`/employees/${id}`)