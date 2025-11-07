import API from './axios'

export const createTransaction = (data) => API.post('/transactions/create', data)
export const getTransactions = (userId) => API.get(`/transactions/user/${userId}`)
export const forwardTransaction = (id) => API.put(`/transactions/forward/${id}`)