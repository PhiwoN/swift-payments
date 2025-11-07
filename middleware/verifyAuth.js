const jwt = require('jsonwebtoken')
const Employee = require('../models/Employee')
const User = require('../models/User')

module.exports = async function(req, res, next) {
    const authHeader = req.headers.authorization

    //Checks for Bearer token in authorization header
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Authorization header missing or malformed' })
    }

    const token = authHeader.split(' ')[1]

    //Verifying token validity
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    if (!decoded || !decoded.id || !decoded.role) {
        return res.status(401).json({ message: 'Invalid token or expired token.' })
    }

    let userData = null

    //Handle employee or user identification based on role
    try {
        //fetch user or employee based on decoded role
        if (decoded.role === 'admin' || decoded.role === 'teller') {
            const employee = await Employee.findById(decoded.id).select('+password')
            if (!employee || !employee.isActive) {
                return res.status(403).json({ message: 'Access denied' })
            }
            userData = { id: employee.idNumber, role: employee.role, username: employee.username }
        } else {
            const user = await User.findById(decoded.id).select('fullName idNumber balance accountNumber isActive')
            if (!user || !user.isActive) {
                return res.status(403).json({ message: 'Access denied, user account inactive or not found' })
            }
            userData = { id: user.idNumber, fullName: user.fullName, balance: user.balance, accountNumber: user.accountNumber }
        }

        //Attaching user data to request object
        req.user = userData
        next()

    } catch (error) {
        console.error('Authentication error:', error)
        res.status(401).json({ message: 'Invalid token or expired token.' })
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Token has expired, please log in again.' })
        }
        res.status(500).json({ message: 'Server error, please try again later.' })
    } 

}