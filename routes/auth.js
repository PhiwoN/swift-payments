//initialize the packages to be used
const express = require('express')
const router = express.Router()
const argon2 = require('argon2')
const jwt = require('jsonwebtoken')
const {registerUser, loginUser} = require('../controllers/userController')
const authRefreshController = require('../controllers/authRefreshController')
const auth = require('../middleware/auth')
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: 'Too many requests from this IP, please try again later.'
})

router.post('/register', authLimiter, registerUser)
router.post('/login', authLimiter, loginUser)
router.post('/refresh', authLimiter, authRefreshController.refreshToken)
router.post('/logout', authLimiter, authRefreshController.logout)

//Environment variables

const ACCESS_EXP = process.env.ACCESS_TOKEN_EXP || '15m'
const REFRESH_EXP = process.env.REFRESH_TOKEN_EXP || '7d'
const JWT_SECRET = process.env.JWT_SECRET
const COOKIE_SECURE = process.env.COOKIE_SECURE === 'true'
const ACCESS_SECRET = process.env.ACCESS_TOKEN_SECRET
const REFRESH_SECRET = process.env.JWT_TOKEN_SECRET
const auth = require('../middleware/verifyAuth')
const { default: rateLimit } = require('express-rate-limit')

//if statement that checks if the JWT_SECRET is set
if (!ACCESS_SECRET || !REFRESH_SECRET) {
    console.error('FATAL ERROR: JWT_SECRET is not defined')
    process.exit(1)
}

//Enforce HTTPS in production
app.use((req, res, next) => {
    if (process.env.NODE_ENV === 'production' && req.headers['x-forwarded-proto'] !== 'https') {
        return res.redirect(['https://', req.headers['host'], req.url].join(''))
    }
    next()
})

