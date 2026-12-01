const accountModel = require('../models/account.model');

/*create account controller function*/

async function createAccountController(req, res) {

    const user = req.user; // Assuming the user is attached to the request object by the auth middleware
    const { currency } = req.body;
    const account = await accountModel.create({
        userId: user._id,
        currency
    })
    res.status(201).json({
        account
    })
}

module.exports = {
    createAccountController
}