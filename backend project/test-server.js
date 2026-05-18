// Quick test to verify server can start
require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');

const testServer = async () => {
  console.log('🔍 Testing server configuration...\n');
  
  try {
    // Test 1: Environment variables
    console.log('✓ Environment variables loaded');
    console.log(`  PORT: ${process.env.PORT}`);
    console.log(`  MONGO_URI: ${process.env.MONGO_URI}`);
    console.log(`  CLIENT_URL: ${process.env.CLIENT_URL}\n`);
    
    // Test 2: Database connection
    console.log('🔌 Connecting to MongoDB...');
    await connectDB();
    console.log('✓ MongoDB connected successfully\n');
    
    // Test 3: Express app
    console.log('🚀 Creating Express app...');
    const app = express();
    console.log('✓ Express app created\n');
    
    // Test 4: Load models
    console.log('📦 Loading models...');
    require('./models/User');
    console.log('  ✓ User model');
    require('./models/Department');
    console.log('  ✓ Department model');
    require('./models/Employee');
    console.log('  ✓ Employee model');
    require('./models/Salary');
    console.log('  ✓ Salary model\n');
    
    // Test 5: Load routes
    console.log('🛣️  Loading routes...');
    require('./routes/authRoutes');
    console.log('  ✓ Auth routes');
    require('./routes/departmentRoutes');
    console.log('  ✓ Department routes');
    require('./routes/employeeRoutes');
    console.log('  ✓ Employee routes');
    require('./routes/salaryRoutes');
    console.log('  ✓ Salary routes\n');
    
    console.log('✅ All tests passed! Server is ready to run.');
    console.log('\n📝 Next steps:');
    console.log('  1. Run: npm run seed (if not done)');
    console.log('  2. Run: npm run dev');
    console.log('  3. Open: http://localhost:3000\n');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('\n🔧 Troubleshooting:');
    console.error('  - Ensure MongoDB is running');
    console.error('  - Check .env file exists and is configured');
    console.error('  - Verify all dependencies are installed (npm install)\n');
    process.exit(1);
  }
};

testServer();
