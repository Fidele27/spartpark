// Regex helpers
const LETTERS_ONLY = /^[a-zA-ZÀ-ÿ\s'\-]+$/;
const CODE_RE      = /^[a-zA-Z0-9]+$/;
const DEPT_CODE_RE = /^(?=.*[0-9])(?=.*[A-Z])[A-Z0-9]{5}$/;
const DEPT_NAME_RE = /^[a-zA-ZÀ-ÿ\s'\-&]+$/;
const TEXT_ONLY    = /^[a-zA-ZÀ-ÿ0-9\s'\-.,/]+$/;
const RW_PHONE     = /^(\+250|0)7[0-9]{8}$/;
const EMAIL_RE     = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RE  = /^[a-zA-Z0-9_]+$/;
const PASSWORD_RE  = /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/;

const validateDepartment = (req, res, next) => {
  const { departmentCode, departmentName, grossSalary } = req.body;

  if (!departmentCode || !departmentName || grossSalary === undefined) {
    return res.status(400).json({ message: 'Department code, name and gross salary are required' });
  }
  if (!DEPT_CODE_RE.test(departmentCode.trim().toUpperCase())) {
    return res.status(400).json({ message: 'Department code must be exactly 5 characters, uppercase, and contain both letters and numbers' });
  }
  if (departmentName.trim().length < 2) {
    return res.status(400).json({ message: 'Department name must be at least 2 characters' });
  }
  if (/^\d+$/.test(departmentName.trim())) {
    return res.status(400).json({ message: 'Department name cannot be a number' });
  }
  if (!DEPT_NAME_RE.test(departmentName.trim())) {
    return res.status(400).json({ message: 'Department name must contain letters only' });
  }
  const salary = Number(grossSalary);
  if (isNaN(salary) || salary <= 0) {
    return res.status(400).json({ message: 'Gross salary must be a positive number greater than 0' });
  }
  next();
};

const validateEmployee = (req, res, next) => {
  const { firstName, lastName, position, gender, hiredDate, department, telephone } = req.body;

  if (!firstName || !lastName || !position || !gender || !hiredDate || !department) {
    return res.status(400).json({ message: 'All required employee fields must be filled' });
  }

  // First name
  if (firstName.trim().length < 2) {
    return res.status(400).json({ message: 'First name must be at least 2 characters' });
  }
  if (!LETTERS_ONLY.test(firstName.trim())) {
    return res.status(400).json({ message: 'First name must contain letters only' });
  }

  // Last name
  if (lastName.trim().length < 2) {
    return res.status(400).json({ message: 'Last name must be at least 2 characters' });
  }
  if (!LETTERS_ONLY.test(lastName.trim())) {
    return res.status(400).json({ message: 'Last name must contain letters only' });
  }

  // Position
  if (position.trim().length < 2) {
    return res.status(400).json({ message: 'Position must be at least 2 characters' });
  }
  if (/^\d+$/.test(position.trim())) {
    return res.status(400).json({ message: 'Position cannot be a number' });
  }
  if (!TEXT_ONLY.test(position.trim())) {
    return res.status(400).json({ message: 'Position must contain letters only' });
  }

  // Gender
  if (!['Male', 'Female'].includes(gender)) {
    return res.status(400).json({ message: 'Gender must be Male or Female' });
  }

  // Telephone (optional)
  if (telephone && !RW_PHONE.test(telephone)) {
    return res.status(400).json({ message: 'Enter a valid Rwandan phone number (e.g. +250788123456 or 0788123456)' });
  }

  // Hired date
  const hiredDateObj = new Date(hiredDate);
  if (isNaN(hiredDateObj.getTime())) {
    return res.status(400).json({ message: 'Invalid hired date format' });
  }
  if (hiredDateObj > new Date()) {
    return res.status(400).json({ message: 'Hired date cannot be in the future' });
  }

  next();
};

const validateSalary = (req, res, next) => {
  const { employee, department, month } = req.body;

  if (!employee || !department || !month) {
    return res.status(400).json({ message: 'Employee, department, and month are required' });
  }

  const monthRegex = /^\d{4}-(0[1-9]|1[0-2])$/;
  if (!monthRegex.test(month)) {
    return res.status(400).json({ message: 'Month must be in YYYY-MM format (e.g. 2025-01)' });
  }

  const currentDate  = new Date();
  const currentMonth = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;
  if (month > currentMonth) {
    return res.status(400).json({ message: 'Cannot create salary records for future months' });
  }

  next();
};

const validateLogin = (req, res, next) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }
  next();
};

const validateRegister = (req, res, next) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ message: 'Username, email and password are required' });
  }

  // Username
  if (username.trim().length < 3) {
    return res.status(400).json({ message: 'Username must be at least 3 characters' });
  }
  if (username.trim().length > 30) {
    return res.status(400).json({ message: 'Username must be at most 30 characters' });
  }
  if (!USERNAME_RE.test(username.trim())) {
    return res.status(400).json({ message: 'Username can only contain letters, numbers and underscores' });
  }

  // Email
  if (!EMAIL_RE.test(email.trim())) {
    return res.status(400).json({ message: 'Enter a valid email address (e.g. user@example.com)' });
  }

  // Password
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }
  if (!PASSWORD_RE.test(password)) {
    return res.status(400).json({ message: 'Password must contain uppercase, lowercase and a number' });
  }

  next();
};

const validateDeduction = (req, res, next) => {
  const { employee, department, tax, insurance, pension, loan, other } = req.body;

  if (!employee || !department) {
    return res.status(400).json({ message: 'Employee and department are required' });
  }

  const amounts = { tax, insurance, pension, loan, other };
  for (const [key, value] of Object.entries(amounts)) {
    if (value !== undefined && value !== null && value !== '') {
      if (isNaN(value) || Number(value) < 0) {
        return res.status(400).json({ message: `${key} must be 0 or a positive number` });
      }
    }
  }

  next();
};

const validateForgotPassword = (req, res, next) => {
  const { email } = req.body;
  if (!email || !EMAIL_RE.test(email.trim())) {
    return res.status(400).json({ message: 'Enter a valid email address' });
  }
  next();
};

const validateVerifyResetCode = (req, res, next) => {
  const { email, code } = req.body;
  if (!email || !EMAIL_RE.test(email.trim())) {
    return res.status(400).json({ message: 'Enter a valid email address' });
  }
  if (!code || !/^\d{6}$/.test(code)) {
    return res.status(400).json({ message: 'Enter a valid 6-digit code' });
  }
  next();
};

const validateResetPassword = (req, res, next) => {
  const { password } = req.body;
  if (!password) {
    return res.status(400).json({ message: 'Password is required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }
  if (!PASSWORD_RE.test(password)) {
    return res.status(400).json({ message: 'Password must contain uppercase, lowercase and a number' });
  }
  next();
};

module.exports = {
  validateDepartment,
  validateEmployee,
  validateSalary,
  validateLogin,
  validateRegister,
  validateDeduction,
  validateForgotPassword,
  validateVerifyResetCode,
  validateResetPassword,
};
