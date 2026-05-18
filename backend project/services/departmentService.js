const Department = require('../models/Department');

const getAllDepartments = async (userId) => {
  return await Department.find({ user: userId }).sort({ createdAt: -1 });
};

const getDepartmentById = async (id, userId) => {
  const dept = await Department.findOne({ _id: id, user: userId });
  if (!dept) throw new Error('Department not found');
  return dept;
};

const createDepartment = async (data, userId) => {
  const existing = await Department.findOne({
    departmentCode: data.departmentCode.toUpperCase(),
    user: userId,
  });
  if (existing) throw new Error('Department code already exists');
  return await Department.create({ ...data, user: userId });
};

const updateDepartment = async (id, data, userId) => {
  const dept = await Department.findOneAndUpdate(
    { _id: id, user: userId },
    data,
    { new: true, runValidators: true }
  );
  if (!dept) throw new Error('Department not found');
  return dept;
};

const deleteDepartment = async (id, userId) => {
  const dept = await Department.findOneAndDelete({ _id: id, user: userId });
  if (!dept) throw new Error('Department not found');
  return dept;
};

module.exports = { getAllDepartments, getDepartmentById, createDepartment, updateDepartment, deleteDepartment };
