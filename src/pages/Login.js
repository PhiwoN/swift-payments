import React, { useState } from 'react'
import { loginUser } from '../api/authApi'
import { loginEmployee } from '../api/employeeApi'
import { useNavigate } from 'react-router-dom'
import '../styles/stylesheet.css'
import DOMPurify from 'dompurify'
import { setAccessToken } from '../api/axios'

const Login = () => {
    const [form, setForm] = useState({idNumber: '', password: '', role: 'user'})
    const [error, setError] = useState('')
    const navigate = useNavigate()

    // Handle input changes in the form
    const handleChange = (e) => {
        setForm({...form, [e.target.name]: e.target.value})
    }

    // Handle form submission for login
    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        //Sanitize inputs to prevent XSS attacks
        const safeIdNumber = DOMPurify.sanitize(form.idNumber)
        const safePassword = DOMPurify.sanitize(form.password)
        setForm({...form, idNumber: safeIdNumber, password: safePassword})
        try {
            // call the correct API depending on role
            const response = form.role === 'user' ? await loginUser(form) : await loginEmployee(form)
            const { token, user } = response.data
            setAccessToken(token)
            navigate('/customer-dashboard')
            // persist auth
            if (token) localStorage.setItem('token', token)
            localStorage.setItem('user', JSON.stringify(user))

            // navigate to appropriate dashboard
            if (form.role === 'user') {
                navigate('/customer-dashboard')
            } else {
                navigate('/employee-dashboard')
            }
        } catch (err) {
            setError('Invalid credentials or server issue')
        }
    }

    return(
        <div className='app-container'>
            <h2>Customer Login</h2>
            <form className = 'login-form' onSubmit={handleSubmit}>
                <select name="role" value={form.role} onChange={handleChange}>
                    <option value='user'>User</option>
                    <option value='employee'>Employee</option>
                </select>

                <input
                    type='text'
                    name='idNumber'
                    placeholder='0405124043088'
                    value={form.idNumber}
                    onChange={handleChange}
                    required />

                <input
                    type='password'
                    name= 'password'
                    placeholder='Password'
                    value= {form.password}
                    onChange= {handleChange} />

                 <button type="submit">Login</button>
                  {error && <p className='error'>{error}</p>}  
                  {form.role === 'user' && (
                   <p>
                        Don't have an account? <span onClick={() => navigate('/register')} className="link">Register Now!</span>
                   </p>
                  )}

            </form>        
        </div>
                

    )
    
} 

export default Login;

