import axios from 'axios'
import { useNavigate } from 'react-router-dom'

const navigate = window.location.href = '/login'

const API = axios.create({
    baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3000/api',
    withCredentials: true,
})

//in-memory access token
let accessToken = null

export const setAccessToken = (token) => {
    accessToken = token
}

//Attach access token to every request if available
API.interceptors.request.use((config) => {
    if (accessToken) {
        config.headers = config.headers || {}
        config.headers['x-access-token'] = accessToken
        config.headers.Authorization = `Bearer ${accessToken}`
    }
    return config
})

let subscribers = []

//Response interceptor to handle 401 errors
    let isRefreshing = false
    let pendingRequests = []

function onRefreshed(token){
      subscribers.forEach((callback) => callback(token))
        subscribers = []    
}

function addSubscriber(callback){
    subscribers.push(callback)
}

API.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config
        if (error.response && error.response.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true
            if (!isRefreshing) {
                isRefreshing = true
                try {
                   //call refresh token endpoint
                   const refresh = await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:4000'}/api/auth/refresh`, {}, { withCredentials: true })
                   const newToken = refresh.data.accessToken
                   window._accessToken = newToken
                   onRefreshed(newToken)
                   API.defaults.headers.common["Authorization"] = `Bearer ${newToken}`
                   pendingRequests.forEach((cb) => cb(null, newToken))
                   isRefreshing = false
                   pendingRequests = []
                   return API(originalRequest)
                } catch(refreshError) {
                    pendingRequests.forEach((cb) => cb(refreshError, null))
                    isRefreshing = false
                    pendingRequests = []
                    //if refresh is unsuccessful, force logout
                    window._accessToken = null
                    localStorage.removeItem('user')
                    window.location.href = '/login'
                    return Promise.reject(refreshError)
                }
            } else {
                //queue the requests while refreshing
                return new Promise((resolve, reject) => {
                    addSubscriber((token) => {
                        originalRequest.headers['Authorization'] = `Bearer ${token}`
                        resolve(API(originalRequest))
                    })
                    pendingRequests.push((err, token) => {
                        if (err) reject(err)
                        originalRequest.headers['Authorization'] = `Bearer ${token}`
                        resolve(API(originalRequest))
                    })
                })
            }
       }
        return Promise.reject(error)
    }
  
)

//Refresh
const response = await API.post('/auth/refresh')
window.accessToken = response.data.accessToken

//Logout 
await API.post('/auth/logout')
window.accessToken = null
localStorage.clear()
window.location.href = '/login'
window.accessToken = null
localStorage.clear()
navigate('/login')

//Attaching jwt tokens
API.interceptors.request.use((config) => {
    const token = localStorage.getItem('token')
    if (token) {
        config.headers = config.headers || {}
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

//Making API calls from employee dashboard include tokens in the header
API.interceptors.request.use((config) => {
    const token = localStorage.getItem('employeeToken')
    if (token) {
        config.headers = config.headers || {}
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})



export default API