import jwt from "jsonwebtoken"
import Employee from "../models/Employee"

//Middleware to verify employee token to access employee dashboard
export const verifyEmployee = async (req, res, next) => {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Access Denied: No token provided' })
    }
    const token = authHeader.split(' ')[1]
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        req.employee = await Employee.findById(decoded.id)
        if (!req.employee || !req.employee.isActive) {
            return res.status(403).json({ error: 'Access Denied: Inactive employee' })
        }
        req.employee.role = decoded.role
        next()
    } catch (error) {
        console.error('Token verification error:', error)
        return res.status(401).json({ error: 'Invalid token, please log in again' })
    }
}
