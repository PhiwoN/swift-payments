import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import "../styles/stylesheet.css"
import { setAccessToken } from '../api/axios'
import API from '../api/axios'

export default function Navbar(){
    const navigate = useNavigate()
    const [user, setUser] = useState(null)
    const [theme, setTheme] = useState(document.documentElement.getAttribute('data-theme') || 'light')

    useEffect(() => {
        const u = localStorage.getItem('user')
        if (u) setUser(JSON.parse(u))
        document.documentElement.setAttribute("data-theme", theme)
        localStorage.setItem('theme', theme)    
    }, [theme])

    //clearing client-side state on logout
    const handleLogout = async () => {
        try{
            await API.post('/auth/logout')
            setAccessToken(null)
            navigate('/login')
        } catch (error) {
            console.error('Logout failed, please try again!', error)
        }
        
    }

    const toggleTheme = () => {
        setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
    }

    return (
        <nav className="navbar" style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '10px'
        }}>
            <h1>SWIFT Portal</h1>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <Link to="/" style={{ textDecoration: "none", color: "inherit", fontWeight: 700 }}>
                    Swift Portal
                </Link>
             {user ? (
                <>
                    {user.role === 'employee' ? (
                        <Link to="/employee">Employee Console</Link>
                    ) : user.role === 'customer' ? (
                        <Link to="/employee-dashboard">Dashboard</Link>
                    ) : (
                        <Link to="/transactions">Transactions</Link>
                    )}
                    <button onClick={handleLogout}>Logout</button>
                </>
            ) : (
                <>
                    <Link to="/login">Login</Link>
                    <Link to="/register">Register</Link>
                </>
            )}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <button onClick={toggleTheme} style={{ padding: "5px 10px", border: "none", borderRadius: "5px", cursor: "pointer", background: "var(--button-bg)", color: "var(--button-text)" }}>
                   Switch to {theme === 'dark' ? 'Light' : 'Dark'} 
                </button>

                {user ? (
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <span style={{ fontWeight: "0.9 rem", opacity: 0.8 }}>
                             Welcome, {user.fullName}
                        </span>
                        <button onClick = {handleLogout} style={{ 
                            backgroundColor: "transparent",
                            border: "none",
                            color: "var(--text-color)",
                            cursor: "pointer", 
                            textDecoration: "underline" }}>
                                 Logout
                            </button>
                    </div>
                ) : null}
            </div>
           
        </nav>
    )
}