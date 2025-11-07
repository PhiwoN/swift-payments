//setting requirements
require('dotenv').config()

//initializing packages to be used 
const express = require('express')
const helmet = require('helmet')
const rateLimit = require('express-rate-limit')
const cookieParser = require('cookie-parser')
const {body, validationResult} = require('express-validation')
const authRouter = require('./routes/auth')
const compression = require('compression')
const mongoSanitize = require('express-mongo-sanitize')
const xss = require('xss-clean')

const app = express()

//mounting initialized packages to be used
app.use(helmet())
app.use(helmet.frameguard({ action: 'deny' }))
app.use(helmet.hsts({
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
}))
app.use(express.json({ limit: '10kb' }))
app.use(cookieParser())
app.use(compression())
app.use(mongoSanitize())
app.use(xss())


//Rate limiting to prevent brute-force attacks
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.'
})
app.use(limiter)


//Defining helmet CSP directives
app.use(helmet.contentSecurityPolicy({
    directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", 'https:'],
        imgSrc: ["'self'", 'data:'],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
     frameAncestors: ["'none'"],
        upgradeInsecureRequests: [],
    }
}))

//global rate limiter
const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 400,
    standardHeaders: true,
    legacyHeaders: false,
    message: 'Too many requests from this IP, please try again later.'
})

app.use(globalLimiter)
//mounting auth routes and health
app.use('/api/auth', authRouter)
app.get('/health', (req, res) => res.json({ok: true}))

const PORT = process.env.PORT || 4000
app.listen(PORT, () => console.log(`API listening on ${PORT}`))


module.exports = app