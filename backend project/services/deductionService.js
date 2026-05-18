const Deduction = require('../models/Deduction');
const Employee = require('../models/Employee');
const Department = require('../models/Department');

const getAllDeductions = async (userId) => {
  return await Deduction.find({ user: userId })
    .populate('employee', 'firstName lastName employeeNumber position')
    .populate('department', 'departmentName departmentCode')
    .sort({ createdAt: -1 });
};

const getDeductionById = async (id, userId) => {
  const deduction = await Deduction.findOne({ _id: id, user: userId })
    .populate('employee')
    .populate('department');
  if (!deduction) throw new Error('Deduction record not found');
  return deduction;
};

const getDeductionByEmployee = async (employeeId, userId) => {
  return await Deduction.findOne({ employee: employeeId, user: userId })
    .populate('employee')
    .populate('department');
};

const createDeduction = async (data, userId) => {
  const employee = await Employee.findOne({ _id: data.employee, user: userId });
  if (!employee) throw new Error('Employee not found');
  
  const department = await Department.findOne({ _id: data.department, user: userId });
  if (!department) throw new Error('Department not found');
  
  // Check if deduction already exists for this employee
  const existing = await Deduction.findOne({ employee: data.employee, user: userId });
  if (existing) throw new Error('Deduction record already exists for this employee');
  
  return await Deduction.create({ ...data, user: userId });
};

const updateDeduction = async (id, data, userId) => {
  if (data.employee) {
    const employee = await Employee.findOne({ _id: data.employee, user: userId });
    if (!employee) throw new Error('Employee not found');
  }
  
  if (data.department) {
    const department = await Department.findOne({ _id: data.department, user: userId });
    if (!department) throw new Error('Department not found');
  }
  
  const deduction = await Deduction.findOneAndUpdate(
    { _id: id, user: userId },
    data,
    { new: true, runValidators: true }
  )
    .populate('employee', 'firstName lastName employeeNumber')
    .populate('department', 'departmentName');
  
  if (!deduction) throw new Error('Deduction record not found');
  return deduction;
};

const deleteDeduction = async (id, userId) => {
  const deduction = await Deduction.findOneAndDelete({ _id: id, user: userId });
  if (!deduction) throw new Error('Deduction record not found');
  return deduction;
};

module.exports = { 
  getAllDeductions, 
  getDeductionById, 
  getDeductionByEmployee,
  createDeduction, 
  updateDeduction, 
  deleteDeduction 
};