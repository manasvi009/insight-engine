#!/usr/bin/env node

import { execSync } from 'child_process';

console.log('🔍 Checking for processes on port 5000...');
try {
  const result = execSync('netstat -ano | findstr :5000', { encoding: 'utf8' });
  if (result.includes('LISTENING')) {
    const pid = result.trim().split(/\s+/).pop();
    console.log(`⚠️  Found process ${pid} using port 5000`);
    console.log('🛑 Killing the process...');
    execSync(`taskkill /PID ${pid} /F`, { stdio: 'inherit' });
    console.log('✅ Port 5000 is now free');
  } else {
    console.log('✅ Port 5000 is already free');
  }
} catch (error) {
  console.log('✅ Port 5000 is free (no processes found)');
}

console.log('🚀 Starting the application...');
execSync('npm run dev', { stdio: 'inherit' });