import API from './axios'

export const loginEmployee = (data) => API.post('/employees/login', data)
export const verifySwift = (data) => API.post('/employees/verify-swift', data)