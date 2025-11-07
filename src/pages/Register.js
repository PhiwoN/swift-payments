import React, {useState} from 'react'
import {registerUser} from '../api/authApi'
import {useNavigate} from 'react-router-dom'
import '../styles/stylesheet.css'
import DOMPurify from 'dompurify'

// Registration component for new users
const Register = () => {
    const [form, setForm] = useState({
        fullName: '',
        idNumber: '',
        accountNumber: '',
        password: ''
    })

    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const navigate = useNavigate()

    // Handle input changes in the form
    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    // Handle form submission for registration
    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setSuccess('')
        // Sanitize inputs to prevent XSS attacks
        const safeHtml = DOMPurify.sanitize(form.fullName)
        const safeIdNumber = DOMPurify.sanitize(form.idNumber)
        const safeAccountNumber = DOMPurify.sanitize(form.accountNumber)
        const safePassword = DOMPurify.sanitize(form.password)
        try {
            await registerUser({
                fullName: safeHtml,
                idNumber: safeIdNumber,
                accountNumber: safeAccountNumber,
                password: safePassword
            })
            setSuccess('Registration successful! Redirecting to login')
            setTimeout(() => navigate('/'), 2000)
        } catch (err) {
            setError('Registration failed, please check your details')
        }
    }

    return(
        <div className="app-container">
            <h2>Register Account</h2>
            <form className="register-form" onSubmit={handleSubmit}>
                <input
                    type='text'
                    name='fullName'
                    placeholder='John Smith'
                    value={form.fullName}
                    onChange={handleChange}
                    required />


                <input
                    type='text'
                    name='idNumber'
                    placeholder='04050174045099'
                    value={form.idNumber}
                    onChange={handleChange}
                    required />

                <input
                    type="text"
                    name="accountNumber"
                    placeholder="Account Number"
                    value={form.accountNumber}
                    onChange={handleChange}
                    required/>

                <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    value={form.password}
                    onChange={handleChange}
                    required/>

                <button type="submit">Register</button>
                {error && <p className="error"> {error} </p>}
                {success && <p className="success"> {success} </p>}
            <p> Already have an account? <span onClick={() => navigate('/')} className="link">Login Here!</span> </p>

           </form>
        </div>


    )

}
export default Register