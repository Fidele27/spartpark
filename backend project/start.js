// Robust backend starter that handles all issues
const { spawn } = require('child_process');
const net = require('net');

const PORT = process.env.PORT || 5000;

// Function to check if port is in use
function isPortInUse(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(false));
    });
    server.on('error', () => resolve(true));
  });
}

// Function to kill process on port
function killProcessOnPort(port) {
  return new Promise((resolve) => {
    const cmd = process.platform === 'win32' ? 'cmd' : 'sh';
    const args = process.platform === 'win32' 
      ? ['/c', `for /f "tokens=5" %a in ('netstat -ano ^| findstr :${port}') do taskkill /PID %a /F`]
      : ['-c', `lsof -ti:${port} | xargs kill -9`];
    
    const killProcess = spawn(cmd, args, { stdio: 'ignore' });
    killProcess.on('close', () => resolve());
    setTimeout(resolve, 2000); // Timeout after 2 seconds
  });
}

async function startServer() {
  console.log('🚀 Starting EPMS Backend Server...\n');
  
  // Check if port is in use
  if (await isPortInUse(PORT)) {
    console.log(`⚠️  Port ${PORT} is in use. Attempting to free it...`);
    await killProcessOnPort(PORT);
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  console.log(`✅ Port ${PORT} is now available`);
  console.log('📦 Starting server...\n');
  
  // Start the actual server
  require('./server.js');
}

startServer().catch(console.error);