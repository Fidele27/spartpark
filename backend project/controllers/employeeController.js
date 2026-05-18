const employeeService = require('../services/employeeService');

const getEmployees = async (req, res, next) => {
  try {
    const employees = await employeeService.getAllEmployees(req.user.id);
    res.json(employees);
  } catch (error) { next(error); }
};

const getEmployee = async (req, res, next) => {
  try {
    const emp = await employeeService.getEmployeeById(req.params.id, req.user.id);
    res.json(emp);
  } catch (error) { res.status(404); next(error); }
};

const createEmployee = async (req, res, next) => {
  try {
    const emp = await employeeService.createEmployee(req.body, req.user.id);
    res.status(201).json({ message: 'Employee added successfully', employee: emp });
  } catch (error) { res.status(400); next(error); }
};

const updateEmployee = async (req, res, next) => {
  try {
    const emp = await employeeService.updateEmployee(req.params.id, req.body, req.user.id);
    res.json({ message: 'Employee updated successfully', employee: emp });
  } catch (error) { res.status(400); next(error); }
};

const deleteEmployee = async (req, res, next) => {
  try {
    await employeeService.deleteEmployee(req.params.id, req.user.id);
    res.json({ message: 'Employee deleted successfully' });
  } catch (error) { res.status(404); next(error); }
};

module.exports = { getEmployees, getEmployee, createEmployee, updateEmployee, deleteEmployee };
