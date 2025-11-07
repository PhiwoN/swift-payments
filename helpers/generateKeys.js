const crypto = require('crypto')
const fs = require('fs')
//Generate a 256-bit (32-byte) random key for JWT signing
const jwtSecret = crypto.randomBytes(32).toString('hex')
''
console.log('Generated Secure Key!')
console.log('Access Token Secret:', jwtSecret)
