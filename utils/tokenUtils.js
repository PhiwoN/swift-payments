const jwt = require("jsonwebtoken")

//creating function to check the access token for vulnerabilities
function generateToken(user) {
    return jwt.sign(
        { id: user.idNumber, fullName: user, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
    )
}

function generateRefreshToken(user) {
    return jwt.sign(
        { id: user.idNumber },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN }
    )
}

module.exports = { generateToken, generateRefreshToken }