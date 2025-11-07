import Employee from '../models/Employee.js'
import jwt from 'jsonwebtoken'

export const employeeLogin = async (req, res) => {
    try{
        const { username, password } = req.body
        const employee = await Employee.findOne({ username }).select('+password')
        //check if employee exists
        if(!employee) {
            return res.status(401).json({ message: 'Invalid credentials, please try again!' })
        }
        //check if employee is active
        if(!employee.isActive) {
            return res.status(403).json({ message: 'Account inactive, contact admin!' })
        }

        //check password validity
        const isValidPassword = await employee.comparePassword(password)
        if (!isValidPassword) {
            return res.status(401).json({ message: 'Invalid credentials, please try again!' })
        }

        //generate JWT token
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

        //Ensuring employees are not represented as full docs
        const safeEmployee = {
            username: employee.username,
            email: employee.email,
            role: employee.role
        }
        res.json({ token, employee: safeEmployee })
        
    } catch (error) {
        res.status(500).json({ message: 'Internal server error' })
    }
} 