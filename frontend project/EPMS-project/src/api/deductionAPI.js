import axiosClient from './axiosClient'

export const fetchDeductions   = ()        => axiosClient.get('/deductions')
export const createDeduction   = (data)    => axiosClient.post('/deductions', data)
export const updateDeductionAPI = (id,data) => axiosClient.put(`/deductions/${id}`, data)
export const deleteDeductionAPI = (id)      => axiosClient.delete(`/deductions/${id}`)
export const fetchDeduction     = (id)      => axiosClient.get(`/deductions/${id}`)