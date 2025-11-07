const jwt = require("jsonwebtoken")
const { generateToken, generateRefreshToken } = require("../utils/tokenUtils")
const Employee = require("../models/Employee")
const User = require("../models/User")

//Controller to handle token refresh requests
exports.refreshAccessToken = async (req, res) => {
    //Get refresh token from cookies
    try{
        const refreshToken = req.cookies.refreshToken
        if (!refreshToken) {
            return res.status(401).json({ error: 'No refresh token provided' })
        }

        const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET)
        let user = await User.findById(decoded.id)
        let employee = await Employee.findById(decoded.id)

        if (decoded.role === 'admin' || decoded.role === 'employee') {
            user = await Employee.findById(decoded.id)
        } else if (decoded.role === 'user') {
            user = await User.findById(decoded.id)
        }
        if (!user) {
            return res.status(404).json({ error: 'User not found' })
        }

        // Generate new access token
        const newAccessToken = generateToken({ id: user._id, role: user.role })
        return res.status(200).json({ accessToken: newAccessToken })
    } catch (err) {
        console.error("Refresh token error:", err)
        return res.status(500).json({ message: 'Invalid or expired refresh token' })
    }
}

exports.logoutUser = (req, res) => {
    res.clearCookie('refreshToken', {
        httpOnly: true,
        secure: process.env.COOKIE_SECURE === 'true',
        sameSite: 'Strict'
    })
    return res.status(200).json({ message: 'Logged out successfully' })
}

exports.logoutEmployee = async (req, res) => {
    res.clearCookie('refreshToken', {
        httpOnly: true,
        secure: process.env.COOKIE_SECURE === 'true',
        sameSite: 'Strict'
    })
    return res.status(200).json({ message: 'Logged out successfully' })
}