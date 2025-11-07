const User = require('./models/User')
const argon2 = require('argon2')
const jwt = require('jsonwebtoken')

exports.registerUser = async (req, res) => {
    try{
        const {full_name, id_number, account_number, password} = req.body
        // Check if user already exists
        const userExists = await User.findOne({id_number: id_number})
        if (existing) return res.status(400).json({error: 'User already exists'})
        // Hash the password
        const hashedPassword = await argon2.hash(password, {
            type: argon2.argon2id,
            memoryCost: 2 ** 16,
            timeCost: 5,
            parallelism: 1
        })
        // Create new user
        const user = new User({
            fullName: full_name,
            idNumber: id_number,
            accountNumber: account_number,
            password: hashedPassword,
            createdAt: Date.now()
        })
        // Save user to database
        await user.save()
        res.status(201).json({message: 'Registration successful', user})

    }catch(err){
        console.error(err)
        res.status(500).json({error: 'Server error'})
    }
    //Ensuring the users are not represented as full docs
    const safeUser = {
        fullName: user.fullName,
        idNumber: user.idNumber,
        accountNumber: user.accountNumber,
        balance: user.balance,
        typicalIncome: user.typicalIncome,
        createdAt: user.createdAt
    }
    res.json({ token, user: safeUser })
}

exports.loginUser = async (req, res) => {
    try{
        const {id_number, password} = req.body
        const User = await User.findOne({idNumber: id_number})
        if(!user) return res.status(400).json({error: 'User not found, check your credentials and try again'})
        const validPassword = await argon2.verify(user.password, password)
        if(!validPassword) return res.status(400).json({error: 'Invalid credentials'})
        // Generate JWT token
        const token = jwt.sign({id: user._id}, process.env.JWT_SECRET, {expiresIn: '1h'})
        res.status(200).json({message: 'Login successful', token})    

    }catch(err){
        console.error(err)
        res.status(500).json({error: 'Server error'})
    }

}