//Registration processes
router.post('/register', auth, userController.registerUser,
    //validating the user input
    body('full_name').isLength({min: 3, max: 100}).withMessage('Full name must be between 3 and 100 characters'),
    body('id_number').isLength({min: 13, max: 13}).withMessage('ID number must be 13 characters'),
    body('account_number').isLength({min:8, max: 17}).withMessage('Account number must be between 8 and 17 characters'),
    body('password').isStrongPassword({minLength: 10, minLowercase: 1, minUppercase: 1, minNumbers: 1, minSymbols: 1}).withMessage('Password must be at least 10 characters long and contain at least one lowercase letter, one uppercase letter, one number and one symbol'),
    async (req, res) => {
       //checking for validation errors
         const errors = validationResult(req)
         if(!errors.isEmpty()) {
            return res.status(400).json({errors: errors.array()})
         }
        const {full_name, id_number, account_number, password} = req.body
        try {
            //checking if the user already exists
            const userExists = await db.query('SELECT * FROM users WHERE id_number = $1', [id_number, account_number])
            if(userExists.rows.length > 0) {
                return res.status(400).json({error: 'User already exists'})
            }
       
        
        //hashing the password using agron2
        const hashedPassword = await argon2.hash(password, {
            type: argon2.argon2id,
            memoryCost: 2 ** 16,
            timeCost: 5,
            parallelism: 1
        })

        const insert = await db.query(
            'INSERT INTO users (full_name, id_number, account_number, password, createdAt) VALUES ($1, $2, $3, $4, NOW()) RETURNING id, full_name, id_number, account_number',
            [full_name, id_number, account_number, hashedPassword]
        )
        
        const user = insert.rows[0]
        res.status(201).json({message:'Registration successful', user })

        } catch (err) {
            console.error(err)
            return res.status(500).json({error: 'Server error'})
        }
    })

    //Login process
    router.post('/login',
    //validating the user input
    body('id_number').isLength({min: 13, max: 13}).withMessage('ID number must be 13 characters'),
    body('password').exists().withMessage('Password is required'),
    async (req, res) => {
        //checking for validation errors
        try{
            const errors = validationResult(req)
            if(!errors.isEmpty()) return res.status(400).json({errors: 'Invalid input, please check your credentials and try again'})
            const {id_number, password} = req.body
        
            //checking if the user exists
            const userResult = await db.query('SELECT * FROM users WHERE id_number = $1', [id_number])
            if(userResult.rows.length === 0) {
                return res.status(400).json({error: 'Invalid credentials'})
            }

            //fetching the user
            const failedResult = await db.query(
                'SELECT id, hashedPassword, failed_login_attempts, account_locked_until FROM users WHERE id_number = $1',
                [id_number]
            )
            
            //generic delay function if the user is not found
            if (failedResult.rows.length === 0) {
                //fake delay to prevent timing attacks
                await argon2.hash('fake-password', {
                    type: argon2.argon2id,
                    memoryCost: 2 ** 16,
                    timeCost: 5,
                    parallelism: 1
                })
                return res.status(400).json({error: 'Invalid credentials'})
            }

            const user = failedResult.rows[0]

            //checking if the account is locked
            if (user.account_locked_until && new Date() < user.account_locked_until) {            
                 return res.status(403).json({error: 'Account is locked. Please try again later.'})   
            }

            //verifying the password
            const passwordOk = await argon2.verify(user.hashedPassword, password)
            if (!passwordOk) {
                //incrementing the failed login attempts
                await db.query(
                    'UPDATE users SET failed_login_attempts = failed_login_attempts + 1 WHERE id = $1',
                    [user.id]
                )

                //locking the account if there are 5 failed login attempts
                if (user.failed_login_attempts + 1 >= 5) {
                    const lockUntil = new Date(Date.now() + 15 * 60 * 1000) // lock for 15 minutes
                    await db.query(
                        'UPDATE users SET account_locked_until = $1, failed_login_attempts = 0 WHERE id = $2',
                        [lockUntil, user.id]
                    )
                    return res.status(403).json({error: 'Account locked due to multiple failed login attempts. Please try again later.'})
                }

                return res.status(400).json({error: 'Invalid credentials'})
            }

            //resetting the failed login attempts on successful login
            await db.query(
                'UPDATE users SET failed_login_attempts = 0, account_locked_until = NULL WHERE id = $1',
                [user.id]
            )

            const payload = {sub: user.id, role: 'user'}
            const accessToken = jwt.sign(payload, ACCESS_SECRET, {expiresIn: ACCESS_EXP})
            const refreshToken = jwt.sign(payload, REFRESH_SECRET, {expiresIn: REFRESH_EXP})
            res.cookie('refreshToken', refreshToken, {
                httpOnly: true,
                secure: COOKIE_SECURE,
                sameSite: 'Strict',
                maxAge: 24 * 60 * 60 * 1000 // 1 day
            })

            //set HTTP only secured cookies
            const cookieOptions = {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'Lax',
                maxAge: 15 * 60 * 1000 // 15 minutes
            }
            res.cookie('refreshToken', refreshToken, cookieOptions)
            
            return res.json({accessToken}) //access token stored in memory

        } catch (err) {
            console.error(err)
            return res.status(500).json({error: 'Server error'})

        }
    })

    //Token refresh process
    router.post('/refresh', async (req, res) => {
        try{
            //checking for the refresh token in the cookies
            const token = req.cookies.refreshToken
            if (!token) return res.status(401).json({error: 'No token provided'})
            let payload
            //verifying the refresh token
            try {
                payload = jwt.verify(token, REFRESH_SECRET)
            } catch (err) {
                return res.status(401).json({error: 'Invalid token'})
            }
            //generating a new access token
            const accessToken = jwt.sign({sub: payload.sub, role: 'user'}, ACCESS_SECRET, {expiresIn: ACCESS_EXP})
            return res.json({accessToken: newAccessToken})

        }catch (err) {
            console.error(err)
            return res.status(500).json({error: 'Server error'})
        }
    })

    //Logout process
    router.post('/logout', (req, res) => {
        res.clearCookie('refreshToken', {
            httpOnly: true,
            secure: COOKIE_SECURE,
            sameSite: 'Strict'
        })
        return res.json({message: 'Logged out successfully'})
     

    })

module.exports = router