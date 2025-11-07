const express = require('express')
const router = express.Router()
const {loginEmployee, verifySwiftCode} = require('./controllers/employeeController')
const auth = require('../middleware/verifyAuth')

router.post('/login', auth, loginEmployee)
router.post('/verify-swift', auth, verifySwiftCode)

export default router