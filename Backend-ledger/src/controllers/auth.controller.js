const userModel = require('../models/user.model');
const jwt = require('jsonwebtoken');
const emailService = require('../services/email.service');
const tokenBlackListModel = require('../models/blackList.model');

/*user registration controller function*/

async function userRegisterController(req, res) {
    const { email, name, password } = req.body;

    const isExistingUser = await userModel.findOne({ email: email });

    if (isExistingUser) {
        return res.status(422).json({ 
            message: "User already exists"
        });
    }

const user = await userModel.create({
    email,
    name,
    password
});

const token = jwt.sign(
    { id: user._id },
     process.env.JWT_SECRET,
    { expiresIn: '3d' } )
res.cookie('token', token, { httpOnly: true })
res.status(201).json({
    user: { 
        _id: user._id,
        email: user.email,
        name: user.name,
        systemUser: Boolean(user.systemUser)
    },
    token
})
}

/*user login controller function*/

async function userLoginController(req, res) {
    const { email, password } = req.body;

    const user = await userModel.findOne({ email: email }).select('+password +systemUser');

    if (!user) {
        return res.status(401).json({
            message: "Invalid credentials"
        });
    }

    const isPasswordMatched = await user.comparePassword(password);

    if (!isPasswordMatched) {
        return res.status(401).json({
            message: "Invalid credentials"
        });
    }

    const token = jwt.sign(
        { id: user._id },
         process.env.JWT_SECRET,
        { expiresIn: '3d' } )
    res.cookie('token', token, { httpOnly: true })
    res.status(200).json({
        user: {
            _id: user._id,
            email: user.email,
            name: user.name,
            systemUser: Boolean(user.systemUser)
        },
        token
    })
    await emailService.sendRegistrationEmail(user.email, user.name);
}

/*user logout controller function*/

async function userLogoutController(req, res) {
    const token = req.cookies.token || req.headers['authorization']?.split(' ')[1];

    res.clearCookie('token');

    if (!token) {
        return res.status(200).json({ message: 'Already logged out' });
    }

    await tokenBlackListModel.updateOne(
        { token },
        { $setOnInsert: { token } },
        { upsert: true }
    );
    res.status(200).json({ message: 'Logged out successfully' });
}

/*get current logged-in user*/
async function getMeController(req, res) {
    return res.status(200).json({
        user: {
            _id: req.user._id,
            email: req.user.email,
            name: req.user.name,
            systemUser: Boolean(req.user.systemUser)
        }
    });
}

module.exports = {
    userRegisterController,
    userLoginController,
    userLogoutController,
    getMeController
}

