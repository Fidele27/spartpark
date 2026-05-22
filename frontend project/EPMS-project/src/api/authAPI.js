import axiosClient from './axiosClient'

export const loginAPI           = (data) => axiosClient.post('/auth/login', data)
export const logoutAPI          = ()     => axiosClient.post('/auth/logout')
export const getSessionAPI      = ()     => axiosClient.get('/auth/session')
export const registerAPI        = (data) => axiosClient.post('/auth/register', data)
export const forgotPasswordAPI  = (data) => axiosClient.post('/auth/forgot-password', data)
export const verifyResetCodeAPI = (data) => axiosClient.post('/auth/verify-reset-code', data)
export const resetPasswordAPI   = (token, data) => axiosClient.post(`/auth/reset-password/${token}`, data)