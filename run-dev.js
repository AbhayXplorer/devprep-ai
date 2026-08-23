import { spawn } from 'child_process';

console.log('\n========================================');
console.log('🚀 Booting DevPrep AI MERN Stack Workspace...');
console.log('========================================\n');

// Start Express Backend
const server = spawn('npm', ['run', 'dev'], { 
  cwd: './server', 
  shell: true, 
  stdio: 'inherit' 
});

// Start Vite React Client
const client = spawn('npm', ['run', 'dev'], { 
  cwd: './client', 
  shell: true, 
  stdio: 'inherit' 
});

// Handle termination signals to cleanly shut down both processes
const shutdown = () => {
  console.log('\nShutting down workspaces...');
  server.kill('SIGINT');
  client.kill('SIGINT');
  process.exit();
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
