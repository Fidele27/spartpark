require('dotenv').config();
const connectDB = require('./db');
const User = require('../models/User');
const Department = require('../models/Department');

const seed = async () => {
  await connectDB();

  await User.deleteMany({});
  await Department.deleteMany({});

  const admin = await User.create({ 
    username: 'admin', 
    email: 'admin@smartpark.rw',
    password: 'admin123' 
  });

  await Department.insertMany([
    { departmentCode: 'CW',   departmentName: 'Carwash',              grossSalary: 300000, totalDeduction: 20000, user: admin._id },
    { departmentCode: 'ST',   departmentName: 'Stock',                grossSalary: 200000, totalDeduction: 5000,  user: admin._id },
    { departmentCode: 'MC',   departmentName: 'Mechanic',             grossSalary: 450000, totalDeduction: 40000, user: admin._id },
    { departmentCode: 'ADMS', departmentName: 'Administration Staff', grossSalary: 600000, totalDeduction: 70000, user: admin._id },
  ]);

  console.log('Database seeded successfully!');
  process.exit(0);
};

seed();
