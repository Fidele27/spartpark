const Employee = require('../models/Employee');
const Department = require('../models/Department');

const getAllEmployees = async (userId) => {
  return await Employee.find({ user: userId }).populate('department', 'departmentName departmentCode').sort({ employeeNumber: 1 });
};

const getEmployeeById = async (id, userId) => {
  const emp = await Employee.findOne({ _id: id, user: userId }).populate('department');
  if (!emp) throw new Error('Employee not found');
  return emp;
};

const createEmployee = async (data, userId) => {
  const department = await Department.findOne({ _id: data.department, user: userId });
  if (!department) throw new Error('Department not found');
  return await Employee.create({ ...data, user: userId });
};

const updateEmployee = async (id, data, userId) => {
  if (data.department) {
    const department = await Department.findOne({ _id: data.department, user: userId });
    if (!department) throw new Error('Department not found');
  }
  const emp = await Employee.findOneAndUpdate(
    { _id: id, user: userId },
    data,
    { new: true, runValidators: true }
  ).populate('department');
  if (!emp) throw new Error('Employee not found');
  return emp;
};

const deleteEmployee = async (id, userId) => {
  const emp = await Employee.findOneAndDelete({ _id: id, user: userId });
  if (!emp) throw new Error('Employee not found');
  return emp;
};

module.exports = { getAllEmployees, getEmployeeById, createEmployee, updateEmployee, deleteEmployee };
