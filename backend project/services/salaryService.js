const Salary = require('../models/Salary');
const Department = require('../models/Department');
const Employee = require('../models/Employee');
const Deduction = require('../models/Deduction');

const getAllSalaries = async (userId) => {
  return await Salary.find({ user: userId })
    .populate('employee', 'firstName lastName position employeeNumber telephone')
    .populate('department', 'departmentName departmentCode')
    .sort({ createdAt: -1 });
};

const getSalaryById = async (id, userId) => {
  const sal = await Salary.findOne({ _id: id, user: userId }).populate('employee').populate('department');
  if (!sal) throw new Error('Salary record not found');
  return sal;
};

const createSalary = async (data, userId) => {
  const employee = await Employee.findOne({ _id: data.employee, user: userId });
  if (!employee) throw new Error('Employee not found');
  
  const department = await Department.findOne({ _id: data.department, user: userId });
  if (!department) throw new Error('Department not found');
  
  // Check if salary record already exists for this employee and month
  const existingSalary = await Salary.findOne({
    employee: data.employee,
    month: data.month,
    user: userId
  });
  if (existingSalary) {
    throw new Error('Salary record already exists for this employee in the selected month');
  }
  
  // Get employee's deduction record
  const deductionRecord = await Deduction.findOne({ employee: data.employee, user: userId });
  const totalDeduction = deductionRecord ? deductionRecord.totalDeduction : 0;
  
  // Use department's gross salary and employee's configured deduction
  const salaryData = {
    employee: data.employee,
    department: data.department,
    grossSalary: department.grossSalary,
    totalDeduction: totalDeduction,
    month: data.month,
    user: userId
  };
  
  // Validate deduction doesn't exceed gross salary
  if (salaryData.totalDeduction > salaryData.grossSalary) {
    throw new Error(`Employee's total deduction (${salaryData.totalDeduction}) exceeds gross salary (${salaryData.grossSalary}). Please adjust deductions first.`);
  }
  
  return await Salary.create(salaryData);
};

const updateSalary = async (id, data, userId) => {
  if (data.employee) {
    const employee = await Employee.findOne({ _id: data.employee, user: userId });
    if (!employee) throw new Error('Employee not found');
  }
  if (data.department) {
    const department = await Department.findOne({ _id: data.department, user: userId });
    if (!department) throw new Error('Department not found');
  }
  const sal = await Salary.findOneAndUpdate(
    { _id: id, user: userId },
    data,
    { new: true, runValidators: true }
  )
    .populate('employee', 'firstName lastName position')
    .populate('department', 'departmentName');
  if (!sal) throw new Error('Salary record not found');
  return sal;
};

const deleteSalary = async (id, userId) => {
  const sal = await Salary.findOneAndDelete({ _id: id, user: userId });
  if (!sal) throw new Error('Salary record not found');
  return sal;
};

const getPayrollReport = async (month, userId) => {
  const filter = month && month !== 'All' ? { month, user: userId } : { user: userId };
  return await Salary.find(filter)
    .populate('employee', 'firstName lastName position telephone department')
    .populate('department', 'departmentName')
    .sort({ month: -1 });
};

module.exports = { getAllSalaries, getSalaryById, createSalary, updateSalary, deleteSalary, getPayrollReport };
