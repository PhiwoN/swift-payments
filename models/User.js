const mongoose = require('mongoose')
const { Schema } = mongoose
const globalValidator = require('../helpers/globalValidator')
const globalPreValidate = require('../helpers/globalPreValidate')
import validator from 'validator'
import xss from 'xss-clean'

//apply global validator to userSchema
userSchema.plugin(globalValidator, {
    validator: v => typeof v !== 'string' || v.trim().length > 0,
    message: 'Field cannot be empty'
})

//apply global pre-validate to userSchema
userSchema.plugin(globalPreValidate, {
    check: (v) => typeof v !== 'string' || v.trim().length > 0,
    message: 'Field is required'
});

//Sanitizing input to prevent NoSQL injection
const safeName = validator.escape(req.query.fullName || '')
const user = await User.find({ fullName: safeName })

//Defining User Schema
const userSchema = new mongoose.Schema({

    fullName: {type: String, required: true},
    idNumber: {type: String, required: true, unique: true, match: /^\d{13}$/},
    accountNumber: {type: String, required: true, unique: true, match},
    password: {type: String, required: true, select: false},
    balance: {type: Number, default: 0},
    role: {type: String, enum: ['user', 'admin'], default: 'user'},
    typicalIncome: {type: Number, default: 0},
    createdAt: {type: Date, default: Date.now}
})

//Sanitizing input before saving to database
const cleanInput = xss(req.body.fullName)
const newUser = new User({ fullName: cleanInput, 
    idNumber: req.body.idNumber,
    accountNumber: req.body.accountNumber,
    password: req.body.password 
})
await newUser.save()    


//Hiding internal fields from JSON output
UserSchema.set("toJSON", {
    transform: (doc, ret, options) => {
        delete ret.__v
        delete ret._id
        delete ret.password
        return ret
    }
})



//Exporting user model
module.exports = mongoose.model('User', userSchema)