const { registerUser, loginUser, forgotPassword, verifyResetCode, resetPassword } = require('../services/authService');

const register = async (req, res, next) => {
  try {
    const user = await registerUser(req.body);
    res.status(201).json({ message: 'User registered successfully', user });
  } catch (error) {
    res.status(400);
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const user = await loginUser(req.body);
    req.session.user = user;
    res.json({ message: 'Login successful', user });
  } catch (error) {
    res.status(401);
    next(error);
  }
};

const logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ message: 'Logout failed' });
    res.clearCookie('connect.sid');
    res.json({ message: 'Logged out successfully' });
  });
};

const getSession = (req, res) => {
  if (req.session.user) {
    res.json({ loggedIn: true, user: req.session.user });
  } else {
    res.json({ loggedIn: false });
  }
};

const forgotPasswordHandler = async (req, res, next) => {
  try {
    const result = await forgotPassword(req.body);
    res.json(result);
  } catch (error) {
    res.status(400);
    next(error);
  }
};

const verifyResetCodeHandler = async (req, res, next) => {
  try {
    const result = await verifyResetCode(req.body);
    res.json(result);
  } catch (error) {
    res.status(400);
    next(error);
  }
};

const resetPasswordHandler = async (req, res, next) => {
  try {
    const result = await resetPassword({ token: req.params.token, password: req.body.password });
    res.json(result);
  } catch (error) {
    res.status(400);
    next(error);
  }
};

module.exports = { register, login, logout, getSession, forgotPassword: forgotPasswordHandler, verifyResetCode: verifyResetCodeHandler, resetPassword: resetPasswordHandler };