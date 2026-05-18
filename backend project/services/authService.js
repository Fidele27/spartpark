const User = require('../models/User');

const registerUser = async ({ username, email, password }) => {
  const existingUser = await User.findOne({ username });
  if (existingUser) throw new Error('Username already exists');
  
  const existingEmail = await User.findOne({ email });
  if (existingEmail) throw new Error('Email already exists');
  
  const user = await User.create({ username, email, password });
  return { id: user._id, username: user.username, email: user.email };
};

const loginUser = async ({ username, password }) => {
  const user = await User.findOne({ username });
  if (!user) throw new Error('Invalid credentials');
  const isMatch = await user.matchPassword(password);
  if (!isMatch) throw new Error('Invalid credentials');
  return { id: user._id, username: user.username, email: user.email };
};

module.exports = { registerUser, loginUser };