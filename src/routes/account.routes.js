const express = require('express');
const {authMiddleware} = require('../middleware/auth.middleware');
const {createAccountController} = require('../controllers/account.controller');

const router = express.Router();

// router.use(authMiddleware);

router.post("/", authMiddleware,createAccountController);

module.exports = router;
