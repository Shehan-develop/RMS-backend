#!/usr/bin/env node

import { execSync } from 'child_process';
import { existsSync, rmSync, mkdirSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = join(__filename, '..');

console.log('🚀 Starting executable build process...');

try {
  // Clean and recreate dist directory
  const distPath = join(__dirname, 'dist');
  if (existsSync(distPath)) {
    console.log('🧹 Cleaning dist directory...');
    rmSync(distPath, { recursive: true, force: true });
  }
  mkdirSync(distPath, { recursive: true });

  // Build TypeScript
  console.log('🔨 Building TypeScript...');
  execSync('npm run build', { stdio: 'inherit' });

  // Install pkg if not already installed
  console.log('📦 Checking pkg installation...');
  try {
    execSync('npx pkg --version', { stdio: 'pipe' });
  } catch {
    console.log('📦 Installing pkg...');
    execSync('npm install -g pkg', { stdio: 'inherit' });
  }

  // Detect platform and build appropriate executable
  const platform = process.platform;
  const arch = process.arch;
  
  console.log(`🖥️  Detected platform: ${platform}-${arch}`);
  
  let target;
  let outputName;
  
  if (platform === 'win32') {
    target = 'node18-win-x64';
    outputName = 'auth-service.exe';
  } else if (platform === 'linux') {
    target = 'node18-linux-x64';
    outputName = 'auth-service-linux';
  } else if (platform === 'darwin') {
    target = 'node18-macos-x64';
    outputName = 'auth-service-macos';
  } else {
    throw new Error(`Unsupported platform: ${platform}`);
  }

  console.log(`🎯 Building for target: ${target}`);
  console.log(`📁 Output file: ${outputName}`);

  // Build executable
  const pkgCommand = `npx pkg dist/index.js --targets ${target} --output dist/${outputName}`;
  console.log(`🔨 Running: ${pkgCommand}`);
  
  execSync(pkgCommand, { stdio: 'inherit' });

  console.log('✅ Executable built successfully!');
  console.log(`📁 Location: dist/${outputName}`);
  
  if (platform === 'win32') {
    console.log('\n💡 To run the executable:');
    console.log(`   .\\dist\\${outputName}`);
  } else {
    console.log('\n💡 To run the executable:');
    console.log(`   ./dist/${outputName}`);
  }

} catch (error) {
  console.error('❌ Build failed:', error.message);
  process.exit(1);
}
