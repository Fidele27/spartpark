const express = require('express');
const router = express.Router();
const { register, login, logout, getSession, forgotPassword, verifyResetCode, resetPassword } = require('../controllers/authController');
const { validateLogin, validateRegister, validateForgotPassword, validateResetPassword, validateVerifyResetCode } = require('../middlewares/validateMiddleware');

router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.post('/logout', logout);
router.get('/session', getSession);
router.post('/forgot-password', validateForgotPassword, forgotPassword);
router.post('/verify-reset-code', validateVerifyResetCode, verifyResetCode);
router.post('/reset-password/:token', validateResetPassword, resetPassword);

module.exports = router;