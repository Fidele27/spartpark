const express = require('express');
const router = express.Router();
const { register, login, logout, getSession } = require('../controllers/authController');
const { validateLogin, validateRegister } = require('../middlewares/validateMiddleware');

router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.post('/logout', logout);
router.get('/session', getSession);

module.exports = router;