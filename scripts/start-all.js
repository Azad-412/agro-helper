import { spawn } from 'child_process';

console.log('================================================================');
console.log('   AGROHELPER FULL-STACK LAUNCHER (VITE + REST API SERVICE)    ');
console.log('================================================================');

// 1. Launch Backend Server (Port 5000)
const backend = spawn('npm', ['--prefix', 'server', 'run', 'dev'], {
  shell: true,
  stdio: 'inherit'
});

// 2. Launch Frontend Server (Port 5173)
const frontend = spawn('npx', ['vite'], {
  shell: true,
  stdio: 'inherit'
});

const cleanup = () => {
  backend.kill();
  frontend.kill();
  process.exit(0);
};

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
