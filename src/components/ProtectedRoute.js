import React from 'react'
import { Navigate } from 'react-router-dom'
import { isAuthenticated } from '../Utils/auth'
import { getAccessToken } from '../api/axios'
import { useContext } from 'react'
import { AuthContext } from '../context/AuthContext'

const ProtectedRoute = ({ children }) => {
    // Call hooks unconditionally at the top of the component
    const { accessToken } = useContext(AuthContext)

    if (!isAuthenticated()) {
        return <Navigate to="/EmployeeLogin" replace />
    }
    // Use React context to get the access token
    const tokenAuth = !!accessToken
    return tokenAuth ? children : <Navigate to='/login' />
}

export default ProtectedRoute