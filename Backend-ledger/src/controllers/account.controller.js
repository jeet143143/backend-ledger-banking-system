const mongoose = require('mongoose');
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

/* list logged-in user's accounts with balances */
async function getAccountsController(req, res) {
    const accounts = await accountModel.find({ userId: req.user._id }).sort({ createdAt: -1 });

    const accountsWithBalance = await Promise.all(
        accounts.map(async (account) => {
            const balance = await account.getBalance();
            return {
                ...account.toObject(),
                balance
            };
        })
    );

    return res.status(200).json({
        accounts: accountsWithBalance
    });
}

/* get balance for a single account owned by logged-in user */
async function getAccountBalanceController(req, res) {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
            message: 'Invalid account id'
        });
    }

    const account = await accountModel.findOne({ _id: id, userId: req.user._id });

    if (!account) {
        return res.status(404).json({
            message: 'Account not found'
        });
    }

    const balance = await account.getBalance();

    return res.status(200).json({
        accountId: account._id,
        currency: account.currency,
        balance
    });
}

module.exports = {
    createAccountController,
    getAccountsController,
    getAccountBalanceController
}