const { generateToken, generateRefreshToken } = require('../utils/tokenUtils');
const User = require('../models/User');

//Validate user and password, then generate tokens
exports.loginUser = async (req, res) => {
    try {
        const { id_number, password } = req.body;
        const user = await User.findOne({ idNumber: id_number }).select('+password');
        if (!user) return res.status(400).json({ error: 'User not found, check your credentials and try again' });
 
        const validPassword = await argon2.verify(user.password, password);
        if (!validPassword) return res.status(400).json({ error: 'Invalid credentials' });
        // Generate JWT and Refresh tokens
        const token = generateToken({ id: user._id, role: user.role });
        const refreshToken = generateRefreshToken({ id: user._id, role: user.role });
        res.status(200).json({ message: 'Login successful', token, refreshToken });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
}

//HttpsOnly cookie for refresh token
res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === 'true',
    sameSite: 'Strict',
    maxAge: 24 * 60 * 60 * 1000 // 1 day
});

//Send access token in response body
res.status(200).json({
    accessToken,
    message: `Welcome ${user.role === 'employee' ? 'employee' : 'user'}!`
})

