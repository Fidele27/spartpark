import axiosClient from './axiosClient'

export const loginAPI      = (data) => axiosClient.post('/auth/login', data)
export const logoutAPI     = ()     => axiosClient.post('/auth/logout')
export const getSessionAPI = ()     => axiosClient.get('/auth/session')
export const registerAPI   = (data) => axiosClient.post('/auth/register', data)