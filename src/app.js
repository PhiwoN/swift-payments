import logo from './swift-app.svg';
import './styles/stylesheet.css'
import './App.css';
import React from 'react'
import {BrowserRouter, Routes, Route} from 'react-router-dom'
import helmet from 'helmet'
import CustomerDashboard from './pages/CustomerDashboard'
import EmployeeDashboard from './pages/EmployeeDashboard'
import EmployeeLogin from './pages/EmployeeLogin'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Register from './pages/Register'
import Navbar from './components/Navbar'

const toggleTheme = () => {
  const current = document.documentElement.getAttribute('data-theme')
  document.documentElement.setAttribute(
    'data-theme',
    current === 'dark' ? 'light' : 'dark'
  )
}



// Enforce HTTPS
app.use((req, res, next) => {
  if (req.headers['x-forwarded-proto'] !== 'https') {
    return res.redirect(['https://', req.headers['host'], req.url].join(''))
  }
  next()
})

app.use(helmet.hsts({
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
}))

function app() {
  return (
    <BrowserRouter>
    <Navbar/>
      <div className="App">
        <header className="App-header">
          <img src={logo} className="App-logo" alt="logo" />
          <p>
            Welcome to the Swift Payments System!
            Login or create an account to get started.
          </p>
          <a
            className="App-link"
            href="https://reactjs.org"
            rel="noopener noreferrer"
            target="_blank"
          >
            Swift Payments
          </a>
          <button onClick={toggleTheme}> Toggle Theme</button>
        </header>

        <Routes>
          <Route path='/login' element={<Login />} />
          <Route path='/register' element={<Register />} />
          <Route path='/employee-login' element={<EmployeeLogin />} />
          <Route path='/customer-dashboard' 
          element= {
            <ProtectedRoute>
             <CustomerDashboard />
            </ProtectedRoute>} />

          <Route path='/employee-dashboard' 
          element= {
            <ProtectedRoute>
             <EmployeeDashboard />
            </ProtectedRoute>}/>
            
        </Routes>
      </div>
    </BrowserRouter>
  )
}

export default app;
