const departmentService = require('../services/departmentService');

const getDepartments = async (req, res, next) => {
  try {
    const departments = await departmentService.getAllDepartments(req.user.id);
    res.json(departments);
  } catch (error) { next(error); }
};

const getDepartment = async (req, res, next) => {
  try {
    const dept = await departmentService.getDepartmentById(req.params.id, req.user.id);
    res.json(dept);
  } catch (error) { res.status(404); next(error); }
};

const createDepartment = async (req, res, next) => {
  try {
    const dept = await departmentService.createDepartment(req.body, req.user.id);
    res.status(201).json({ message: 'Department created successfully', department: dept });
  } catch (error) { res.status(400); next(error); }
};

const updateDepartment = async (req, res, next) => {
  try {
    const dept = await departmentService.updateDepartment(req.params.id, req.body, req.user.id);
    res.json({ message: 'Department updated successfully', department: dept });
  } catch (error) { res.status(400); next(error); }
};

const deleteDepartment = async (req, res, next) => {
  try {
    await departmentService.deleteDepartment(req.params.id, req.user.id);
    res.json({ message: 'Department deleted successfully' });
  } catch (error) { res.status(404); next(error); }
};

module.exports = { getDepartments, getDepartment, createDepartment, updateDepartment, deleteDepartment };
