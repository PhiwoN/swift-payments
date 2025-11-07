//protect routes from the nodes
const jwt = require("jsonwebtoken")

//creating function to check the access token for vulnerabilities
module.exports = function (req, res, next) {
    const authHeader = req.headers.authorization
    const token = authHeader && authHeader.spilt(" ")[1]
    if(!token) return res.status(401).json({error: "No token"})
    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET)
        req.user = {id: payload.id, role: payload.role }
        next()
    } catch(err) {
        return res.status(401).json({error: "Invalid token"})
    }   
}