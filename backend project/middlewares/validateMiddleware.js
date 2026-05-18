const validateDepartment = (req, res, next) => {
  const { departmentCode, departmentName, grossSalary } = req.body;

  if (!departmentCode || !departmentName || grossSalary === undefined) {
    return res.status(400).json({ message: 'Department code, name and gross salary are required' });
  }
  if (isNaN(grossSalary) || Number(grossSalary) < 0) {
    return res.status(400).json({ message: 'Gross salary must be a positive number' });
  }
  if (departmentCode.trim().length < 2) {
    return res.status(400).json({ message: 'Department code must be at least 2 characters' });
  }
  if (departmentName.trim().length < 2) {
    return res.status(400).json({ message: 'Department name must be at least 2 characters' });
  }
  next();
};

const validateEmployee = (req, res, next) => {
  const { firstName, lastName, position, gender, hiredDate, department, telephone } = req.body;
  
  // Required field validation
  if (!firstName || !lastName || !position || !gender || !hiredDate || !department) {
    return res.status(400).json({ message: 'All required employee fields must be filled' });
  }
  
  // Gender validation
  if (!['Male', 'Female'].includes(gender)) {
    return res.status(400).json({ message: 'Gender must be Male or Female' });
  }
  
  // Name validation
  if (firstName.trim().length < 2) {
    return res.status(400).json({ message: 'First name must be at least 2 characters' });
  }
  
  if (lastName.trim().length < 2) {
    return res.status(400).json({ message: 'Last name must be at least 2 characters' });
  }
  
  if (position.trim().length < 2) {
    return res.status(400).json({ message: 'Position must be at least 2 characters' });
  }
  
  // Telephone validation (Rwandan format)
  if (telephone && !/^(\+250|0)[7][0-9]{8}$/.test(telephone)) {
    return res.status(400).json({ message: 'Please enter a valid Rwandan phone number (e.g., +250788123456 or 0788123456)' });
  }
  
  // Date validation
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
  
  // Required field validation
  if (!employee || !department || !month) {
    return res.status(400).json({ message: 'Employee, department, and month are required' });
  }
  
  // Month format validation (YYYY-MM)
  const monthRegex = /^\d{4}-(0[1-9]|1[0-2])$/;
  if (!monthRegex.test(month)) {
    return res.status(400).json({ message: 'Month must be in YYYY-MM format (e.g., 2025-01)' });
  }
  
  // Check if month is not in the future
  const currentDate = new Date();
  const currentMonth = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;
  if (month > currentMonth) {
    return res.status(400).json({ message: 'Cannot create salary records for future months' });
  }
  
  // Note: totalDeduction is now pulled automatically from Deduction model, not from request
  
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
  
  // Required field validation
  if (!username || !email || !password) {
    return res.status(400).json({ message: 'Username, email and password are required' });
  }
  
  // Username validation
  if (username.trim().length < 3) {
    return res.status(400).json({ message: 'Username must be at least 3 characters' });
  }
  
  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return res.status(400).json({ message: 'Username can only contain letters, numbers, and underscores' });
  }
  
  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: 'Please enter a valid email address' });
  }
  
  // Password validation
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }
  
  if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
    return res.status(400).json({ message: 'Password must contain at least one uppercase letter, one lowercase letter, and one number' });
  }
  
  next();
};

const validateDeduction = (req, res, next) => {
  const { employee, department, tax, insurance, pension, loan, other } = req.body;

  if (!employee || !department) {
    return res.status(400).json({ message: 'Employee and department are required' });
  }

  // Validate all deduction amounts are non-negative numbers
  const amounts = { tax, insurance, pension, loan, other };
  for (const [key, value] of Object.entries(amounts)) {
    if (value !== undefined && value !== null && value !== '') {
      if (isNaN(value) || Number(value) < 0) {
        return res.status(400).json({ message: `${key} must be a positive number` });
      }
    }
  }

  next();
};

module.exports = { validateDepartment, validateEmployee, validateSalary, validateLogin, validateRegister, validateDeduction };