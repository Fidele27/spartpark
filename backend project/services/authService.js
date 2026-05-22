const crypto = require('crypto');
const User = require('../models/User');
const { sendMail } = require('../config/mail');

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

const forgotPassword = async ({ email }) => {
  const user = await User.findOne({ email });
  if (!user) throw new Error('No account found with that email address');

  const code = Math.floor(100000 + Math.random() * 900000).toString();
  user.resetPasswordToken = crypto.createHash('sha256').update(code).digest('hex');
  user.resetPasswordExpires = Date.now() + 60 * 60 * 1000;
  await user.save();

  try {
    const result = await sendMail({
      to: user.email,
      subject: 'EPMS - Password Reset Code',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
          <div style="background-color: #1d4ed8; padding: 24px; text-align: center; border-radius: 8px 8px 0 0;">
            <h1 style="color: #ffffff; margin: 0; font-size: 24px;">EPMS</h1>
            <p style="color: #bfdbfe; margin: 4px 0 0; font-size: 14px;">Employee Payroll Management System</p>
          </div>
          <div style="padding: 32px 24px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 8px 8px;">
            <h2 style="color: #1e293b; margin: 0 0 16px; font-size: 20px;">Password Reset Code</h2>
            <p style="color: #475569; font-size: 15px; line-height: 1.6; margin: 0 0 24px;">
              You requested a password reset for your EPMS account. Use the code below to reset your password. This code expires in 1 hour.
            </p>
            <div style="text-align: center; margin-bottom: 24px;">
              <div style="display: inline-block; background-color: #1d4ed8; color: #ffffff; padding: 16px 48px; border-radius: 8px; font-size: 32px; font-weight: 700; letter-spacing: 8px;">${code}</div>
            </div>
            <p style="color: #64748b; font-size: 13px; line-height: 1.5; margin: 0;">
              If you did not request a password reset, please ignore this email.
            </p>
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;" />
            <p style="color: #94a3b8; font-size: 12px; margin: 0;">
              SmartPark — Rubavu District
            </p>
          </div>
        </div>
      `,
    });

    if (result.devMode) {
      console.log(`\n🔑 [DEV] Password reset code for ${user.email}: ${code}\n`);
      return { message: 'Password reset code sent to your email', devCode: code };
    }
  } catch (error) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
    console.error('Failed to send reset email:', error.message);
    throw new Error('Failed to send reset email. Please try again later.');
  }

  return { message: 'Password reset code sent to your email' };
};

const verifyResetCode = async ({ email, code }) => {
  const hashedCode = crypto.createHash('sha256').update(code).digest('hex');
  const user = await User.findOne({
    email,
    resetPasswordToken: hashedCode,
    resetPasswordExpires: { $gt: Date.now() },
  });

  if (!user) throw new Error('Invalid or expired reset code');

  const verificationToken = crypto.randomBytes(32).toString('hex');
  user.resetPasswordToken = crypto.createHash('sha256').update(verificationToken).digest('hex');
  user.resetPasswordExpires = Date.now() + 60 * 60 * 1000;
  await user.save();

  return { verificationToken, message: 'Code verified successfully' };
};

const resetPassword = async ({ token, password }) => {
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: Date.now() },
  });

  if (!user) throw new Error('Invalid or expired reset token');

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  return { message: 'Password reset successful' };
};

module.exports = { registerUser, loginUser, forgotPassword, verifyResetCode, resetPassword };