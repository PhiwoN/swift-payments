import validator from 'validator'
const Employee = require('../models/Employee.js')
const argon2 = require('argon2')
const jwt = require('jsonwebtoken')


//Creating an employee
export const createEmployee = async (req, res) => {
    try {
        const { employeeId, username, email, password, role } = req.body
        //Sanitize inputs
        const sanitizedEmployeeId = validator.trim(employeeId)
        const sanitizedUsername = validator.trim(username)
        const sanitizedEmail = validator.normalizeEmail(email)
        const sanitizedPassword = validator.trim(password)
        const sanitizedRole = validator.trim(role)

        const existingEmployee = await Employee.findOne({ $or: [ { username: sanitizedUsername }, { email: sanitizedEmail } ] })
        //prevent duplicate usernames or emails
        if (existingEmployee) {
            return res.status(400).json({ message: 'Employee with given username or email already exists' })
        }
        const newEmployee = new Employee({
            employeeId,
            username,
            email,
            password,
            role,
            isActive: true,
            createdAt: Date.now()
        })
        await newEmployee.save()
        res.status(201).json({ message: 'Employee created successfully', employee: newEmployee })

        //preventing session fixation attacks
        res.cookie('employeeToken', token, {
            httpOnly: true,
            secure: true,
            sameSite: 'Strict',
            maxAge: 4 * 60 * 60 * 1000 // 4 hours
        })

    } catch (error) {
        console.error('Error creating employee:', error)
        res.status(500).json({ message: 'Server error, please try again later.' })
    }
}

// Employee login
export const employeeLogin = async (req, res) => {
    try {
        const { username, password } = req.body
        const employee = await Employee.findOne({ username }).select('+password')
        if(!employee || !employee.isActive) {
            return res.status(401).json({ message: 'Invalid credentials, please try again!' })
        }
        const isValidPassword = await employee.comparePassword(password)
        if (!isValidPassword) {
            return res.status(401).json({ message: 'Invalid credentials, please try again!' })
        }
        const token = jwt.sign(
            {id: employee._id, role: employee.role},
            process.env.JWT_SECRET,
            {expiresIn: '4h'}
        )

        res.status(200).json({
            message: "Login Successful!",
            token,
            employee: {
                username: employee.username,
                email: employee.email,
                role: employee.role
            }
        })

        //preventing session fixation attacks
        res.cookie('employeeToken', token, {
            httpOnly: true,
            secure: true,
            sameSite: 'Strict',
            maxAge: 4 * 60 * 60 * 1000 // 4 hours
        })

        if (error.name === "ValidationError") {
            return res.status(400).json({ message: 'Invalid input format', details: error.message })
        }
        
    } catch(error){
        console.error('Employee login error:', error)
        res.status(500).json({message: 'Server error, please try again later.'})
    }

}

//verifying employee role middleware
exports.verifyEmployeeRole = (roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.employee.role)) {
            return res.status(403).json({error: 'Access denied'})
        }
        next()
    }
}

//Verifying the SWIFT code
exports.verifySwiftCode = (req, res, next) => {
    const {swift_code} = req.body
    if(!swift_code || !/^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(swift_code)) {
        return res.status(400).json({error: 'Invalid SWIFT code'})
    }
    res.json({message: 'Valid SWIFT code'})
}



