const globalValidator = require('../helpers/globalValidator');
const mongoose = require('mongoose');
const { Schema } = mongoose;
const bcrypt = require('bcrypt');
const globalPreValidate = require('../helpers/globalPreValidate');

//apply global validator to employeeSchema
employeeSchema.plugin(globalValidator, {
    validator: v => typeof v !== 'string' || v.trim().length > 0,
    message: 'Field cannot be empty'
});

//apply global pre-validate to employeeSchema
employeeSchema.plugin(globalPreValidate, {
    check: (v) => typeof v !== 'string' || v.trim().length > 0,
    message: 'Field is required'
});

//Defining Employee Schema
const employeeSchema = new mongoose.Schema({
    employeeId: { 
        type: String, 
        required: true,
        unique: true,
        uppercase: true,
        trim: true,
        validate: {
            validator: v => /^[A-Z0-9]{6}$/.test(v),
            message: props => `${props.value} is not a valid Employee ID! It should be 6 alphanumeric characters.`
        }},

    username: { 
        type: String,
        required: true,
        unique: true,
        trim: true,
        validate: {
            validator: v => /^[a-zA-Z0-9_]{4,20}$/.test(v),
            message: props => `${props.value} is not a valid username! It should be 4-20 characters long and can contain letters, numbers, and underscores.`
        }},
    fullName: { 
        type: String, 
        required: true,
        trim: true
    },
    email: { 
        type: String, 
        required: true, 
        unique: true,
        trim: true,
        validate: {
            validator: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
            message: props => `${props.value} is not a valid email address!`
        }
    },
    password: { 
        type: String, 
        required: true, 
        select: false,
        unique: true,
        validate: { 
            validator: v => /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/.test(v),
            message: props => `Password must be at least 8 characters long and contain both letters and numbers.`
        }
    },
  
    role: { 
        type: String, 
        enum: ['admin', 'employee'], 
        default: 'employee'
    },
    isActive: {
        type: Boolean, 
        default: true
    },
    createdAt: { 
        type: Date, 
        default: Date.now 
    }

})



//Hashing password before saving
employeeSchema.pre('save', async function(next){
    if (!this.isModified('password')) return next()
    try{
        //10 salt rounds balances security and performance
        const salt = await bcrypt.genSalt(10)
        this.password = await bcrypt.hash(this.password, salt)
        next()
    } catch(error){
        return next(error)
    }
})

//Compare password method
employeeSchema.methods.comparePassword = async function(employeePassword){
    return await bcrypt.compare(employeePassword, this.password)
}

//Exporting employee model
module.exports = mongoose.model('Employee', employeeSchema)
