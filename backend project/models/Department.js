const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema({
  departmentCode: {
    type: String,
    required: [true, 'Department code is required'],
    uppercase: true,
    trim: true,
  },
  departmentName: {
    type: String,
    required: [true, 'Department name is required'],
    trim: true,
  },
  grossSalary: {
    type: Number,
    required: [true, 'Gross salary is required'],
    min: 0,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required'],
  },
}, { timestamps: true });

departmentSchema.index({ departmentCode: 1, user: 1 }, { unique: true });

module.exports = mongoose.model('Department', departmentSchema);
