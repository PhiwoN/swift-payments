import React, { useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import '../styles/stylesheet.css'
import DOMPurify from 'dompurify'

// Employee login component
const EmployeeLogin = () => {
    const [formData, setFormData] = useState({ username: '', password: '' })
    const [error, setError] = useState('')
    const navigate = useNavigate()

    // Handle input changes in the form
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    // Handle form submission for employee login
    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        // Sanitize inputs to prevent XSS attacks
        const safeUsername = DOMPurify.sanitize(formData.username)
        const safePassword = DOMPurify.sanitize(formData.password)
        setFormData({ username: safeUsername, password: safePassword })
        
        try {
            const response = await axios.post('${process.env.REACT_APP_API_URL}/employee/login', formData)
            localStorage.setItem('employeeToken', response.data.token)
            navigate('/employee-dashboard')
        } catch (error) {
            setError('Login failed. Please check your credentials.')
        }
    }

    return (
        <div className='app-container justify-center'>
            <div className="login-box">
                <h2>Employee Login</h2>
                <form className='login-form' onSubmit={handleSubmit}>
                    <input
                        name='username'
                        type='text'
                        placeholder='Username'
                        value={formData.username}
                        onChange={handleChange}
                        required
                    />
                    <input
                        name='password'
                        type='password'
                        placeholder='Password'
                        value={formData.password}
                        onChange={handleChange}
                        required
                    />
                    {error && <p className='error-message'>{error}</p>}
                    <button className='submit-button' type='submit'>Login</button>
                    <button className='cancel-button' type='button' onClick={() => navigate('/')}>Cancel</button>
                </form>
            </div>
        </div>
    )
}

export default EmployeeLogin