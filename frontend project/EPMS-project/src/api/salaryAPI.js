import axiosClient from './axiosClient'

export const fetchSalaries   = ()        => axiosClient.get('/salaries')
export const createSalary    = (data)    => axiosClient.post('/salaries', data)
export const updateSalaryAPI = (id,data) => axiosClient.put(`/salaries/${id}`, data)
export const deleteSalaryAPI = (id)      => axiosClient.delete(`/salaries/${id}`)
export const fetchPayroll    = (month)   => axiosClient.get('/salaries/payroll', { params: { month } })