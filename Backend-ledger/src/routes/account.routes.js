const express = require('express');
const {authMiddleware} = require('../middleware/auth.middleware');
const {
    createAccountController,
    getAccountsController,
    getAccountBalanceController
} = require('../controllers/account.controller');

const router = express.Router();

// router.use(authMiddleware);

router.get("/", authMiddleware, getAccountsController);
router.get("/:id/balance", authMiddleware, getAccountBalanceController);
router.post("/", authMiddleware, createAccountController);

module.exports = router;
